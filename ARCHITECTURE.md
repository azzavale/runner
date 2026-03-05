# Runner Architecture

Runner is an AI-native productivity desktop app that embeds Claude Code's agentic capabilities for project management, tasks, notes, and planning inside a minimal Electron shell.

## System Overview

Runner uses a **three-process model** for stability and performance:

```
┌─────────────────────────────────────────────────────────────┐
│                    Electron Main Process                      │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Agent Service │  │  Workspace   │  │  IPC Hub          │  │
│  │ (SDK query)  │  │  Service     │  │  (main ↔ renderer │  │
│  │              │  │  (files,     │  │   main ↔ pty-host) │  │
│  │  canUseTool  │  │   SQLite,    │  │                    │  │
│  │  callbacks   │  │   chokidar)  │  │                    │  │
│  └──────────────┘  └──────────────┘  └───────────────────┘  │
│          │                │                   │    │          │
└──────────┼────────────────┼───────────────────┼────┼──────────┘
           │                │                   │    │
    ┌──────┼────────────────┼───────────────────┼────┼──────┐
    │      ▼                ▼                   │    │      │
    │  ┌─────────────────────────────────────┐  │    │      │
    │  │       Renderer Process (React)       │  │    │      │
    │  │                                      │  │    │      │
    │  │  ┌──────────┬──────────┬──────────┐  │  │    │      │
    │  │  │ Nav Panel│ Terminal │ Context  │  │  │    │      │
    │  │  │ (15%)   │ (60%)   │ Panel    │  │  │    │      │
    │  │  │ Files   │ xterm.js│ (25%)    │  │  │    │      │
    │  │  │ Projects│ WebGL   │ Preview  │  │  │    │      │
    │  │  │ QuickNav│         │ AI Log   │  │  │    │      │
    │  │  └──────────┴──────────┴──────────┘  │  │    │      │
    │  │  ┌──────────────────────────────────┐ │  │    │      │
    │  │  │ Status Bar (mode, tokens, sync)  │ │  │    │      │
    │  │  └──────────────────────────────────┘ │  │    │      │
    │  └─────────────────────────────────────┘  │    │      │
    │                Electron IPC                │    │      │
    └────────────────────────────────────────────┘    │      │
                                                      │      │
    ┌─────────────────────────────────────────────────┼──────┘
    │                                                 │
    │      PTY Host Process (child_process.fork)      │
    │                                                 │
    │  ┌──────────────┐  ┌─────────────────────┐     │
    │  │  PTY Manager  │  │  Flow Control       │     │
    │  │  (node-pty)   │  │  (backpressure)     │     │
    │  └──────────────┘  └─────────────────────┘     │
    │           Node.js IPC (process.send)            │
    └─────────────────────────────────────────────────┘
```

## Data Flow

```
Markdown/JSON Files (canonical source of truth)
        │
        ▼
  File Watcher (chokidar)
        │
        ├──► SQLite Index (derived, rebuildable)
        │         │
        │         ▼
        │    React UI (queries via IPC)
        │
        └──► Git Auto-Commit (audit trail + undo)
```

### Data Architecture

- **Canonical storage**: Plain Markdown files (notes, docs) + JSON files (tasks, project config) in the filesystem
- **Derived index**: SQLite database rebuilt from files on startup, incrementally updated via file watcher
- **Version control**: Git auto-commits on every agent action for audit trail and reversibility
- **Workspace structure**: PARA method (Projects / Areas / Resources / Archive)

## AI Integration

The Claude Agent SDK `query()` function runs in the main process. It spawns Claude Code as a subprocess that reads/writes workspace files directly.

### Three UX Modes

| Mode | SDK Permission Mode | Behavior |
|------|-------------------|----------|
| **Plan** | `plan` | Read-only. Claude analyzes workspace, suggests actions, never executes. |
| **Act** | `default` | Claude executes with confirmation gates. `canUseTool` callback surfaces permission prompts to the renderer UI via IPC. |
| **Auto** | `acceptEdits` | Claude works autonomously on pre-approved task types. Pauses only for ambiguous situations. |

### Permission Flow (Act Mode)

```
Claude SDK requests tool use
  → AgentService.canUseTool() called
  → IPC send 'agent:permission-request' to renderer
  → Renderer shows permission UI overlay
  → User approves/denies
  → IPC send 'agent:permission-response' to main
  → Promise resolves in canUseTool
  → SDK continues or skips tool
```

### MCP (Model Context Protocol)

Runner registers custom MCP servers for productivity operations (task CRUD, workspace queries) and supports external MCP servers (Google Calendar, Todoist, Slack) via configuration.

## IPC Channels

### Renderer ↔ Main (Electron IPC)

| Channel | Direction | Pattern | Purpose |
|---------|-----------|---------|---------|
| `pty:create` | R→M | invoke/handle | Create PTY instance |
| `pty:data` | Bidirectional | send/on | Terminal I/O data |
| `pty:resize` | R→M | invoke/handle | Resize terminal |
| `agent:query` | R→M | invoke/handle | Start agent query |
| `agent:message` | M→R | send/on | Stream SDK messages |
| `agent:permission-request` | M→R | send/on | Permission prompt |
| `agent:permission-response` | R→M | send/on | Permission result |
| `workspace:read` | R→M | invoke/handle | Read file |
| `workspace:write` | R→M | invoke/handle | Write file |
| `workspace:file-changed` | M→R | send/on | File change notification |

### Main ↔ PTY Host (Node.js fork IPC)

Typed JSON messages with `type` discriminator field. See `src/pty-host/types.ts`.

## Technology Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Shell | Electron 34 | Desktop app container |
| UI | React 19 + TypeScript | Renderer framework |
| Terminal | xterm.js v5 + WebGL addon | Terminal emulation |
| PTY | node-pty | Pseudo-terminal creation |
| AI | Claude Agent SDK | Claude Code integration |
| Layout | react-resizable-panels | Three-column resizable layout |
| Database | better-sqlite3 | Derived index for queries |
| Validation | Zod | Schema validation for data files |
| VCS | isomorphic-git | Git operations in JS |
| File watch | chokidar | Filesystem monitoring |
| Build | Vite (renderer) + tsc (main/pty-host) | Bundling and compilation |
| Package | electron-builder | App distribution |
