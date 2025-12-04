/**
 * Log Watcher Server - Main Entry Point
 * 
 * Usage:
 *   node server.js [log_file_path] [port]
 * 
 * Examples:
 *   node server.js
 *   node server.js logs/app.log
 *   node server.js logs/app.log 3000
 */

const path = require('path');
const fs = require('fs');

const LogWatcher = require('./src/log-watcher');
const HTTPServer = require('./src/http-server');
const SSEHandler = require('./src/sse-handler');

// Configuration
const args = process.argv.slice(2);
const LOG_FILE = args[0] || path.join(__dirname, 'logs', 'app.log');
const PORT = parseInt(args[1]) || 8000;
const HOST = 'localhost';

async function main() {
    console.log('='.repeat(50));
    console.log('Log Watcher Server');
    console.log('='.repeat(50));
    console.log(`Log file: ${LOG_FILE}`);
    console.log(`Server URL: http://${HOST}:${PORT}`);
    console.log(`SSE Endpoint: http://${HOST}:${PORT}/log`);
    console.log('='.repeat(50));

    // Ensure log file directory exists
    const logDir = path.dirname(LOG_FILE);
    if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
    }

    // Create log file if it doesn't exist
    if (!fs.existsSync(LOG_FILE)) {
        console.log(`Creating log file: ${LOG_FILE}`);
        fs.writeFileSync(LOG_FILE, '');
    }

    // Initialize components
    const logWatcher = new LogWatcher(LOG_FILE);
    const httpServer = new HTTPServer({ host: HOST, port: PORT });
    const sseHandler = new SSEHandler(logWatcher);

    // Set static files directory
    httpServer.setStaticDir(path.join(__dirname, 'public'));

    // Register SSE route
    httpServer.addRoute('GET', '/log', (req, res) => {
        sseHandler.handleConnection(req, res);
    });

    // Start services
    try {
        await httpServer.start();
        logWatcher.start();
        console.log('Log watcher started.');
        console.log(`\nOpen http://${HOST}:${PORT} in your browser`);
        console.log('Press Ctrl+C to stop\n');
    } catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }

    // Graceful shutdown
    const shutdown = () => {
        console.log('\nShutting down...');
        sseHandler.closeAll();
        logWatcher.stop();
        httpServer.stop().then(() => {
            console.log('Server stopped.');
            process.exit(0);
        });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}

main();
