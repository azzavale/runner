import React from 'react';
import { useAgentStore } from '../../stores/agent-store';

export function ActivityLog() {
  const { activityLog } = useAgentStore();

  if (activityLog.length === 0) {
    return (
      <div
        style={{
          padding: 'var(--space-lg)',
          color: 'var(--text-muted)',
          fontSize: 12,
          textAlign: 'center',
        }}
      >
        No agent activity yet. Start a query in the terminal to see AI actions
        here.
      </div>
    );
  }

  return (
    <div style={{ padding: 'var(--space-sm)' }}>
      {activityLog.map((entry) => (
        <div
          key={entry.id}
          style={{
            padding: 'var(--space-xs) var(--space-sm)',
            borderBottom: '1px solid var(--border)',
            fontSize: 11,
            fontFamily: 'var(--font-mono)',
          }}
        >
          <div
            style={{
              color: 'var(--text-muted)',
              marginBottom: 2,
            }}
          >
            {new Date(entry.timestamp).toLocaleTimeString()} [{entry.type}]
          </div>
          <div style={{ color: 'var(--text-secondary)' }}>{entry.content}</div>
        </div>
      ))}
    </div>
  );
}
