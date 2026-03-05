import { useEffect } from 'react';
import { useUIStore } from '../stores/ui-store';
import { useAgentStore } from '../stores/agent-store';
import type { RunnerMode } from '@shared/types/agent';

const MODE_CYCLE: RunnerMode[] = ['plan', 'act', 'auto'];

/**
 * Global keyboard shortcut handler.
 * Manages app-level shortcuts that work regardless of focused panel.
 */
export function useKeyboardShortcuts() {
  const { toggleQuickNav, setActivePanel } = useUIStore();
  const { currentMode, setMode } = useAgentStore();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;

      // Cmd+K: Quick nav (command palette)
      if (isMod && e.key === 'k') {
        e.preventDefault();
        toggleQuickNav();
        return;
      }

      // Cmd+1/2/3: Focus panels
      if (isMod && e.key === '1') {
        e.preventDefault();
        setActivePanel('navigation');
        return;
      }
      if (isMod && e.key === '2') {
        e.preventDefault();
        setActivePanel('terminal');
        return;
      }
      if (isMod && e.key === '3') {
        e.preventDefault();
        setActivePanel('context');
        return;
      }

      // Cmd+Shift+P: Cycle mode (Plan → Act → Auto)
      if (isMod && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        const currentIndex = MODE_CYCLE.indexOf(currentMode);
        const nextMode = MODE_CYCLE[(currentIndex + 1) % MODE_CYCLE.length];
        setMode(nextMode);
        window.runner.agent.setMode(nextMode);
        return;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleQuickNav, setActivePanel, currentMode, setMode]);
}
