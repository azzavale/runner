import { BrowserWindow } from 'electron';
import path from 'path';
import { DEV_SERVER_PORT } from '@shared/constants';

export function createMainWindow(): BrowserWindow {
  const isDev = process.env.NODE_ENV !== 'production';

  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    title: 'Runner',
    backgroundColor: '#0a0a0a',
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, '../../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // Required for preload to access Node APIs indirectly
    },
  });

  if (isDev) {
    const devUrl = `http://localhost:${DEV_SERVER_PORT}`;
    // Retry loading until Vite dev server is ready
    const loadWithRetry = (attempt = 1) => {
      win.loadURL(devUrl).catch(() => {
        if (attempt < 30) {
          setTimeout(() => loadWithRetry(attempt + 1), 300);
        } else {
          console.error('[main] Failed to connect to dev server after 30 attempts');
        }
      });
    };
    loadWithRetry();
    win.webContents.openDevTools({ mode: 'detach' });
  } else {
    win.loadFile(path.join(__dirname, '../../../renderer/index.html'));
  }

  return win;
}
