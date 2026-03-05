import { create } from 'zustand';
import type { AgentState, AgentStatus, RunnerMode, ActivityLogEntry } from '@shared/types/agent';

interface AgentStoreActions {
  setStatus: (status: AgentStatus) => void;
  setMode: (mode: RunnerMode) => void;
  addActivityEntry: (entry: ActivityLogEntry) => void;
  updateTokenUsage: (input: number, output: number) => void;
  reset: () => void;
}

const initialState: AgentState = {
  status: 'idle',
  currentMode: 'plan',
  activeQueryId: null,
  tokenUsage: { input: 0, output: 0 },
  activityLog: [],
};

export const useAgentStore = create<AgentState & AgentStoreActions>((set) => ({
  ...initialState,

  setStatus: (status) => set({ status }),

  setMode: (mode) => set({ currentMode: mode }),

  addActivityEntry: (entry) =>
    set((state) => ({
      activityLog: [...state.activityLog, entry],
    })),

  updateTokenUsage: (input, output) =>
    set({ tokenUsage: { input, output } }),

  reset: () => set(initialState),
}));
