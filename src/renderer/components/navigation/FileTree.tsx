import React, { useEffect, useState, useCallback } from 'react';
import type { WorkspaceFile } from '@shared/types/workspace';

export function FileTree() {
  const [files, setFiles] = useState<WorkspaceFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [children, setChildren] = useState<Record<string, WorkspaceFile[]>>({});

  useEffect(() => {
    window.runner.workspace
      .listFiles('.')
      .then(setFiles)
      .catch(() => setFiles([]))
      .finally(() => setLoading(false));
  }, []);

  const toggleDir = useCallback(
    (dirPath: string) => {
      setExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(dirPath)) {
          next.delete(dirPath);
        } else {
          next.add(dirPath);
          if (!children[dirPath]) {
            window.runner.workspace
              .listFiles(dirPath)
              .then((items) =>
                setChildren((prev) => ({ ...prev, [dirPath]: items }))
              )
              .catch(() =>
                setChildren((prev) => ({ ...prev, [dirPath]: [] }))
              );
          }
        }
        return next;
      });
    },
    [children]
  );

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

  return <FileList files={files} depth={0} expanded={expanded} children={children} toggleDir={toggleDir} />;
}

function FileList({
  files,
  depth,
  expanded,
  children,
  toggleDir,
}: {
  files: WorkspaceFile[];
  depth: number;
  expanded: Set<string>;
  children: Record<string, WorkspaceFile[]>;
  toggleDir: (path: string) => void;
}) {
  return (
    <div>
      {files.map((file) => {
        const isDir = file.type === 'directory';
        const isOpen = expanded.has(file.path);
        return (
          <div key={file.path}>
            <div
              onClick={() => isDir && toggleDir(file.path)}
              style={{
                padding: '2px var(--space-sm)',
                paddingLeft: `${8 + depth * 12}px`,
                cursor: isDir ? 'pointer' : 'default',
                borderRadius: 'var(--radius-sm)',
                fontSize: 12,
                color: isDir ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: isDir ? 500 : 400,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              {isDir && (
                <span style={{ fontSize: 10, width: 10, textAlign: 'center' }}>
                  {isOpen ? '▾' : '▸'}
                </span>
              )}
              {!isDir && <span style={{ width: 10 }} />}
              {file.name}
            </div>
            {isDir && isOpen && children[file.path] && (
              <FileList
                files={children[file.path]}
                depth={depth + 1}
                expanded={expanded}
                children={children}
                toggleDir={toggleDir}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
