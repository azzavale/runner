import React from 'react';

export function StatusBar({ workspacePath }: { workspacePath: string }) {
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
      <span>Runner</span>
      <span>{workspacePath}</span>
    </div>
  );
}
