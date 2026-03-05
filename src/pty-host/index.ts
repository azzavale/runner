/**
 * PTY Host Process
 *
 * This runs as a separate Node.js child process, forked by the Electron main process.
 * It owns all node-pty instances, isolating native module crashes from the main process.
 *
 * Communication with the main process uses Node.js IPC (process.send / process.on).
 */

// Restore PATH when launched from GUI context (e.g. double-click) where it may be minimal
import 'fix-path';

import { PtyManager } from './pty-manager';
import type { PtyHostRequest, PtyHostEvent } from './types';

const manager = new PtyManager();

function send(event: PtyHostEvent): void {
  process.send?.(event);
}

// Forward PTY data and exit events to the main process
manager.onData((id, data) => {
  send({ type: 'data', id, data });
});

manager.onExit((id, exitCode) => {
  send({ type: 'exit', id, exitCode });
});

// Handle messages from the main process
process.on('message', (msg: PtyHostRequest) => {
  try {
    switch (msg.type) {
      case 'create':
        manager.create(msg.id, msg.options);
        send({ type: 'created', id: msg.id });
        break;
      case 'write':
        manager.write(msg.id, msg.data);
        break;
      case 'resize':
        manager.resize(msg.id, msg.cols, msg.rows);
        break;
      case 'destroy':
        manager.destroy(msg.id);
        break;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    send({ type: 'error', id: (msg as { id: number }).id, message });
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  manager.destroyAll();
  process.exit(0);
});

process.on('disconnect', () => {
  manager.destroyAll();
  process.exit(0);
});

// Catch unhandled errors to prevent crashes
process.on('uncaughtException', (err) => {
  console.error('[pty-host] Uncaught exception:', err);
});
