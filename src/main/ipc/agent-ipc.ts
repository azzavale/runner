import { ipcMain, BrowserWindow } from 'electron';
import { IPC_CHANNELS } from './ipc-registry';
import { AgentService } from '../services/agent-service';
import type { RunnerMode, AgentQueryOptions, PermissionResponse } from '@shared/types/agent';

let agentService: AgentService | null = null;

export function registerAgentIpcHandlers(mainWindow: BrowserWindow): void {
  agentService = new AgentService(mainWindow);

  ipcMain.handle(
    IPC_CHANNELS.AGENT_QUERY,
    async (_event, prompt: string, options?: AgentQueryOptions) => {
      await agentService!.startQuery(prompt, options);
    }
  );

  ipcMain.handle(IPC_CHANNELS.AGENT_ABORT, async () => {
    agentService!.abort();
  });

  ipcMain.handle(IPC_CHANNELS.AGENT_SET_MODE, (_event, mode: RunnerMode) => {
    agentService!.setMode(mode);
  });

  ipcMain.on(
    IPC_CHANNELS.AGENT_PERMISSION_RESPONSE,
    (_event, response: PermissionResponse) => {
      agentService!.resolvePermission(response);
    }
  );
}
