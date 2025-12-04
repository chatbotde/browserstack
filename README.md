# Log Watcher

Real-time log watching solution built with Node.js. Similar to `tail -f` but with a web-based client.

## Features

- ✅ **Real-time streaming** via Server-Sent Events (SSE)
- ✅ **Efficient large file handling** - reads only new content
- ✅ **Last 10 lines on connect** - efficient reverse reading
- ✅ **Multiple clients** - handles concurrent connections
- ✅ **No page refresh** - updates appear automatically
- ✅ **No external dependencies** - pure Node.js

## Project Structure

```
browserstack/
├── src/
│   ├── log-watcher.js      # File monitoring
│   ├── http-server.js      # HTTP server
│   └── sse-handler.js      # SSE connections
├── public/
│   ├── index.html          # Web client
│   ├── styles.css          # Styling
│   └── app.js              # Client JavaScript
├── utils/
│   └── log-generator.js    # Test utility
├── logs/
│   └── .gitkeep
├── server.js               # Entry point
├── package.json
└── README.md
```

## Quick Start

### 1. Start the Server

```bash
# Default (logs/app.log on port 8000)
node server.js

# Custom log file
node server.js /path/to/your/logfile.log

# Custom log file and port
node server.js /path/to/your/logfile.log 3000
```

Or using npm:
```bash
npm start
```

### 2. Open Browser

Navigate to: `http://localhost:8000`

### 3. Generate Test Logs (Optional)

In a separate terminal:
```bash
node utils/log-generator.js
```

Or using npm:
```bash
npm run generate-logs
```

## How It Works

### Server Side

1. **LogWatcher** monitors the log file by polling
   - Tracks file position to only read new content
   - Uses reverse reading for efficient last N lines retrieval
   - Emits events when new data is detected

2. **HTTPServer** serves static files and handles routes
   - Pure Node.js HTTP server
   - No Express or other frameworks

3. **SSEHandler** manages real-time connections
   - Sends initial 10 lines on connection
   - Broadcasts new log entries to all clients
   - Handles client disconnections

### Client Side

1. Uses `EventSource` API for SSE connection
2. Receives `initial` event with last 10 lines
3. Receives `log` events for new entries
4. Auto-reconnects on connection loss

## API

| Endpoint | Description |
|----------|-------------|
| `GET /` | Web client |
| `GET /log` | SSE stream endpoint |

## Configuration

Command line arguments:
- `arg[0]` - Log file path (default: `logs/app.log`)
- `arg[1]` - Port number (default: `8000`)

## Browser Support

- Chrome 6+
- Firefox 6+
- Safari 5+
- Edge 79+
- Opera 11+

## License

MIT
