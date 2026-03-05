import { ipcMain } from 'electron';
import { IPC_CHANNELS } from './ipc-registry';
import fs from 'fs/promises';
import path from 'path';
import { DEFAULT_WORKSPACE_ROOT } from '@shared/constants';

export function registerWorkspaceIpcHandlers(): void {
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
      const entries = await fs.readdir(fullPath, { withFileTypes: true });
      return entries.map((entry) => ({
        name: entry.name,
        path: path.join(directory, entry.name),
        type: entry.isDirectory() ? 'directory' : 'file',
        extension: entry.isFile() ? path.extname(entry.name) : undefined,
      }));
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.WORKSPACE_SEARCH,
    async (_event, query: string) => {
      // TODO: Implement full-text search via SQLite FTS5
      return [];
    }
  );
}

function resolveWorkspacePath(relativePath: string): string {
  // Prevent path traversal
  const resolved = path.resolve(DEFAULT_WORKSPACE_ROOT, relativePath);
  if (!resolved.startsWith(DEFAULT_WORKSPACE_ROOT)) {
    throw new Error('Path traversal detected');
  }
  return resolved;
}
