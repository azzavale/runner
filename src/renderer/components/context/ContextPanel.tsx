import React, { useState } from 'react';
import { ActivityLog } from './ActivityLog';
import { FilePreview } from './FilePreview';
import { TaskMetadata } from './TaskMetadata';

type Tab = 'activity' | 'preview' | 'task';

export function ContextPanel() {
  const [activeTab, setActiveTab] = useState<Tab>('activity');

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
      {/* Tab bar */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid var(--border)',
        }}
      >
        {(['activity', 'preview', 'task'] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              flex: 1,
              padding: 'var(--space-sm) var(--space-md)',
              backgroundColor: 'transparent',
              border: 'none',
              borderBottom:
                activeTab === tab
                  ? '2px solid var(--accent)'
                  : '2px solid transparent',
              color:
                activeTab === tab
                  ? 'var(--text-primary)'
                  : 'var(--text-secondary)',
              fontSize: 11,
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              cursor: 'pointer',
            }}
          >
            {tab === 'activity'
              ? 'AI Log'
              : tab === 'preview'
                ? 'Preview'
                : 'Task'}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {activeTab === 'activity' && <ActivityLog />}
        {activeTab === 'preview' && <FilePreview />}
        {activeTab === 'task' && <TaskMetadata />}
      </div>
    </div>
  );
}
