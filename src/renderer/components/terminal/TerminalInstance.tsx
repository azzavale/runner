import React, { useRef } from 'react';
import '@xterm/xterm/css/xterm.css';
import { useTerminal } from './useTerminal';

interface TerminalInstanceProps {
  tabId: string;
  isVisible: boolean;
  workspacePath: string;
}

export function TerminalInstance({ tabId, isVisible, workspacePath }: TerminalInstanceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  useTerminal(containerRef, tabId, isVisible, workspacePath);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        padding: 'var(--space-xs)',
        overflow: 'hidden',
        display: isVisible ? 'flex' : 'none',
      }}
    />
  );
}
