import { create } from 'zustand';

type ActivePanel = 'navigation' | 'terminal';

interface UIState {
  activePanel: ActivePanel;
  isQuickNavOpen: boolean;
  sidebarVisible: boolean;
  panelSizes: [number, number];
}

interface UIActions {
  setActivePanel: (panel: ActivePanel) => void;
  toggleQuickNav: () => void;
  setQuickNavOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setPanelSizes: (sizes: [number, number]) => void;
}

export const useUIStore = create<UIState & UIActions>((set) => ({
  activePanel: 'terminal',
  isQuickNavOpen: false,
  sidebarVisible: true,
  panelSizes: [20, 80],

  setActivePanel: (panel) => set({ activePanel: panel }),
  toggleQuickNav: () =>
    set((state) => ({ isQuickNavOpen: !state.isQuickNavOpen })),
  setQuickNavOpen: (open) => set({ isQuickNavOpen: open }),
  toggleSidebar: () =>
    set((state) => ({ sidebarVisible: !state.sidebarVisible })),
  setPanelSizes: (sizes) => set({ panelSizes: sizes }),
}));
