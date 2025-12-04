/**
 * Log Watcher Client
 * Connects to server via SSE for real-time log updates
 */

class LogWatcherClient {
    constructor() {
        this.eventSource = null;
        this.lineCount = 0;
        this.autoScroll = true;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 10;
        this.reconnectDelay = 1000;

        // DOM elements
        this.logContent = document.getElementById('log-content');
        this.statusIndicator = document.getElementById('connection-status');
        this.statusText = document.getElementById('status-text');
        this.lineCountDisplay = document.getElementById('line-count');
        this.autoScrollCheckbox = document.getElementById('auto-scroll');
        this.clearBtn = document.getElementById('clear-btn');

        this.init();
    }

    init() {
        // Event listeners
        this.autoScrollCheckbox.addEventListener('change', (e) => {
            this.autoScroll = e.target.checked;
        });

        this.clearBtn.addEventListener('click', () => {
            this.clearDisplay();
        });

        // Start connection
        this.connect();
    }

    connect() {
        this.setStatus('connecting', 'Connecting...');

        // Create SSE connection
        this.eventSource = new EventSource('/log');

        this.eventSource.onopen = () => {
            this.reconnectAttempts = 0;
            this.setStatus('connected', 'Connected');
        };

        // Handle initial data
        this.eventSource.addEventListener('initial', (event) => {
            this.handleInitialData(event.data);
        });

        // Handle log updates
        this.eventSource.addEventListener('log', (event) => {
            this.handleLogUpdate(event.data);
        });

        // Handle errors
        this.eventSource.onerror = () => {
            this.handleError();
        };
    }

    setStatus(status, text) {
        this.statusIndicator.className = 'status-indicator ' + status;
        this.statusText.textContent = text;
    }

    handleInitialData(data) {
        this.logContent.innerHTML = '';
        this.lineCount = 0;

        if (data && data !== 'Waiting for log data...') {
            const lines = data.split('\n');
            lines.forEach(line => {
                if (line.trim()) {
                    this.addLogLine(line, false);
                }
            });
        }

        this.scrollToBottom();
    }

    handleLogUpdate(data) {
        if (!data) return;

        const lines = data.split('\n');
        lines.forEach(line => {
            if (line.trim()) {
                this.addLogLine(line, true);
            }
        });

        if (this.autoScroll) {
            this.scrollToBottom();
        }
    }

    addLogLine(text, isNew = false) {
        const line = document.createElement('div');
        line.className = 'log-line' + (isNew ? ' new' : '');
        line.textContent = text;

        this.logContent.appendChild(line);
        this.lineCount++;
        this.updateLineCount();

        // Limit lines to prevent memory issues
        const maxLines = 10000;
        while (this.logContent.children.length > maxLines) {
            this.logContent.removeChild(this.logContent.firstChild);
            this.lineCount--;
        }
    }

    updateLineCount() {
        this.lineCountDisplay.textContent = `Lines: ${this.lineCount}`;
    }

    scrollToBottom() {
        this.logContent.scrollTop = this.logContent.scrollHeight;
    }

    clearDisplay() {
        this.logContent.innerHTML = '';
        this.lineCount = 0;
        this.updateLineCount();
    }

    handleError() {
        if (this.eventSource) {
            this.eventSource.close();
        }

        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            this.setStatus('disconnected', `Reconnecting (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

            setTimeout(() => {
                this.connect();
            }, this.reconnectDelay * this.reconnectAttempts);
        } else {
            this.setStatus('disconnected', 'Connection failed. Refresh to retry.');
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.logWatcher = new LogWatcherClient();
});
