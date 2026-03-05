import React, { useRef, useEffect } from 'react';
import { useTerminal } from './useTerminal';

export function TerminalInstance() {
  const containerRef = useRef<HTMLDivElement>(null);
  useTerminal(containerRef);

  return (
    <div
      ref={containerRef}
      style={{
        flex: 1,
        padding: 'var(--space-xs)',
        overflow: 'hidden',
      }}
    />
  );
}
