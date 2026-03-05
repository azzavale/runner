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

  // Agent channels
  AGENT_QUERY: 'agent:query',
  AGENT_ABORT: 'agent:abort',
  AGENT_MESSAGE: 'agent:message',
  AGENT_PERMISSION_REQUEST: 'agent:permission-request',
  AGENT_PERMISSION_RESPONSE: 'agent:permission-response',
  AGENT_SET_MODE: 'agent:set-mode',
  AGENT_STATUS: 'agent:status',

  // Workspace channels
  WORKSPACE_READ: 'workspace:read',
  WORKSPACE_WRITE: 'workspace:write',
  WORKSPACE_LIST: 'workspace:list',
  WORKSPACE_SEARCH: 'workspace:search',
  WORKSPACE_FILE_CHANGED: 'workspace:file-changed',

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
