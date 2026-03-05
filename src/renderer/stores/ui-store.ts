import { create } from 'zustand';

type ActivePanel = 'navigation' | 'terminal' | 'context';

interface UIState {
  activePanel: ActivePanel;
  isQuickNavOpen: boolean;
  panelSizes: [number, number, number];
}

interface UIActions {
  setActivePanel: (panel: ActivePanel) => void;
  toggleQuickNav: () => void;
  setQuickNavOpen: (open: boolean) => void;
  setPanelSizes: (sizes: [number, number, number]) => void;
}

export const useUIStore = create<UIState & UIActions>((set) => ({
  activePanel: 'terminal',
  isQuickNavOpen: false,
  panelSizes: [15, 60, 25],

  setActivePanel: (panel) => set({ activePanel: panel }),
  toggleQuickNav: () =>
    set((state) => ({ isQuickNavOpen: !state.isQuickNavOpen })),
  setQuickNavOpen: (open) => set({ isQuickNavOpen: open }),
  setPanelSizes: (sizes) => set({ panelSizes: sizes }),
}));
