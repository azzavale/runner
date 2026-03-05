import { BrowserWindow } from 'electron';
import { IPC_CHANNELS } from '../ipc/ipc-registry';
import type {
  RunnerMode,
  AgentQueryOptions,
  PermissionRequest,
  PermissionResponse,
} from '@shared/types/agent';
import crypto from 'crypto';

/**
 * Wraps the Claude Agent SDK, running queries in the main process
 * and bridging permission requests to the renderer UI via IPC.
 *
 * Integration with @anthropic-ai/claude-agent-sdk:
 *
 *   import { query } from '@anthropic-ai/claude-agent-sdk';
 *
 *   const result = query({
 *     prompt,
 *     options: {
 *       cwd: workspacePath,
 *       permissionMode: 'default',
 *       canUseTool: async (toolName, input) => { ... },
 *       mcpServers: [...],
 *     }
 *   });
 *
 * For v0.1, this is a scaffold. The actual SDK import and query loop
 * will be connected once dependencies are installed.
 */
export class AgentService {
  private currentMode: RunnerMode = 'plan';
  private pendingPermissions = new Map<
    string,
    (response: PermissionResponse) => void
  >();
  private abortController: AbortController | null = null;

  constructor(private mainWindow: BrowserWindow) {}

  async startQuery(
    prompt: string,
    options?: AgentQueryOptions
  ): Promise<void> {
    const mode = options?.mode || this.currentMode;
    this.abortController = new AbortController();

    // Notify renderer that query has started
    this.mainWindow.webContents.send(IPC_CHANNELS.AGENT_STATUS, 'thinking');

    try {
      // TODO: Connect to actual Agent SDK when dependencies are installed
      //
      // const result = query({
      //   prompt,
      //   options: {
      //     cwd: workspacePath,
      //     abortController: this.abortController,
      //     permissionMode: this.mapModeToPermissionMode(mode),
      //     canUseTool: mode === 'act' ? this.handlePermissionRequest.bind(this) : undefined,
      //     systemPrompt: {
      //       type: 'preset',
      //       preset: 'claude_code',
      //       append: runnerContextPrompt,
      //     },
      //     mcpServers: this.getMcpServers(),
      //     allowedTools: ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'Bash'],
      //   }
      // });
      //
      // for await (const message of result) {
      //   this.mainWindow.webContents.send(IPC_CHANNELS.AGENT_MESSAGE, message);
      // }

      console.log(`[agent] Query started in ${mode} mode: ${prompt}`);
    } catch (err) {
      console.error('[agent] Query error:', err);
      this.mainWindow.webContents.send(IPC_CHANNELS.AGENT_STATUS, 'error');
    } finally {
      this.abortController = null;
      this.mainWindow.webContents.send(IPC_CHANNELS.AGENT_STATUS, 'idle');
    }
  }

  abort(): void {
    this.abortController?.abort();
  }

  setMode(mode: RunnerMode): void {
    this.currentMode = mode;
  }

  /**
   * Called by the IPC handler when the renderer responds to a permission request.
   */
  resolvePermission(response: PermissionResponse): void {
    const resolver = this.pendingPermissions.get(response.requestId);
    if (resolver) {
      resolver(response);
      this.pendingPermissions.delete(response.requestId);
    }
  }

  /**
   * canUseTool callback for the Agent SDK.
   * Sends a permission request to the renderer and waits for the user's response.
   */
  private async handlePermissionRequest(
    toolName: string,
    toolInput: Record<string, unknown>
  ): Promise<{ allowed: boolean }> {
    const requestId = crypto.randomUUID();

    const request: PermissionRequest = {
      requestId,
      toolName,
      toolInput,
      description: `Agent wants to use ${toolName}`,
      timestamp: Date.now(),
    };

    this.mainWindow.webContents.send(
      IPC_CHANNELS.AGENT_PERMISSION_REQUEST,
      request
    );

    return new Promise((resolve) => {
      this.pendingPermissions.set(requestId, (response) => {
        resolve({ allowed: response.allowed });
      });
    });
  }

  private mapModeToPermissionMode(
    mode: RunnerMode
  ): 'plan' | 'default' | 'acceptEdits' {
    switch (mode) {
      case 'plan':
        return 'plan';
      case 'act':
        return 'default';
      case 'auto':
        return 'acceptEdits';
    }
  }
}
