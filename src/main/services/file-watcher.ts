import { watch } from 'chokidar';
import type { FSWatcher } from 'chokidar';
import type { FileChangeEvent } from '@shared/types/ipc';
import { FILE_WATCHER_DEBOUNCE_MS } from '@shared/constants';

type ChangeCallback = (event: FileChangeEvent) => void;

/**
 * Watches the workspace directory for file changes using chokidar.
 * Debounces rapid changes and emits typed events.
 */
export class FileWatcherService {
  private watcher: FSWatcher | null = null;
  private callbacks: ChangeCallback[] = [];
  private debounceTimers = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(private rootPath: string) {}

  start(): void {
    this.watcher = watch(this.rootPath, {
      persistent: true,
      ignoreInitial: true,
      ignored: [
        '**/node_modules/**',
        '**/.git/**',
        '**/*.db',
        '**/*.db-journal',
        '**/*.db-wal',
      ],
      awaitWriteFinish: {
        stabilityThreshold: FILE_WATCHER_DEBOUNCE_MS,
        pollInterval: 50,
      },
    });

    this.watcher.on('add', (path) => this.emit('add', path));
    this.watcher.on('change', (path) => this.emit('change', path));
    this.watcher.on('unlink', (path) => this.emit('unlink', path));
  }

  onChange(callback: ChangeCallback): void {
    this.callbacks.push(callback);
  }

  async stop(): Promise<void> {
    for (const timer of this.debounceTimers.values()) {
      clearTimeout(timer);
    }
    this.debounceTimers.clear();
    await this.watcher?.close();
    this.watcher = null;
  }

  private emit(type: FileChangeEvent['type'], filePath: string): void {
    // Debounce per-file
    const existing = this.debounceTimers.get(filePath);
    if (existing) clearTimeout(existing);

    this.debounceTimers.set(
      filePath,
      setTimeout(() => {
        this.debounceTimers.delete(filePath);
        const event: FileChangeEvent = {
          type,
          path: filePath,
          timestamp: Date.now(),
        };
        for (const cb of this.callbacks) cb(event);
      }, FILE_WATCHER_DEBOUNCE_MS)
    );
  }
}
