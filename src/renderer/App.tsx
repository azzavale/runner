import React, { useEffect, useState } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { QuickNav } from './components/navigation/QuickNav';
import { WelcomeScreen } from './components/welcome/WelcomeScreen';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useUIStore } from './stores/ui-store';

type AppState =
  | { status: 'loading' }
  | { status: 'no-workspace' }
  | { status: 'ready'; workspacePath: string };

export function App() {
  const [state, setState] = useState<AppState>({ status: 'loading' });

  useEffect(() => {
    window.runner.workspace.getPath().then((path) => {
      if (path) {
        setState({ status: 'ready', workspacePath: path });
      } else {
        setState({ status: 'no-workspace' });
      }
    });
  }, []);

  if (state.status === 'loading') {
    return null;
  }

  if (state.status === 'no-workspace') {
    return (
      <WelcomeScreen
        onWorkspaceSelected={(path) =>
          setState({ status: 'ready', workspacePath: path })
        }
      />
    );
  }

  return <ReadyApp workspacePath={state.workspacePath} />;
}

function ReadyApp({ workspacePath }: { workspacePath: string }) {
  useKeyboardShortcuts();
  const { isQuickNavOpen, setQuickNavOpen } = useUIStore();

  return (
    <>
      <AppLayout workspacePath={workspacePath} />
      <QuickNav isOpen={isQuickNavOpen} onClose={() => setQuickNavOpen(false)} />
    </>
  );
}
