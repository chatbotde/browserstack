# Log Watching Solution

## Problem Statement

This problem requires you to implement a log watching solution (similar to the `tail -f` command in UNIX). However, in this case, the log file is hosted on a remote machine (same machine as your server code).

The log file is in **append-only mode**.

You may implement the server in any programming language.

---

## Requirements

You have to implement the following:

1. **Server-side program** to monitor the given log file and capable of streaming updates that happen in it. This will run on the same machine as the log file.

2. **Web-based client** (accessible via URL like `http://localhost/log`) that prints the updates in the file as and when they happen and **NOT** upon page refresh. The page should be loaded once and it should keep getting updated in real-time.

3. **Initial load behavior**: The user sees the last 10 lines of the file when they visit the page for the first time.

---

## Problem Constraints

> **Please read these thoroughly**

| Constraint | Description |
|------------|-------------|
| **Real-time updates** | The server should push updates to the clients as we have to be as real-time as possible. |
| **Large file optimization** | Be aware that the log file may be several GB. How to optimize for retrieving the last 10 lines? |
| **Incremental updates only** | The server should not retransmit the entire file every time. It should only send the updates. |
| **Multiple clients** | The server should be able to handle multiple clients at the same time. |
| **No loading state** | The web page should not stay in loading state post the first load and it should not reload thereafter as well. |
| **No external libraries** | You may not use off-the-shelf external libraries or tools to read the file or provide tail-like functionalities. |

---

## Evaluation Criteria

We will be evaluating you for:
- Working solution
- Code efficiency
- Corner cases handling
- etc.

---

## Technical Hints

### Efficiently Reading Last N Lines from Large Files
- Use **reverse file reading** - seek to end of file and read backwards
- Avoid loading entire file into memory

### Real-time Streaming Options
- **WebSockets** - Full-duplex communication
- **Server-Sent Events (SSE)** - Server push to client

### File Monitoring
- Use file system watching/polling mechanisms
- Track file position to only read new content
