import { create } from 'zustand';

export interface TerminalTab {
  id: string;
  name: string;
  ptyId: number | null;
}

let nextTabNumber = 1;

function createTab(): TerminalTab {
  return {
    id: crypto.randomUUID(),
    name: `Terminal ${nextTabNumber++}`,
    ptyId: null,
  };
}

interface TerminalState {
  tabs: TerminalTab[];
  activeTabId: string | null;
}

interface TerminalActions {
  addTab: () => void;
  removeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  setPtyId: (tabId: string, ptyId: number) => void;
}

const initialTab = createTab();

export const useTerminalStore = create<TerminalState & TerminalActions>((set, get) => ({
  tabs: [initialTab],
  activeTabId: initialTab.id,

  addTab: () => {
    const tab = createTab();
    set((state) => ({
      tabs: [...state.tabs, tab],
      activeTabId: tab.id,
    }));
  },

  removeTab: (id) => {
    const { tabs, activeTabId } = get();
    if (tabs.length === 1) {
      // Closing last tab creates a new one
      const tab = createTab();
      set({ tabs: [tab], activeTabId: tab.id });
      return;
    }
    const idx = tabs.findIndex((t) => t.id === id);
    const newTabs = tabs.filter((t) => t.id !== id);
    const newActive =
      activeTabId === id
        ? newTabs[Math.min(idx, newTabs.length - 1)].id
        : activeTabId;
    set({ tabs: newTabs, activeTabId: newActive });
  },

  setActiveTab: (id) => set({ activeTabId: id }),

  setPtyId: (tabId, ptyId) =>
    set((state) => ({
      tabs: state.tabs.map((t) =>
        t.id === tabId ? { ...t, ptyId } : t
      ),
    })),
}));
