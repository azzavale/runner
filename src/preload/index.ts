import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '@shared/types/ipc';
import type { RunnerAPI } from './types';

/**
 * Creates a subscribe pattern for IPC events.
 * Returns an unsubscribe function for cleanup.
 */
function createSubscription<T extends unknown[]>(
  channel: string,
  callback: (...args: T) => void
): () => void {
  const handler = (_event: Electron.IpcRendererEvent, ...args: unknown[]) => {
    callback(...(args as T));
  };
  ipcRenderer.on(channel, handler);
  return () => ipcRenderer.removeListener(channel, handler);
}

const api: RunnerAPI = {
  pty: {
    create: (options = {}) =>
      ipcRenderer.invoke(IPC_CHANNELS.PTY_CREATE, options),
    write: (id, data) =>
      ipcRenderer.send(IPC_CHANNELS.PTY_DATA, id, data),
    resize: (id, cols, rows) =>
      ipcRenderer.invoke(IPC_CHANNELS.PTY_RESIZE, id, cols, rows),
    destroy: (id) =>
      ipcRenderer.invoke(IPC_CHANNELS.PTY_DESTROY, id),
    onData: (callback) =>
      createSubscription(IPC_CHANNELS.PTY_DATA, callback),
    onExit: (callback) =>
      createSubscription(IPC_CHANNELS.PTY_EXIT, callback),
  },

  workspace: {
    getPath: () =>
      ipcRenderer.invoke(IPC_CHANNELS.WORKSPACE_GET_PATH),
    selectFolder: () =>
      ipcRenderer.invoke(IPC_CHANNELS.WORKSPACE_SELECT_FOLDER),
    readFile: (path) =>
      ipcRenderer.invoke(IPC_CHANNELS.WORKSPACE_READ, path),
    writeFile: (path, content) =>
      ipcRenderer.invoke(IPC_CHANNELS.WORKSPACE_WRITE, path, content),
    listFiles: (directory, recursive) =>
      ipcRenderer.invoke(IPC_CHANNELS.WORKSPACE_LIST, directory, recursive),
    search: (query) =>
      ipcRenderer.invoke(IPC_CHANNELS.WORKSPACE_SEARCH, query),
    onFileChange: (callback) =>
      createSubscription(IPC_CHANNELS.WORKSPACE_FILE_CHANGED, callback),
  },

  settings: {
    get: (key) =>
      ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET, key),
    set: (key, value) =>
      ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SET, key, value),
  },
};

contextBridge.exposeInMainWorld('runner', api);
