import { useEffect, useRef, RefObject } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebglAddon } from '@xterm/addon-webgl';

/**
 * React hook that manages the xterm.js terminal lifecycle.
 * Creates a terminal, connects it to a PTY via the preload API,
 * and handles resize/cleanup.
 */
export function useTerminal(containerRef: RefObject<HTMLDivElement | null>) {
  const terminalRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const ptyIdRef = useRef<number | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Create terminal instance
    const terminal = new Terminal({
      fontFamily: 'var(--font-mono)',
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

    terminalRef.current = terminal;

    // Load FitAddon for auto-sizing
    const fitAddon = new FitAddon();
    fitAddonRef.current = fitAddon;
    terminal.loadAddon(fitAddon);

    // Open terminal in container
    terminal.open(container);

    // Try to load WebGL addon for GPU-accelerated rendering
    try {
      const webglAddon = new WebglAddon();
      webglAddon.onContextLoss(() => {
        webglAddon.dispose();
        // Falls back to canvas renderer automatically
      });
      terminal.loadAddon(webglAddon);
    } catch {
      // WebGL not available, canvas renderer is used as fallback
    }

    // Initial fit
    fitAddon.fit();

    // Create PTY instance via preload API
    let unsubData: (() => void) | undefined;
    let unsubExit: (() => void) | undefined;

    window.runner.pty
      .create({
        cols: terminal.cols,
        rows: terminal.rows,
      })
      .then(({ id }) => {
        ptyIdRef.current = id;

        // PTY output → terminal display
        unsubData = window.runner.pty.onData((ptyId, data) => {
          if (ptyId === id) {
            terminal.write(data);
          }
        });

        // PTY exit → show message
        unsubExit = window.runner.pty.onExit((ptyId, exitCode) => {
          if (ptyId === id) {
            terminal.write(`\r\n[Process exited with code ${exitCode}]\r\n`);
          }
        });

        // User input → PTY
        terminal.onData((data) => {
          window.runner.pty.write(id, data);
        });
      });

    // Handle container resize
    const resizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(() => {
        fitAddon.fit();
        if (ptyIdRef.current !== null) {
          window.runner.pty.resize(
            ptyIdRef.current,
            terminal.cols,
            terminal.rows
          );
        }
      });
    });
    resizeObserver.observe(container);

    // Cleanup
    return () => {
      resizeObserver.disconnect();
      unsubData?.();
      unsubExit?.();
      if (ptyIdRef.current !== null) {
        window.runner.pty.destroy(ptyIdRef.current);
      }
      terminal.dispose();
    };
  }, [containerRef]);
}
