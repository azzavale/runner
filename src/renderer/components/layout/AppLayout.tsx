import React from 'react';
import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels';
import { NavigationPanel } from '../navigation/NavigationPanel';
import { TerminalPanel } from '../terminal/TerminalPanel';
import { StatusBar } from './StatusBar';
import { TitleBar } from './TitleBar';
import { useUIStore } from '../../stores/ui-store';

export function AppLayout({ workspacePath }: { workspacePath: string }) {
  const { sidebarVisible } = useUIStore();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TitleBar workspacePath={workspacePath} />
      <PanelGroup direction="horizontal" style={{ flex: 1 }}>
        {sidebarVisible && (
          <>
            <Panel defaultSize={20} minSize={10} maxSize={30}>
              <NavigationPanel />
            </Panel>
            <PanelResizeHandle
              style={{
                width: 1,
                backgroundColor: 'var(--border)',
                cursor: 'col-resize',
              }}
            />
          </>
        )}
        <Panel defaultSize={sidebarVisible ? 80 : 100} minSize={50}>
          <TerminalPanel workspacePath={workspacePath} />
        </Panel>
      </PanelGroup>
      <StatusBar workspacePath={workspacePath} />
    </div>
  );
}
