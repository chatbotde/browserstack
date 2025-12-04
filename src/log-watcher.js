/**
 * LogWatcher - Monitors a log file for changes
 * Efficiently handles large files by only reading new content
 */

const fs = require('fs');
const path = require('path');
const EventEmitter = require('events');

class LogWatcher extends EventEmitter {
    constructor(filePath, options = {}) {
        super();
        this.filePath = path.resolve(filePath);
        this.pollInterval = options.pollInterval || 100; // ms
        this.filePosition = 0;
        this.watching = false;
        this.pollTimer = null;
    }

    /**
     * Get last N lines from file efficiently
     * Uses reverse reading to handle large files without loading entire file
     * @param {number} n - Number of lines to retrieve
     * @returns {Promise<string[]>} Array of last N lines
     */
    async getLastNLines(n = 10) {
        return new Promise((resolve, reject) => {
            fs.stat(this.filePath, (err, stats) => {
                if (err) {
                    if (err.code === 'ENOENT') {
                        resolve([]);
                        return;
                    }
                    reject(err);
                    return;
                }

                const fileSize = stats.size;
                if (fileSize === 0) {
                    this.filePosition = 0;
                    resolve([]);
                    return;
                }

                // Read file in reverse chunks
                const chunkSize = 8192; // 8KB chunks
                let buffer = Buffer.alloc(0);
                let lines = [];
                let position = fileSize;

                const fd = fs.openSync(this.filePath, 'r');

                try {
                    while (lines.length <= n && position > 0) {
                        const readSize = Math.min(chunkSize, position);
                        position -= readSize;

                        const chunk = Buffer.alloc(readSize);
                        fs.readSync(fd, chunk, 0, readSize, position);

                        buffer = Buffer.concat([chunk, buffer]);
                        lines = buffer.toString('utf-8').split('\n');
                    }

                    fs.closeSync(fd);

                    // Store position for future watching
                    this.filePosition = fileSize;

                    // Filter empty lines and get last n
                    const result = lines.filter(line => line.trim() !== '');
                    resolve(result.slice(-n));

                } catch (readErr) {
                    fs.closeSync(fd);
                    reject(readErr);
                }
            });
        });
    }

    /**
     * Start watching the log file for changes
     */
    start() {
        if (this.watching) return;
        this.watching = true;

        const poll = () => {
            if (!this.watching) return;

            fs.stat(this.filePath, (err, stats) => {
                if (err) {
                    if (err.code !== 'ENOENT') {
                        this.emit('error', err);
                    }
                    this.pollTimer = setTimeout(poll, this.pollInterval);
                    return;
                }

                const currentSize = stats.size;

                // File has grown - read new content
                if (currentSize > this.filePosition) {
                    const readStream = fs.createReadStream(this.filePath, {
                        start: this.filePosition,
                        end: currentSize - 1,
                        encoding: 'utf-8'
                    });

                    let newContent = '';

                    readStream.on('data', (chunk) => {
                        newContent += chunk;
                    });

                    readStream.on('end', () => {
                        this.filePosition = currentSize;
                        if (newContent) {
                            this.emit('data', newContent);
                        }
                        this.pollTimer = setTimeout(poll, this.pollInterval);
                    });

                    readStream.on('error', (readErr) => {
                        this.emit('error', readErr);
                        this.pollTimer = setTimeout(poll, this.pollInterval);
                    });

                } else {
                    // File truncated - reset position
                    if (currentSize < this.filePosition) {
                        this.filePosition = currentSize;
                    }
                    this.pollTimer = setTimeout(poll, this.pollInterval);
                }
            });
        };

        poll();
        this.emit('started');
    }

    /**
     * Stop watching the log file
     */
    stop() {
        this.watching = false;
        if (this.pollTimer) {
            clearTimeout(this.pollTimer);
            this.pollTimer = null;
        }
        this.emit('stopped');
    }
}

module.exports = LogWatcher;
