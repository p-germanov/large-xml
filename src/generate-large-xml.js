const fs = require('fs');
const archiver = require('archiver');
const { logMemoryUsage } = require('./utils');
const { performance } = require('perf_hooks');


const memoryLogger = setInterval(logMemoryUsage, 1000);

// Function to generate user XML entries as a generator. Copilot did this. 
// I have no idea exactly how this works but seems efficient.
function* generateUserEntries(userCount) {
    for (let i = 1; i <= userCount; i++) {
        yield `  <User id="${i}">\n`;
        yield `    <FullName>User ${i}</FullName>\n`;
        yield `    <Email>user${i}@example.com</Email>\n`;
        yield '  </User>\n';
    }
}

async function generateLargeXML(filePath, userCount) {
    const stream = fs.createWriteStream(filePath);

    // Write the XML header
    stream.write('<?xml version="1.0" encoding="UTF-8"?>\n');
    stream.write('<Database>\n');

    // Stream user entries with backpressure handling.
    // Basically we read data at the same tempo as the stream can write.
    const userEntries = generateUserEntries(userCount);
    for (const entry of userEntries) {
        if (!stream.write(entry)) {
            // Wait for the drain event before continuing
            await new Promise((resolve) => stream.once('drain', resolve));
        }
    }

    // Close the XML root element
    stream.write('</Database>\n');

    stream.end(() => {
        console.log(`Large XML file with ${userCount} users generated at: ${filePath}`);

        // Compress the XML file into a .zip file
        const zipFilePath = `${filePath}.zip`;
        const output = fs.createWriteStream(zipFilePath);
        const archive = archiver('zip', { zlib: { level: 9 } });

        output.on('close', () => {
            console.log(`Compressed XML file written to: ${zipFilePath}`);
            
            // Stop memory logging after generation and archiving completes
            clearInterval(memoryLogger);

            // Delete the uncompressed XML file
            fs.unlink(filePath, (err) => {
                if (err) {
                    console.error(`Error deleting uncompressed file: ${filePath}`, err);
                } else {
                    console.log(`Uncompressed file deleted: ${filePath}`);
                }
            });
        });

        archive.on('error', (err) => {
            console.error('Error creating zip file:', err);
            clearInterval(memoryLogger);
        });

        archive.pipe(output);
        archive.file(filePath, { name: `${filePath.split('/').pop()}` });
        archive.finalize();

        // End timing
        const endTime = performance.now();
        console.log(`XML generation took ${(endTime - startTime) / 1000} seconds.`);
    });
}

const filePath = 'test-files/large-xml';

// 400 mil users (400 000 000) ~23.5 GB unzipped and ~1.2 GB zipped. 
// Takes about 5.5 min to generate and zip, but shouldn't load the memory usage due to streaming and backpressure handling.
// For the love of your computer, make sure you have enough disk space before generating. I almost bricked mine.
const userCount = 10000000 * 2 * 20;

// Start timing
const startTime = performance.now();

generateLargeXML(filePath, userCount);
