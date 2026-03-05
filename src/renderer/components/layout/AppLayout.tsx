import React from 'react';
import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels';
import { NavigationPanel } from '../navigation/NavigationPanel';
import { TerminalPanel } from '../terminal/TerminalPanel';
import { ContextPanel } from '../context/ContextPanel';
import { StatusBar } from './StatusBar';

export function AppLayout() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <PanelGroup direction="horizontal" style={{ flex: 1 }}>
        <Panel defaultSize={15} minSize={10} maxSize={25}>
          <NavigationPanel />
        </Panel>
        <PanelResizeHandle
          style={{
            width: 1,
            backgroundColor: 'var(--border)',
            cursor: 'col-resize',
          }}
        />
        <Panel defaultSize={60} minSize={30}>
          <TerminalPanel />
        </Panel>
        <PanelResizeHandle
          style={{
            width: 1,
            backgroundColor: 'var(--border)',
            cursor: 'col-resize',
          }}
        />
        <Panel defaultSize={25} minSize={15} maxSize={40}>
          <ContextPanel />
        </Panel>
      </PanelGroup>
      <StatusBar />
    </div>
  );
}
