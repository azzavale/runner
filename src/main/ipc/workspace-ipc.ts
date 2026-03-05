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
