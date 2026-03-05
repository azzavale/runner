import path from 'path';
import os from 'os';

/** Default workspace root directory */
export const DEFAULT_WORKSPACE_ROOT = path.join(os.homedir(), 'Runner');

/** PARA directory names */
export const PARA_DIRS = {
  PROJECTS: 'Projects',
  AREAS: 'Areas',
  RESOURCES: 'Resources',
  ARCHIVE: 'Archive',
} as const;

/** Runner internal directory */
export const RUNNER_DIR = '.runner';

/** SQLite index filename (gitignored) */
export const INDEX_DB_FILENAME = 'index.db';

/** Claude configuration directory */
export const CLAUDE_DIR = '.claude';

/** Custom slash commands directory */
export const COMMANDS_DIR = 'commands';

/** AI context file */
export const CLAUDE_MD = 'CLAUDE.md';

/** File extensions */
export const EXTENSIONS = {
  MARKDOWN: '.md',
  JSON: '.json',
} as const;

/** Debounce timing for file watcher (ms) */
export const FILE_WATCHER_DEBOUNCE_MS = 100;

/** Default terminal columns and rows */
export const DEFAULT_TERMINAL_SIZE = {
  cols: 120,
  rows: 30,
} as const;

/** Vite dev server port */
export const DEV_SERVER_PORT = 5173;
