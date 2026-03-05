import React from 'react';
import { TerminalInstance } from './TerminalInstance';

export function TerminalPanel() {
  return (
    <div
      style={{
        height: '100%',
        backgroundColor: 'var(--bg-primary)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <TerminalInstance />
    </div>
  );
}
