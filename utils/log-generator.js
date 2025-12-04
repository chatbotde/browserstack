/**
 * Log Generator Utility
 * Generates sample log entries for testing
 * 
 * Usage:
 *   node utils/log-generator.js [log_file_path] [interval_ms]
 * 
 * Examples:
 *   node utils/log-generator.js
 *   node utils/log-generator.js logs/app.log 500
 */

const fs = require('fs');
const path = require('path');

// Configuration
const args = process.argv.slice(2);
const LOG_FILE = args[0] || path.join(__dirname, '..', 'logs', 'app.log');
const INTERVAL = parseInt(args[1]) || 1000;

// Sample data
const LOG_LEVELS = ['INFO', 'DEBUG', 'WARNING', 'ERROR', 'CRITICAL'];
const LOG_SOURCES = ['app', 'auth', 'database', 'api', 'worker', 'cache'];

const MESSAGES = [
    'User logged in successfully',
    'Database connection established',
    'Cache miss for key: user_{}',
    'API request processed in {}ms',
    'Background job completed',
    'Configuration reloaded',
    'Memory usage: {}MB',
    'Request from IP: 192.168.1.{}',
    'Session created for user_{}',
    'File uploaded: document_{}.pdf',
    'Email sent to user_{}',
    'Payment processed: ${}',
    'Webhook received',
    'Rate limit exceeded for IP: 10.0.0.{}',
    'Scheduled task started',
    'Connection pool size: {}',
    'Query executed in {}ms',
    'Cache hit ratio: {}%',
    'Active connections: {}',
    'Error processing request'
];

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function formatTimestamp() {
    const now = new Date();
    return now.toISOString().replace('T', ' ').substring(0, 23);
}

function generateLogEntry() {
    const timestamp = formatTimestamp();
    const level = randomChoice(LOG_LEVELS);
    const source = randomChoice(LOG_SOURCES);
    const messageTemplate = randomChoice(MESSAGES);
    const message = messageTemplate.replace('{}', randomInt(1, 1000));

    return `[${timestamp}] [${level.padEnd(8)}] [${source.padEnd(10)}] ${message}`;
}

// Ensure directory exists
const logDir = path.dirname(LOG_FILE);
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

console.log('Log Generator');
console.log('='.repeat(40));
console.log(`Writing to: ${LOG_FILE}`);
console.log(`Interval: ${INTERVAL}ms`);
console.log('Press Ctrl+C to stop');
console.log('='.repeat(40));

let count = 0;

const interval = setInterval(() => {
    const entry = generateLogEntry();
    
    fs.appendFileSync(LOG_FILE, entry + '\n', 'utf-8');
    
    count++;
    console.log(`[${count}] ${entry}`);
}, INTERVAL);

process.on('SIGINT', () => {
    clearInterval(interval);
    console.log(`\nStopped. Generated ${count} log entries.`);
    process.exit(0);
});
