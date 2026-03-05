import React from 'react';

interface TitleBarProps {
  workspacePath: string;
}

export function TitleBar({ workspacePath }: TitleBarProps) {
  const workspaceName = workspacePath
    ? workspacePath.split('/').filter(Boolean).pop() ?? workspacePath
    : '';

  return (
    <div
      style={{
        height: 32,
        minHeight: 32,
        backgroundColor: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        paddingLeft: 80, // macOS traffic-light offset
        paddingRight: 'var(--space-md)',
        WebkitAppRegion: 'drag',
        userSelect: 'none',
        gap: 'var(--space-sm)',
      } as React.CSSProperties}
    >
      <span
        style={{
          fontSize: 12,
          fontFamily: 'var(--font-sans)',
          color: 'var(--text-secondary)',
          fontWeight: 500,
          letterSpacing: '0.01em',
        }}
      >
        Runner
      </span>
      {workspaceName && (
        <>
          <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>—</span>
          <span
            style={{
              fontSize: 11,
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-muted)',
            }}
          >
            {workspaceName}
          </span>
        </>
      )}
    </div>
  );
}
