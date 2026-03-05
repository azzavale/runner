import type { PtyCreateOptions, PtyCreateResult, FileChangeEvent } from '@shared/types/ipc';
import type { AgentQueryOptions, PermissionRequest, PermissionResponse, RunnerMode } from '@shared/types/agent';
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
  agent: {
    query: (prompt: string, options?: AgentQueryOptions) => Promise<void>;
    abort: () => Promise<void>;
    setMode: (mode: RunnerMode) => Promise<void>;
    onMessage: (callback: (message: unknown) => void) => () => void;
    onPermissionRequest: (callback: (request: PermissionRequest) => void) => () => void;
    respondToPermission: (response: PermissionResponse) => void;
    onStatus: (callback: (status: string) => void) => () => void;
  };
  workspace: {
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
