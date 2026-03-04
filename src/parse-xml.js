const sax = require('sax');
const yauzl = require('yauzl');
const { logMemoryUsage } = require('./utils');
const { performance } = require('perf_hooks');

// Log memory usage
const memoryLogger = setInterval(logMemoryUsage, 1000);
const startTime = performance.now();

// For ~23.5 GB unzipped file it takes ~X min to parse on my macbook. Memory usage is stable at around 240 MB.
const SOURCE_ZIP = 'test-files/large-xml.zip';

let currentTag = '';
let currentUser = null;
let userCount = 0;

// Open the .zip file stream
yauzl.open(SOURCE_ZIP, { lazyEntries: true }, (err, zipfile) => {
    if (err) {
        console.error('Error opening zip file:', err);
        return;
    }

    zipfile.readEntry();

    zipfile.on('entry', (entry) => {
        zipfile.openReadStream(entry, async (err, readStream) => {
            if (err) {
                console.error('Error reading zip entry:', err);
                return;
            }

            const parser = sax.createStream(true);

            // Handle opening tags
            parser.on('opentag', (node) => {
                currentTag = node.name;

                if (currentTag === 'User') {
                    currentUser = new User(node.attributes.id, '', '');
                }
            });

            // Ensure text nodes are handled properly
            parser.on('text', (text) => {
                if (!currentUser || !currentTag) return; // Ensure valid user and tag
                const trimmedText = text.trim();
                if (trimmedText) {
                    if (currentTag === 'FullName') {
                        currentUser.fullName += trimmedText;
                    } else if (currentTag === 'Email') {
                        currentUser.email += trimmedText;
                    }
                }
            });

            // Handle closing tags
            parser.on('closetag', async (tagName) => {
                if (tagName === 'User' && currentUser) {
                    userCount++;
                    currentUser = null;
                    // Some API call can be done here. Probably the batch upload if a bunch of entries are process.
                }
                currentTag = ''; // Reset currentTag
            });

            // Handle errors
            parser.on('error', (error) => {
                console.error('Error parsing XML:', error.message);
                readStream.destroy();
                clearInterval(memoryLogger);
                process.exit(1);
            });

            // Handle end of stream
            parser.on('end', async () => {
                try {
                    clearInterval(memoryLogger);
                    const endTime = performance.now();
                    console.log(`Parsing complete. Total users processed: ${userCount}`);
                    console.log(`XML parsing took ${(endTime - startTime) / 1000} seconds.`);
                    process.exit(0);
                } catch (error) {
                    console.error('Error during final batch write:', error);
                    process.exit(1);
                }
            });

            // Pipe the read stream into the parser
            readStream.pipe(parser);
        });
    });

    zipfile.on('end', () => {
        console.log('Finished processing zip file.');
    });

    zipfile.on('error', (err) => {
        console.error('Zip file error:', err);
    });
});

// Basic User class definition
class User {
    constructor(id, fullName, email) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
    }
}
