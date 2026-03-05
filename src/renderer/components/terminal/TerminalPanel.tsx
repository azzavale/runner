import React from 'react';
import { useTerminalStore } from '../../stores/terminal-store';
import { TerminalInstance } from './TerminalInstance';

export function TerminalPanel({ workspacePath }: { workspacePath: string }) {
  const { tabs, activeTabId, addTab, removeTab, setActiveTab } = useTerminalStore();

  return (
    <div
      style={{
        height: '100%',
        backgroundColor: 'var(--bg-primary)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Tab bar */}
      <div
        style={{
          height: 32,
          minHeight: 32,
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border)',
          WebkitAppRegion: 'drag',
          paddingLeft: 80, // macOS traffic lights offset
          overflow: 'hidden',
        } as React.CSSProperties}
      >
        {tabs.map((tab) => (
          <div
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              WebkitAppRegion: 'no-drag',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '0 12px',
              height: '100%',
              fontSize: 11,
              cursor: 'pointer',
              color:
                tab.id === activeTabId
                  ? 'var(--text-primary)'
                  : 'var(--text-secondary)',
              backgroundColor:
                tab.id === activeTabId
                  ? 'var(--bg-primary)'
                  : 'transparent',
              borderRight: '1px solid var(--border)',
              fontFamily: 'var(--font-mono)',
            } as React.CSSProperties}
          >
            <span>{tab.name}</span>
            <span
              onClick={(e) => {
                e.stopPropagation();
                removeTab(tab.id);
              }}
              style={{
                opacity: 0.5,
                fontSize: 14,
                lineHeight: 1,
                borderRadius: 2,
                padding: '0 2px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '1';
                e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '0.5';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              ×
            </span>
          </div>
        ))}
        <div
          onClick={addTab}
          style={{
            WebkitAppRegion: 'no-drag',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: '100%',
            cursor: 'pointer',
            color: 'var(--text-secondary)',
            fontSize: 16,
          } as React.CSSProperties}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--text-primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
        >
          +
        </div>
      </div>

      {/* Terminal instances — all rendered, only active visible */}
      <div style={{ flex: 1, position: 'relative' }}>
        {tabs.map((tab) => (
          <TerminalInstance
            key={tab.id}
            tabId={tab.id}
            isVisible={tab.id === activeTabId}
            workspacePath={workspacePath}
          />
        ))}
      </div>
    </div>
  );
}
