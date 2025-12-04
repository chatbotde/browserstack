/**
 * Simple HTTP Server
 * Serves static files and handles routing
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

class HTTPServer {
    constructor(options = {}) {
        this.host = options.host || 'localhost';
        this.port = options.port || 8000;
        this.staticDir = options.staticDir || null;
        this.routes = new Map();
        this.server = null;
    }

    /**
     * Set static files directory
     */
    setStaticDir(dir) {
        this.staticDir = path.resolve(dir);
    }

    /**
     * Add a route handler
     */
    addRoute(method, path, handler) {
        const key = `${method.toUpperCase()}:${path}`;
        this.routes.set(key, handler);
    }

    /**
     * Get content type based on file extension
     */
    getContentType(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        const types = {
            '.html': 'text/html',
            '.css': 'text/css',
            '.js': 'application/javascript',
            '.json': 'application/json',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.gif': 'image/gif',
            '.ico': 'image/x-icon',
            '.svg': 'image/svg+xml'
        };
        return types[ext] || 'text/plain';
    }

    /**
     * Serve a static file
     */
    serveStatic(req, res, urlPath) {
        if (!this.staticDir) {
            this.send404(res);
            return;
        }

        // Default to index.html for root
        let filePath = urlPath === '/' ? '/index.html' : urlPath;
        filePath = path.join(this.staticDir, filePath);

        // Security: prevent directory traversal
        if (!filePath.startsWith(this.staticDir)) {
            this.send403(res);
            return;
        }

        fs.readFile(filePath, (err, data) => {
            if (err) {
                this.send404(res);
                return;
            }

            const contentType = this.getContentType(filePath);
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(data);
        });
    }

    send404(res) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }

    send403(res) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('Forbidden');
    }

    /**
     * Handle incoming requests
     */
    handleRequest(req, res) {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const routeKey = `${req.method}:${url.pathname}`;

        // Check for registered route
        if (this.routes.has(routeKey)) {
            const handler = this.routes.get(routeKey);
            handler(req, res);
            return;
        }

        // Serve static files
        this.serveStatic(req, res, url.pathname);
    }

    /**
     * Start the HTTP server
     */
    start() {
        return new Promise((resolve, reject) => {
            this.server = http.createServer((req, res) => {
                this.handleRequest(req, res);
            });

            this.server.on('error', reject);

            this.server.listen(this.port, this.host, () => {
                console.log(`HTTP Server running at http://${this.host}:${this.port}`);
                resolve();
            });
        });
    }

    /**
     * Stop the HTTP server
     */
    stop() {
        return new Promise((resolve) => {
            if (this.server) {
                this.server.close(resolve);
            } else {
                resolve();
            }
        });
    }
}

module.exports = HTTPServer;
