import { ipcMain } from 'electron';
import { IPC_CHANNELS } from './ipc-registry';
import type { PtyHostManager } from './pty-host-manager';
import type { PtyCreateOptions } from '@shared/types/ipc';

export function registerPtyIpcHandlers(ptyHost: PtyHostManager): void {
  ipcMain.handle(IPC_CHANNELS.PTY_CREATE, (_event, options: PtyCreateOptions) => {
    const id = ptyHost.create(options);
    return { id };
  });

  ipcMain.on(IPC_CHANNELS.PTY_DATA, (_event, id: number, data: string) => {
    ptyHost.write(id, data);
  });

  ipcMain.handle(IPC_CHANNELS.PTY_RESIZE, (_event, id: number, cols: number, rows: number) => {
    ptyHost.resize(id, cols, rows);
  });

  ipcMain.handle(IPC_CHANNELS.PTY_DESTROY, (_event, id: number) => {
    ptyHost.destroy(id);
  });
}
