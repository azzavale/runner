import { useEffect } from 'react';
import { useUIStore } from '../stores/ui-store';
import { useTerminalStore } from '../stores/terminal-store';

export function useKeyboardShortcuts() {
  const { toggleQuickNav, setActivePanel, toggleSidebar } = useUIStore();
  const { addTab, removeTab, activeTabId, tabs, setActiveTab } = useTerminalStore();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;

      // Cmd+K: Quick nav
      if (isMod && e.key === 'k') {
        e.preventDefault();
        toggleQuickNav();
        return;
      }

      // Cmd+1: Focus navigation
      if (isMod && e.key === '1') {
        e.preventDefault();
        setActivePanel('navigation');
        return;
      }

      // Cmd+2: Focus terminal
      if (isMod && e.key === '2') {
        e.preventDefault();
        setActivePanel('terminal');
        return;
      }

      // Cmd+B: Toggle sidebar
      if (isMod && e.key === 'b') {
        e.preventDefault();
        toggleSidebar();
        return;
      }

      // Cmd+T: New tab
      if (isMod && e.key === 't') {
        e.preventDefault();
        addTab();
        return;
      }

      // Cmd+W: Close tab
      if (isMod && e.key === 'w') {
        e.preventDefault();
        if (activeTabId) {
          removeTab(activeTabId);
        }
        return;
      }

      // Cmd+Shift+[ : Previous tab
      if (isMod && e.shiftKey && e.key === '[') {
        e.preventDefault();
        const idx = tabs.findIndex((t) => t.id === activeTabId);
        if (idx > 0) {
          setActiveTab(tabs[idx - 1].id);
        }
        return;
      }

      // Cmd+Shift+] : Next tab
      if (isMod && e.shiftKey && e.key === ']') {
        e.preventDefault();
        const idx = tabs.findIndex((t) => t.id === activeTabId);
        if (idx < tabs.length - 1) {
          setActiveTab(tabs[idx + 1].id);
        }
        return;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleQuickNav, setActivePanel, toggleSidebar, addTab, removeTab, activeTabId, tabs, setActiveTab]);
}
