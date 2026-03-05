# ADR 0003: Claude Agent SDK Integration Pattern

## Status

Accepted

## Context

Runner needs to integrate Claude Code's agentic capabilities for AI-powered productivity features. The Claude Agent SDK (`@anthropic-ai/claude-agent-sdk`) provides a `query()` function that spawns Claude Code as a subprocess and returns an async generator of messages.

## Decision

An `AgentService` singleton in the main process wraps the Agent SDK. It:

1. Calls `query()` with workspace-specific configuration
2. Streams SDK messages to the renderer via IPC (`agent:message` channel)
3. Implements `canUseTool` callbacks that bridge permission requests to the renderer UI via IPC
4. Maps Runner's three UX modes (Plan/Act/Auto) to SDK permission modes
5. Registers custom MCP servers for productivity-specific tools

### Mode Mapping

| Runner Mode | SDK `permissionMode` | `canUseTool` | Behavior |
|-------------|---------------------|--------------|----------|
| Plan | `plan` | N/A | Read-only analysis |
| Act | `default` | Yes — bridges to UI | Confirmation gates per tool |
| Auto | `acceptEdits` | Optional | Auto-approve file operations |

### Permission Bridge

In Act mode, when the SDK calls `canUseTool(toolName, input)`:
1. `AgentService` generates a `requestId` and sends `agent:permission-request` to the renderer
2. The renderer displays a permission overlay showing what the agent wants to do
3. The user approves or denies
4. The renderer sends `agent:permission-response` back to main
5. The pending Promise resolves, and the SDK continues

## Rationale

- The Agent SDK is the official, supported way to embed Claude Code programmatically
- Running in the main process gives the SDK direct filesystem access (required for its tools)
- The `canUseTool` callback is the perfect integration point for Runner's progressive autonomy system
- MCP servers provide extensibility without modifying the core SDK integration

## Consequences

- The Agent SDK spawns a Node.js subprocess — packaged Electron apps must ensure the CLI JS file is outside the asar archive (`asarUnpack` in electron-builder config)
- Token consumption is significant (40-80k+ per complex session) — the status bar should show real-time token usage
- The main process holds agent state; if the main process crashes, the active query is lost (acceptable for v1)
