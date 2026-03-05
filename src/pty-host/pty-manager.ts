import * as fs from 'fs';
import * as path from 'path';
import * as pty from 'node-pty';
import type { PtyCreateOptions } from '@shared/types/ipc';
import { DEFAULT_TERMINAL_SIZE } from '@shared/constants';

type DataCallback = (id: number, data: string) => void;
type ExitCallback = (id: number, exitCode: number) => void;

/**
 * Manages node-pty instances. Each PTY is identified by a numeric ID
 * assigned by the main process.
 */
export class PtyManager {
  private ptys = new Map<number, pty.IPty>();
  private dataCallbacks: DataCallback[] = [];
  private exitCallbacks: ExitCallback[] = [];

  create(id: number, options: PtyCreateOptions): void {
    const shell = options.shell || this.getDefaultShell();
    const cols = options.cols || DEFAULT_TERMINAL_SIZE.cols;
    const rows = options.rows || DEFAULT_TERMINAL_SIZE.rows;
    const cwd = this.resolveCwd(options.cwd);

    const instance = pty.spawn(shell, ['-l'], {
      name: 'xterm-256color',
      cols,
      rows,
      cwd,
      env: { ...process.env, ...options.env } as Record<string, string>,
    });

    instance.onData((data) => {
      for (const cb of this.dataCallbacks) cb(id, data);
    });

    instance.onExit(({ exitCode }) => {
      this.ptys.delete(id);
      for (const cb of this.exitCallbacks) cb(id, exitCode);
    });

    this.ptys.set(id, instance);
  }

  write(id: number, data: string): void {
    this.ptys.get(id)?.write(data);
  }

  resize(id: number, cols: number, rows: number): void {
    this.ptys.get(id)?.resize(cols, rows);
  }

  destroy(id: number): void {
    const instance = this.ptys.get(id);
    if (instance) {
      instance.kill();
      this.ptys.delete(id);
    }
  }

  onData(callback: DataCallback): void {
    this.dataCallbacks.push(callback);
  }

  onExit(callback: ExitCallback): void {
    this.exitCallbacks.push(callback);
  }

  destroyAll(): void {
    for (const [id, instance] of this.ptys) {
      instance.kill();
    }
    this.ptys.clear();
  }

  private resolveCwd(cwd?: string): string {
    const candidates = [
      cwd,
      process.env.HOME,
      process.env.USERPROFILE,
      '/',
    ].filter(Boolean) as string[];
    for (const dir of candidates) {
      try {
        if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
          return path.resolve(dir);
        }
      } catch {
        // Skip invalid paths
      }
    }
    return '/';
  }

  private getDefaultShell(): string {
    if (process.platform === 'win32') return 'powershell.exe';
    // Use system default paths to avoid posix_spawnp failures when $SHELL
    // points to a path that fails in forked/Electron contexts (e.g. nvm paths)
    if (process.platform === 'darwin') return '/bin/zsh';
    return '/bin/bash';
  }
}
