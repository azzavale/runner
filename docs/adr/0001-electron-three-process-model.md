# ADR 0001: Electron Three-Process Model

## Status

Accepted

## Context

Runner needs to embed a terminal emulator (xterm.js + node-pty), an AI agent (Claude Agent SDK), and a React UI in a single desktop application. node-pty is a native C/C++ module that creates pseudo-terminal processes via `forkpty(3)`. Native module crashes can take down the hosting process.

## Decision

Runner uses three OS-level processes:

1. **Main process** (Electron main): Window management, app lifecycle, IPC hub, Agent SDK host, workspace services (SQLite, file watcher, git)
2. **Renderer process** (Electron renderer): React UI, xterm.js terminal rendering via WebGL
3. **PTY host process** (forked Node.js child via `child_process.fork()`): Owns all node-pty instances, manages PTY lifecycle and flow control

The PTY host communicates with the main process via Node.js IPC (`process.send()` / `process.on('message')`). The main process relays terminal data between the PTY host and renderer via Electron IPC.

## Rationale

- **Crash isolation**: A node-pty crash in the PTY host doesn't affect the main process or renderer. The PTY host can be restarted transparently.
- **Precedent**: VS Code uses the same pattern — a dedicated "pty host" utility process separate from both the main process and extension host.
- **Performance**: Terminal I/O is high-throughput. An isolated process can handle backpressure independently without blocking the main process event loop.
- **Security**: The renderer runs with `contextIsolation: true` and `nodeIntegration: false`. All Node.js access goes through the preload script's typed API.

## Consequences

- Additional IPC hop for terminal data (renderer → main → pty-host and back) adds ~1-2ms latency, imperceptible to users
- Three TypeScript compilation targets required (main, renderer, pty-host)
- Shared types must be carefully managed in `src/shared/`
