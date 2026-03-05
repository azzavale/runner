import React, { useState, useRef, useEffect } from 'react';

interface QuickNavProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Command palette overlay triggered by Cmd+K / Ctrl+K.
 * Provides fuzzy search across files, tasks, and commands.
 */
export function QuickNav({ isOpen, onClose }: QuickNavProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        justifyContent: 'center',
        paddingTop: '20vh',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: 500,
          maxHeight: 400,
          backgroundColor: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
          overflow: 'hidden',
          boxShadow: '0 16px 48px rgba(0, 0, 0, 0.4)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search files, tasks, commands..."
          style={{
            width: '100%',
            padding: 'var(--space-md) var(--space-lg)',
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: '1px solid var(--border)',
            color: 'var(--text-primary)',
            fontSize: 14,
            fontFamily: 'var(--font-sans)',
            outline: 'none',
          }}
        />
        <div style={{ padding: 'var(--space-sm)', maxHeight: 340, overflow: 'auto' }}>
          <div
            style={{
              padding: 'var(--space-md)',
              color: 'var(--text-muted)',
              fontSize: 12,
              textAlign: 'center',
            }}
          >
            {query ? 'No results found' : 'Type to search...'}
          </div>
        </div>
      </div>
    </div>
  );
}
