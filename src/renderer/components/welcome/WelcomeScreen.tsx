import React, { useState } from 'react';

interface WelcomeScreenProps {
  onWorkspaceSelected: (path: string) => void;
}

export function WelcomeScreen({ onWorkspaceSelected }: WelcomeScreenProps) {
  const [selecting, setSelecting] = useState(false);

  const handleSelect = async () => {
    setSelecting(true);
    const path = await window.runner.workspace.selectFolder();
    if (path) {
      onWorkspaceSelected(path);
    } else {
      setSelecting(false);
    }
  };

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg-primary)',
        gap: 24,
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <h1
          style={{
            fontSize: 32,
            fontWeight: 700,
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-sans)',
            marginBottom: 8,
          }}
        >
          Runner
        </h1>
        <p
          style={{
            fontSize: 14,
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-sans)',
          }}
        >
          Choose a folder to use as your workspace
        </p>
      </div>
      <button
        onClick={handleSelect}
        disabled={selecting}
        style={{
          padding: '10px 24px',
          fontSize: 14,
          fontFamily: 'var(--font-sans)',
          fontWeight: 500,
          color: '#ffffff',
          backgroundColor: 'var(--accent)',
          border: 'none',
          borderRadius: 'var(--radius-md)',
          cursor: selecting ? 'wait' : 'pointer',
          opacity: selecting ? 0.7 : 1,
          transition: 'opacity 150ms',
        }}
      >
        {selecting ? 'Opening...' : 'Choose Folder'}
      </button>
    </div>
  );
}
