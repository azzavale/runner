import { app, BrowserWindow } from 'electron';
import path from 'path';
import { createMainWindow } from './windows/main-window';
import { registerPtyIpcHandlers } from './ipc/pty-ipc';
import { registerWorkspaceIpcHandlers } from './ipc/workspace-ipc';
import { PtyHostManager } from './ipc/pty-host-manager';

let mainWindow: BrowserWindow | null = null;
let ptyHostManager: PtyHostManager | null = null;

// Ensure single instance
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

app.whenReady().then(async () => {
  // Register workspace IPC handlers first (before window, so preload can use them)
  registerWorkspaceIpcHandlers();

  // If a workspace was previously selected, re-scaffold missing pieces
  const ElectronStore = (await import('electron-store')).default;
  const store = new ElectronStore();
  const savedPath = store.get('workspacePath') as string | undefined;
  if (savedPath) {
    const { WorkspaceService } = await import('./services/workspace-service.js');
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

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    ptyHostManager?.shutdown();
    app.quit();
  }
});

app.on('before-quit', () => {
  ptyHostManager?.shutdown();
});
