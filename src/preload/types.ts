import type { PtyCreateOptions, PtyCreateResult, FileChangeEvent } from '@shared/types/ipc';
import type { WorkspaceFile } from '@shared/types/workspace';

/** The typed API exposed to the renderer via window.runner */
export interface RunnerAPI {
  pty: {
    create: (options?: PtyCreateOptions) => Promise<PtyCreateResult>;
    write: (id: number, data: string) => void;
    resize: (id: number, cols: number, rows: number) => Promise<void>;
    destroy: (id: number) => Promise<void>;
    onData: (callback: (id: number, data: string) => void) => () => void;
    onExit: (callback: (id: number, exitCode: number) => void) => () => void;
  };
  workspace: {
    getPath: () => Promise<string | null>;
    selectFolder: () => Promise<string | null>;
    readFile: (path: string) => Promise<string>;
    writeFile: (path: string, content: string) => Promise<void>;
    listFiles: (directory: string, recursive?: boolean) => Promise<WorkspaceFile[]>;
    search: (query: string) => Promise<unknown[]>;
    onFileChange: (callback: (event: FileChangeEvent) => void) => () => void;
  };
  settings: {
    get: <T>(key: string) => Promise<T | undefined>;
    set: <T>(key: string, value: T) => Promise<void>;
  };
}

declare global {
  interface Window {
    runner: RunnerAPI;
  }
}
