/**
 * Server-Sent Events Handler
 * Manages SSE connections and broadcasts log updates to clients
 */

class SSEHandler {
    constructor(logWatcher) {
        this.logWatcher = logWatcher;
        this.clients = new Set();

        // Subscribe to log watcher updates
        this.logWatcher.on('data', (data) => {
            this.broadcast(data, 'log');
        });
    }

    /**
     * Format SSE message
     */
    formatSSE(data, event = null) {
        let message = '';
        if (event) {
            message += `event: ${event}\n`;
        }
        // SSE requires each line of data to be prefixed with "data: "
        const lines = data.split('\n');
        for (const line of lines) {
            message += `data: ${line}\n`;
        }
        message += '\n'; // End of message
        return message;
    }

    /**
     * Send SSE message to a client
     */
    sendToClient(res, data, event = null) {
        try {
            const message = this.formatSSE(data, event);
            res.write(message);
            return true;
        } catch (err) {
            return false;
        }
    }

    /**
     * Broadcast message to all connected clients
     */
    broadcast(data, event = null) {
        const disconnected = [];

        for (const client of this.clients) {
            if (!this.sendToClient(client, data, event)) {
                disconnected.push(client);
            }
        }

        // Remove disconnected clients
        for (const client of disconnected) {
            this.clients.delete(client);
            try {
                client.end();
            } catch (e) {
                // Ignore
            }
        }
    }

    /**
     * Handle new SSE connection
     */
    async handleConnection(req, res) {
        // Set SSE headers
        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Access-Control-Allow-Origin': '*'
        });

        // Send initial last 10 lines
        try {
            const initialLines = await this.logWatcher.getLastNLines(10);
            if (initialLines.length > 0) {
                const initialData = initialLines.join('\n');
                this.sendToClient(res, initialData, 'initial');
            } else {
                this.sendToClient(res, 'Waiting for log data...', 'initial');
            }
        } catch (err) {
            this.sendToClient(res, `Error reading log: ${err.message}`, 'initial');
        }

        // Add to clients set
        this.clients.add(res);

        // Send heartbeat to keep connection alive
        const heartbeatInterval = setInterval(() => {
            try {
                res.write(': heartbeat\n\n');
            } catch (err) {
                clearInterval(heartbeatInterval);
            }
        }, 15000);

        // Handle client disconnect
        req.on('close', () => {
            clearInterval(heartbeatInterval);
            this.clients.delete(res);
        });

        req.on('error', () => {
            clearInterval(heartbeatInterval);
            this.clients.delete(res);
        });
    }

    /**
     * Get number of connected clients
     */
    getClientCount() {
        return this.clients.size;
    }

    /**
     * Close all client connections
     */
    closeAll() {
        for (const client of this.clients) {
            try {
                client.end();
            } catch (e) {
                // Ignore
            }
        }
        this.clients.clear();
    }
}

module.exports = SSEHandler;
