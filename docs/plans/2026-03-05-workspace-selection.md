# Workspace Selection Flow Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** On first launch, show a welcome screen where the user picks a folder; that folder becomes the scoped workspace. On subsequent launches, auto-reopen the last workspace.

**Architecture:** Main process persists workspace path in electron-store. Renderer has a state machine: `loading` → `no-workspace` (welcome) → `ready` (app). All IPC workspace operations resolve relative to the stored path. Terminal PTY starts in workspace root and auto-runs `claude`.

**Tech Stack:** Electron (dialog, ipcMain), electron-store, React, Zustand, node-pty

---

### Task 1: Add IPC channels for workspace path

**Files:**
- Modify: `src/shared/types/ipc.ts`

**Step 1: Add new channel constants**

Add two new channels to `IPC_CHANNELS` after the existing workspace channels:

```typescript
  WORKSPACE_GET_PATH: 'workspace:getPath',
  WORKSPACE_SELECT_FOLDER: 'workspace:selectFolder',
```

**Step 2: Commit**

```bash
git add src/shared/types/ipc.ts
git commit -m "feat: add workspace path IPC channels"
```

---

### Task 2: Add preload API for workspace path

**Files:**
- Modify: `src/preload/index.ts`
- Modify: `src/preload/types.ts`

**Step 1: Add methods to RunnerAPI interface in `types.ts`**

Add to the `workspace` block in `RunnerAPI`:

```typescript
    getPath: () => Promise<string | null>;
    selectFolder: () => Promise<string | null>;
```

**Step 2: Add implementations in `index.ts`**

Add to the `workspace` block in the `api` object:

```typescript
    getPath: () =>
      ipcRenderer.invoke(IPC_CHANNELS.WORKSPACE_GET_PATH),
    selectFolder: () =>
      ipcRenderer.invoke(IPC_CHANNELS.WORKSPACE_SELECT_FOLDER),
```

**Step 3: Commit**

```bash
git add src/preload/index.ts src/preload/types.ts
git commit -m "feat: expose workspace getPath and selectFolder in preload"
```

---

### Task 3: Implement main process IPC handlers

**Files:**
- Modify: `src/main/ipc/workspace-ipc.ts`
- Modify: `src/main/index.ts`

**Step 1: Rewrite `workspace-ipc.ts`**

Replace the hardcoded `DEFAULT_WORKSPACE_ROOT` with dynamic path from electron-store. Add handlers for `getPath` and `selectFolder`. The `selectFolder` handler uses `dialog.showOpenDialog`, saves the path, scaffolds the workspace via `WorkspaceService`, and returns the path.

Key changes:
- Import `dialog` from electron and `BrowserWindow`
- Import `WorkspaceService`
- Read/write `workspacePath` from `electron-store`
- `resolveWorkspacePath` reads from store instead of constant
- `registerWorkspaceIpcHandlers` now receives no args but has access to store
- New `WORKSPACE_GET_PATH` handler returns `store.get('workspacePath') ?? null`
- New `WORKSPACE_SELECT_FOLDER` handler:
  1. `dialog.showOpenDialog({ properties: ['openDirectory', 'createDirectory'] })`
  2. If cancelled, return null
  3. Save path to store
  4. `new WorkspaceService(path).initialize()`
  5. Return path

```typescript
import { ipcMain, dialog, BrowserWindow } from 'electron';
import { IPC_CHANNELS } from './ipc-registry';
import ElectronStore from 'electron-store';
import fs from 'fs/promises';
import path from 'path';
import { WorkspaceService } from '../services/workspace-service';

const store = new ElectronStore();

function getWorkspacePath(): string | null {
  return (store.get('workspacePath') as string) ?? null;
}

export function registerWorkspaceIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.WORKSPACE_GET_PATH, () => {
    return getWorkspacePath();
  });

  ipcMain.handle(IPC_CHANNELS.WORKSPACE_SELECT_FOLDER, async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(win!, {
      properties: ['openDirectory', 'createDirectory'],
      title: 'Choose Workspace Folder',
    });
    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }
    const selectedPath = result.filePaths[0];
    store.set('workspacePath', selectedPath);
    const ws = new WorkspaceService(selectedPath);
    await ws.initialize();
    return selectedPath;
  });

  ipcMain.handle(
    IPC_CHANNELS.WORKSPACE_READ,
    async (_event, filePath: string) => {
      const fullPath = resolveWorkspacePath(filePath);
      return fs.readFile(fullPath, 'utf-8');
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.WORKSPACE_WRITE,
    async (_event, filePath: string, content: string) => {
      const fullPath = resolveWorkspacePath(filePath);
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.writeFile(fullPath, content, 'utf-8');
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.WORKSPACE_LIST,
    async (_event, directory: string, recursive?: boolean) => {
      const fullPath = resolveWorkspacePath(directory);
      try {
        const entries = await fs.readdir(fullPath, { withFileTypes: true });
        return entries.map((entry) => ({
          name: entry.name,
          path: path.join(directory, entry.name),
          type: entry.isDirectory() ? 'directory' : 'file',
          extension: entry.isFile() ? path.extname(entry.name) : undefined,
        }));
      } catch (err) {
        const code = err && typeof err === 'object' && 'code' in err ? (err as NodeJS.ErrnoException).code : '';
        if (code === 'ENOENT') {
          return [];
        }
        throw err;
      }
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.WORKSPACE_SEARCH,
    async (_event, query: string) => {
      return [];
    }
  );

  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, (_event, key: string) => {
    return store.get(key);
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SET, (_event, key: string, value: unknown) => {
    store.set(key, value);
  });
}

function resolveWorkspacePath(relativePath: string): string {
  const root = getWorkspacePath();
  if (!root) throw new Error('No workspace selected');
  const resolved = path.resolve(root, relativePath);
  if (!resolved.startsWith(root)) {
    throw new Error('Path traversal detected');
  }
  return resolved;
}
```

**Step 2: Update `src/main/index.ts`**

Remove `WorkspaceService` import and the `workspaceService.initialize()` call from `app.whenReady()`. The workspace is now initialized lazily when the user selects a folder (or on startup if path already saved). Add auto-scaffold on startup if path exists:

```typescript
app.whenReady().then(async () => {
  // Register all IPC handlers (before window, so preload can use them)
  registerWorkspaceIpcHandlers();

  // If a workspace was previously selected, re-scaffold missing pieces
  const ElectronStore = (await import('electron-store')).default;
  const store = new ElectronStore();
  const savedPath = store.get('workspacePath') as string | undefined;
  if (savedPath) {
    const ws = new WorkspaceService(savedPath);
    await ws.initialize();
  }

  // Fork the PTY host child process
  ptyHostManager = new PtyHostManager(
    path.join(__dirname, '../../pty-host/pty-host/index.js')
  );
  ptyHostManager.start();

  // Create the main window
  mainWindow = createMainWindow();

  // Register PTY IPC handlers
  registerPtyIpcHandlers(ptyHostManager);

  // Forward PTY data events to the renderer
  ptyHostManager.onData((id, data) => {
    mainWindow?.webContents.send('pty:data', id, data);
  });
  ptyHostManager.onExit((id, exitCode) => {
    mainWindow?.webContents.send('pty:exit', id, exitCode);
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createMainWindow();
    }
  });
});
```

**Step 3: Commit**

```bash
git add src/main/ipc/workspace-ipc.ts src/main/index.ts
git commit -m "feat: dynamic workspace path with folder selection"
```

---

### Task 4: Create WelcomeScreen component

**Files:**
- Create: `src/renderer/components/welcome/WelcomeScreen.tsx`

**Step 1: Create the component**

Minimal dark screen, centered. App name "Runner", subtitle, "Choose Folder" button. Clicking calls `window.runner.workspace.selectFolder()`. On success, calls `onWorkspaceSelected(path)` prop.

```tsx
import React, { useState } from 'react';

interface WelcomeScreenProps {
  onWorkspaceSelected: (path: string) => void;
}

export function WelcomeScreen({ onWorkspaceSelected }: WelcomeScreenProps) {
  const [selecting, setSelecting] = useState(false);

  const handleSelect = async () => {
    setSelecting(true);
    const path = await window.runner.workspace.selectFolder();
    if (path) {
      onWorkspaceSelected(path);
    } else {
      setSelecting(false);
    }
  };

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg-primary)',
        gap: 24,
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <h1
          style={{
            fontSize: 32,
            fontWeight: 700,
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-sans)',
            marginBottom: 8,
          }}
        >
          Runner
        </h1>
        <p
          style={{
            fontSize: 14,
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-sans)',
          }}
        >
          Choose a folder to use as your workspace
        </p>
      </div>
      <button
        onClick={handleSelect}
        disabled={selecting}
        style={{
          padding: '10px 24px',
          fontSize: 14,
          fontFamily: 'var(--font-sans)',
          fontWeight: 500,
          color: '#ffffff',
          backgroundColor: 'var(--accent)',
          border: 'none',
          borderRadius: 'var(--radius-md)',
          cursor: selecting ? 'wait' : 'pointer',
          opacity: selecting ? 0.7 : 1,
          transition: 'opacity 150ms',
        }}
      >
        {selecting ? 'Opening...' : 'Choose Folder'}
      </button>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/renderer/components/welcome/WelcomeScreen.tsx
git commit -m "feat: add WelcomeScreen component"
```

---

### Task 5: Wire App.tsx state machine

**Files:**
- Modify: `src/renderer/App.tsx`

**Step 1: Rewrite App.tsx**

Three states: `loading`, `no-workspace`, `ready`. On mount, call `getPath()`. If null, show welcome. If string, show app. Pass workspace path down so terminal can use it.

```tsx
import React, { useEffect, useState } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { QuickNav } from './components/navigation/QuickNav';
import { WelcomeScreen } from './components/welcome/WelcomeScreen';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useUIStore } from './stores/ui-store';

type AppState =
  | { status: 'loading' }
  | { status: 'no-workspace' }
  | { status: 'ready'; workspacePath: string };

export function App() {
  const [state, setState] = useState<AppState>({ status: 'loading' });

  useEffect(() => {
    window.runner.workspace.getPath().then((path) => {
      if (path) {
        setState({ status: 'ready', workspacePath: path });
      } else {
        setState({ status: 'no-workspace' });
      }
    });
  }, []);

  if (state.status === 'loading') {
    return null;
  }

  if (state.status === 'no-workspace') {
    return (
      <WelcomeScreen
        onWorkspaceSelected={(path) =>
          setState({ status: 'ready', workspacePath: path })
        }
      />
    );
  }

  return <ReadyApp workspacePath={state.workspacePath} />;
}

function ReadyApp({ workspacePath }: { workspacePath: string }) {
  useKeyboardShortcuts();
  const { isQuickNavOpen, setQuickNavOpen } = useUIStore();

  return (
    <>
      <AppLayout workspacePath={workspacePath} />
      <QuickNav isOpen={isQuickNavOpen} onClose={() => setQuickNavOpen(false)} />
    </>
  );
}
```

**Step 2: Commit**

```bash
git add src/renderer/App.tsx
git commit -m "feat: wire workspace selection state machine in App"
```

---

### Task 6: Thread workspace path through layout to terminal

**Files:**
- Modify: `src/renderer/components/layout/AppLayout.tsx`
- Modify: `src/renderer/components/terminal/TerminalPanel.tsx`
- Modify: `src/renderer/components/terminal/TerminalInstance.tsx`
- Modify: `src/renderer/components/terminal/useTerminal.ts`
- Modify: `src/renderer/components/layout/StatusBar.tsx`

**Step 1: AppLayout accepts and passes workspacePath**

Add `workspacePath: string` prop to `AppLayout`. Pass it to `<TerminalPanel>` and `<StatusBar>`.

**Step 2: TerminalPanel passes workspacePath to TerminalInstance**

Add `workspacePath: string` prop. Pass it through to each `<TerminalInstance>`.

**Step 3: TerminalInstance passes workspacePath to useTerminal**

Add `workspacePath: string` prop. Pass to `useTerminal(containerRef, tabId, isVisible, workspacePath)`.

**Step 4: useTerminal uses cwd and auto-runs claude**

In `initTerminal`, pass `cwd: workspacePath` to `window.runner.pty.create()`. After PTY is connected (`then` callback, after wiring onData/onExit/terminal.onData), write `claude\n`:

```typescript
window.runner.pty
  .create({
    cols: terminal.cols,
    rows: terminal.rows,
    cwd: workspacePath,
  })
  .then(({ id }) => {
    ptyId = id;
    useTerminalStore.getState().setPtyId(tabId, id);

    unsubData = window.runner.pty.onData((receivedId, data) => {
      if (receivedId === id) {
        terminal.write(data);
      }
    });

    unsubExit = window.runner.pty.onExit((receivedId, exitCode) => {
      if (receivedId === id) {
        terminal.write(`\r\n[Process exited with code ${exitCode}]\r\n`);
      }
    });

    terminal.onData((data) => {
      window.runner.pty.write(id, data);
    });

    // Auto-launch Claude Code
    window.runner.pty.write(id, 'claude\n');
  });
```

**Step 5: StatusBar shows real workspace path**

Replace hardcoded `~/Runner` with the `workspacePath` prop. Display just the basename or a shortened path.

**Step 6: Commit**

```bash
git add src/renderer/components/layout/AppLayout.tsx src/renderer/components/terminal/TerminalPanel.tsx src/renderer/components/terminal/TerminalInstance.tsx src/renderer/components/terminal/useTerminal.ts src/renderer/components/layout/StatusBar.tsx
git commit -m "feat: thread workspace path to terminal, auto-run claude"
```

---

### Task 7: Build verification

**Step 1: Run build**

```bash
npm run build
```

Expected: zero errors.

**Step 2: Verify no stale references**

```bash
grep -r "DEFAULT_WORKSPACE_ROOT" src/
```

Expected: only `src/shared/constants.ts` (the constant definition, now unused but harmless).

**Step 3: Commit if any fixes needed**

---

## Files Summary

**Create (1):** `WelcomeScreen.tsx`

**Modify (9):** `ipc.ts`, `preload/index.ts`, `preload/types.ts`, `workspace-ipc.ts`, `main/index.ts`, `App.tsx`, `AppLayout.tsx`, `TerminalPanel.tsx`, `TerminalInstance.tsx`, `useTerminal.ts`, `StatusBar.tsx`
