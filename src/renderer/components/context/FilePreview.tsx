import React from 'react';

export function FilePreview() {
  // TODO: Implement markdown rendering for selected file
  return (
    <div
      style={{
        padding: 'var(--space-lg)',
        color: 'var(--text-muted)',
        fontSize: 12,
        textAlign: 'center',
      }}
    >
      Select a file in the navigation panel to preview it here.
    </div>
  );
}
