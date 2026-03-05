import { ChildProcess, execSync, fork } from 'child_process';
import type { PtyCreateOptions } from '@shared/types/ipc';

/** Message types sent from main to PTY host */
type PtyHostRequest =
  | { type: 'create'; id: number; options: PtyCreateOptions }
  | { type: 'write'; id: number; data: string }
  | { type: 'resize'; id: number; cols: number; rows: number }
  | { type: 'destroy'; id: number };

/** Message types received from PTY host */
type PtyHostEvent =
  | { type: 'created'; id: number }
  | { type: 'data'; id: number; data: string }
  | { type: 'exit'; id: number; exitCode: number }
  | { type: 'error'; id: number; message: string };

type DataCallback = (id: number, data: string) => void;
type ExitCallback = (id: number, exitCode: number) => void;

/** Try to get system Node path; node-pty prebuilds often work better with it than Electron's Node */
function getNodePath(): string | undefined {
  try {
    return execSync('command -v node 2>/dev/null || which node 2>/dev/null', {
      encoding: 'utf8',
      env: { PATH: process.env.PATH ?? '' },
    }).trim();
  } catch {
    return undefined;
  }
}

/**
 * Manages the PTY host child process. Provides a typed API for
 * creating/writing/resizing/destroying PTY instances.
 */
export class PtyHostManager {
  private child: ChildProcess | null = null;
  private nextId = 1;
  private dataListeners: DataCallback[] = [];
  private exitListeners: ExitCallback[] = [];

  constructor(private scriptPath: string) {}

  start(): void {
    const execPath = getNodePath();
    this.child = fork(this.scriptPath, [], {
      stdio: ['pipe', 'pipe', 'pipe', 'ipc'],
      ...(execPath && { execPath }),
    });

    this.child.on('message', (msg: PtyHostEvent) => {
      switch (msg.type) {
        case 'data':
          for (const cb of this.dataListeners) cb(msg.id, msg.data);
          break;
        case 'exit':
          for (const cb of this.exitListeners) cb(msg.id, msg.exitCode);
          break;
        case 'error':
          console.error(`[pty-host] PTY ${msg.id} error: ${msg.message}`);
          break;
      }
    });

    this.child.stderr?.on('data', (chunk: Buffer) => {
      console.error(`[pty-host:stderr] ${chunk.toString().trimEnd()}`);
    });

    this.child.on('exit', (code) => {
      console.error(`[pty-host] Process exited with code ${code}`);
      // Auto-restart on unexpected exit
      if (code !== 0) {
        setTimeout(() => this.start(), 1000);
      }
    });
  }

  private send(msg: PtyHostRequest): void {
    this.child?.send(msg);
  }

  create(options: PtyCreateOptions): number {
    const id = this.nextId++;
    this.send({ type: 'create', id, options });
    return id;
  }

  write(id: number, data: string): void {
    this.send({ type: 'write', id, data });
  }

  resize(id: number, cols: number, rows: number): void {
    this.send({ type: 'resize', id, cols, rows });
  }

  destroy(id: number): void {
    this.send({ type: 'destroy', id });
  }

  onData(callback: DataCallback): void {
    this.dataListeners.push(callback);
  }

  onExit(callback: ExitCallback): void {
    this.exitListeners.push(callback);
  }

  shutdown(): void {
    this.child?.kill();
    this.child = null;
  }
}
