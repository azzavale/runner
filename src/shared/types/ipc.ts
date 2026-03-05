/**
 * IPC channel names — shared between main, renderer (via preload), and pty-host.
 */
export const IPC_CHANNELS = {
  // PTY channels
  PTY_CREATE: 'pty:create',
  PTY_DATA: 'pty:data',
  PTY_RESIZE: 'pty:resize',
  PTY_DESTROY: 'pty:destroy',
  PTY_EXIT: 'pty:exit',

  // Workspace channels
  WORKSPACE_READ: 'workspace:read',
  WORKSPACE_WRITE: 'workspace:write',
  WORKSPACE_LIST: 'workspace:list',
  WORKSPACE_SEARCH: 'workspace:search',
  WORKSPACE_FILE_CHANGED: 'workspace:file-changed',
  WORKSPACE_GET_PATH: 'workspace:getPath',
  WORKSPACE_SELECT_FOLDER: 'workspace:selectFolder',

  // Settings channels
  SETTINGS_GET: 'settings:get',
  SETTINGS_SET: 'settings:set',
} as const;

export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS];

/** Options for creating a new PTY instance */
export interface PtyCreateOptions {
  cwd?: string;
  shell?: string;
  cols?: number;
  rows?: number;
  env?: Record<string, string>;
}

/** Result from PTY creation */
export interface PtyCreateResult {
  id: number;
}

/** File change event emitted by the file watcher */
export interface FileChangeEvent {
  type: 'add' | 'change' | 'unlink';
  path: string;
  timestamp: number;
}

/** Workspace file listing request */
export interface WorkspaceListRequest {
  directory: string;
  recursive?: boolean;
}

/** Workspace search request */
export interface WorkspaceSearchRequest {
  query: string;
  fileTypes?: string[];
  limit?: number;
}
