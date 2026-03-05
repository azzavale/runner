/** Runner's three UX modes for AI interaction */
export type RunnerMode = 'plan' | 'act' | 'auto';

/** Agent query status */
export type AgentStatus = 'idle' | 'thinking' | 'tool-use' | 'waiting-permission' | 'error';

/** Options for starting an agent query */
export interface AgentQueryOptions {
  mode?: RunnerMode;
  allowedTools?: string[];
  context?: string;
}

/** A permission request from the agent to the user */
export interface PermissionRequest {
  requestId: string;
  toolName: string;
  toolInput: Record<string, unknown>;
  description: string;
  timestamp: number;
}

/** User's response to a permission request */
export interface PermissionResponse {
  requestId: string;
  allowed: boolean;
  remember?: boolean;
}

/** An entry in the AI activity log */
export interface ActivityLogEntry {
  id: string;
  timestamp: number;
  type: 'user-message' | 'assistant-message' | 'tool-call' | 'tool-result' | 'permission' | 'error';
  content: string;
  metadata?: Record<string, unknown>;
}

/** Agent state exposed to the renderer */
export interface AgentState {
  status: AgentStatus;
  currentMode: RunnerMode;
  activeQueryId: string | null;
  tokenUsage: {
    input: number;
    output: number;
  };
  activityLog: ActivityLogEntry[];
}
