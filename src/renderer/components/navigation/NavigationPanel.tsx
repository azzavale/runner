import React from 'react';
import { FileTree } from './FileTree';

export function NavigationPanel() {
  return (
    <div
      style={{
        height: '100%',
        backgroundColor: 'var(--bg-secondary)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: 'var(--space-md)',
          borderBottom: '1px solid var(--border)',
          fontSize: 11,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: 'var(--text-secondary)',
        }}
      >
        Workspace
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: 'var(--space-sm)' }}>
        <FileTree />
      </div>
      <div
        style={{
          padding: 'var(--space-sm) var(--space-md)',
          borderTop: '1px solid var(--border)',
          fontSize: 11,
          color: 'var(--text-muted)',
        }}
      >
        Cmd+K to search
      </div>
    </div>
  );
}
