import React from 'react';
import { useAgentStore } from '../../stores/agent-store';

export function StatusBar() {
  const { status, currentMode, tokenUsage } = useAgentStore();

  return (
    <div
      style={{
        height: 28,
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--space-md)',
        fontSize: 11,
        color: 'var(--text-secondary)',
        fontFamily: 'var(--font-mono)',
      }}
    >
      <div style={{ display: 'flex', gap: 'var(--space-lg)' }}>
        <span>
          Mode:{' '}
          <span style={{ color: 'var(--accent)', textTransform: 'uppercase' }}>
            {currentMode}
          </span>
        </span>
        <span>Status: {status}</span>
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-lg)' }}>
        <span>
          Tokens: {tokenUsage.input.toLocaleString()}↑{' '}
          {tokenUsage.output.toLocaleString()}↓
        </span>
      </div>
    </div>
  );
}
