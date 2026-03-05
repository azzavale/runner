import React, { useEffect, useState } from 'react';
import type { WorkspaceFile } from '@shared/types/workspace';

export function FileTree() {
  const [files, setFiles] = useState<WorkspaceFile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.runner.workspace
      .listFiles('.')
      .then(setFiles)
      .catch(() => setFiles([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ color: 'var(--text-muted)', padding: 'var(--space-sm)' }}>
        Loading...
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div style={{ color: 'var(--text-muted)', padding: 'var(--space-sm)' }}>
        No workspace found. Open a workspace to get started.
      </div>
    );
  }

  return (
    <div>
      {files.map((file) => (
        <div
          key={file.path}
          style={{
            padding: '2px var(--space-sm)',
            cursor: 'pointer',
            borderRadius: 'var(--radius-sm)',
            fontSize: 12,
            color:
              file.type === 'directory'
                ? 'var(--text-primary)'
                : 'var(--text-secondary)',
            fontWeight: file.type === 'directory' ? 500 : 400,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          {file.type === 'directory' ? '> ' : '  '}
          {file.name}
        </div>
      ))}
    </div>
  );
}
