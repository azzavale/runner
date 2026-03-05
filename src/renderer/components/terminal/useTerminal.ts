import { useEffect, useRef, RefObject } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebglAddon } from '@xterm/addon-webgl';
import { useTerminalStore } from '../../stores/terminal-store';

export function useTerminal(
  containerRef: RefObject<HTMLDivElement | null>,
  tabId: string,
  isVisible: boolean,
  workspacePath: string
) {
  const fitAddonRef = useRef<FitAddon | null>(null);

  // Refit when visibility changes
  useEffect(() => {
    if (isVisible && fitAddonRef.current) {
      requestAnimationFrame(() => {
        fitAddonRef.current?.fit();
      });
    }
  }, [isVisible]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cleanupFn: (() => void) | undefined;

    const initObserver = new ResizeObserver((entries, observer) => {
      const { width, height } = entries[0].contentRect;
      if (width === 0 || height === 0) return;
      observer.disconnect();
      requestAnimationFrame(() => {
        cleanupFn = initTerminal(container, tabId, fitAddonRef, workspacePath);
      });
    });
    initObserver.observe(container);

    return () => {
      initObserver.disconnect();
      cleanupFn?.();
    };
  }, [containerRef, tabId, workspacePath]);
}

function initTerminal(
  container: HTMLDivElement,
  tabId: string,
  fitAddonRef: React.MutableRefObject<FitAddon | null>,
  workspacePath: string
): () => void {
  const terminal = new Terminal({
    fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Menlo, monospace",
    fontSize: 13,
    lineHeight: 1.4,
    cursorBlink: true,
    cursorStyle: 'bar',
    theme: {
      background: '#0a0a0a',
      foreground: '#e0e0e0',
      cursor: '#e0e0e0',
      selectionBackground: '#4f46e580',
      black: '#0a0a0a',
      red: '#ef4444',
      green: '#22c55e',
      yellow: '#f59e0b',
      blue: '#6366f1',
      magenta: '#a855f7',
      cyan: '#06b6d4',
      white: '#e0e0e0',
      brightBlack: '#555555',
      brightRed: '#f87171',
      brightGreen: '#4ade80',
      brightYellow: '#fbbf24',
      brightBlue: '#818cf8',
      brightMagenta: '#c084fc',
      brightCyan: '#22d3ee',
      brightWhite: '#ffffff',
    },
  });

  const fitAddon = new FitAddon();
  fitAddonRef.current = fitAddon;
  terminal.loadAddon(fitAddon);

  terminal.open(container);

  try {
    const webglAddon = new WebglAddon();
    webglAddon.onContextLoss(() => {
      webglAddon.dispose();
    });
    terminal.loadAddon(webglAddon);
  } catch {
    // WebGL not available, canvas renderer is used as fallback
  }

  fitAddon.fit();

  let ptyId: number | null = null;
  let unsubData: (() => void) | undefined;
  let unsubExit: (() => void) | undefined;

  window.runner.pty
    .create({
      cols: terminal.cols,
      rows: terminal.rows,
      cwd: workspacePath,
    })
    .then(({ id }) => {
      ptyId = id;
      useTerminalStore.getState().setPtyId(tabId, id);

      unsubData = window.runner.pty.onData((receivedId, data) => {
        if (receivedId === id) {
          terminal.write(data);
        }
      });

      unsubExit = window.runner.pty.onExit((receivedId, exitCode) => {
        if (receivedId === id) {
          terminal.write(`\r\n[Process exited with code ${exitCode}]\r\n`);
        }
      });

      terminal.onData((data) => {
        window.runner.pty.write(id, data);
      });

      // Auto-launch Claude Code
      window.runner.pty.write(id, 'claude\n');
    });

  const resizeObserver = new ResizeObserver(() => {
    requestAnimationFrame(() => {
      fitAddon.fit();
      if (ptyId !== null) {
        window.runner.pty.resize(ptyId, terminal.cols, terminal.rows);
      }
    });
  });
  resizeObserver.observe(container);

  return () => {
    resizeObserver.disconnect();
    fitAddonRef.current = null;
    unsubData?.();
    unsubExit?.();
    if (ptyId !== null) {
      window.runner.pty.destroy(ptyId);
    }
    terminal.dispose();
  };
}
