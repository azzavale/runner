# Workspace Selection Flow

## Problem

Runner hardcodes `~/Runner` as the workspace. The user should choose where their "universe" lives on first launch. That folder contains everything: AI config (`.runner/`, `.claude/`, `CLAUDE.md`), PARA scaffold, and user data.

## Decisions

- First launch: welcome screen with "Choose Folder" button (native OS picker)
- Subsequent launches: auto-reopen last workspace (no picker)
- Scaffold: full setup (`.runner/`, `.claude/`, `CLAUDE.md`, PARA dirs) but don't overwrite existing files
- Terminal PTY starts in workspace root and auto-runs `claude`
- Single-window approach: welcome screen is a React component, not a separate window

## State Machine

```
App launch
  → electron-store has "workspacePath"?
    → YES: scaffold missing pieces, send path to renderer, show app
    → NO:  show welcome screen
      → user clicks "Choose Folder"
      → IPC to main → native dialog.showOpenDialog
      → main saves path, scaffolds, returns path
      → welcome unmounts, app appears
```

## IPC Changes

- `workspace:getPath` — returns stored workspace path or null
- `workspace:selectFolder` — opens native folder picker, scaffolds, persists, returns path or null
- `resolveWorkspacePath` reads from electron-store instead of hardcoded constant

## Renderer Flow

`App.tsx` has three states: `loading` → `no-workspace` (WelcomeScreen) → `ready` (AppLayout + QuickNav).

## Terminal Scoping

- PTY `cwd` set to workspace path
- Auto-writes `claude\n` to PTY after creation

## Files Touched

- New: `src/renderer/components/welcome/WelcomeScreen.tsx`
- Modify: `src/main/ipc/workspace-ipc.ts` (new handlers, dynamic path)
- Modify: `src/main/index.ts` (pass workspace path to scaffold conditionally)
- Modify: `src/preload/index.ts` + `types.ts` (new IPC methods)
- Modify: `src/shared/types/ipc.ts` (new channel constants)
- Modify: `src/renderer/App.tsx` (state machine)
- Modify: `src/renderer/components/terminal/useTerminal.ts` (cwd + auto-run claude)
- Modify: `src/renderer/components/layout/StatusBar.tsx` (show real path)
