import type { PtyCreateOptions } from '@shared/types/ipc';

/** Messages sent from the main process to the PTY host */
export type PtyHostRequest =
  | { type: 'create'; id: number; options: PtyCreateOptions }
  | { type: 'write'; id: number; data: string }
  | { type: 'resize'; id: number; cols: number; rows: number }
  | { type: 'destroy'; id: number };

/** Messages sent from the PTY host to the main process */
export type PtyHostEvent =
  | { type: 'created'; id: number }
  | { type: 'data'; id: number; data: string }
  | { type: 'exit'; id: number; exitCode: number }
  | { type: 'error'; id: number; message: string };
