# Large XML Generator and Parser

This small Node.js application is designed to generate large XML files and parse them efficiently. It uses streaming and backpressure handling to ensure memory usage remains low, even for very large files.

## Features
- **XML Generation**: Generate large XML files with millions of user entries.
- **XML Parsing**: Parse large XML files compressed in `.zip` format.

---

## Installation
```bash
cd large-xml
npm install
```

---

## Usage

### 1. Generating a Large XML File
The `generate-large-xml.js` script generates a large XML file with user entries and compresses it into a `.zip` file.

Preset to generate 200 mil entries (200 000 000) which is ~23.5 GB unzipped and ~1.2 GB zipped. Change the `userCount` variable in the code if you want to adjust.

```bash
node src/generate-large-xml.js
```

Takes about 5-6min and please make sure you have enough disk space on your computer. I almost bricked mine.

### 2. Parsing a Large XML File
The `parse-xml.js` script parses a large compressed XML file and processes user entries (well, mostly just counts them).

```bash
node src/parse-xml.js
```

Takes about 30 minutes to process the 1.2GB zipped file (23.5 GB unzipped). Memory usage stabilizes at 240 MB.
