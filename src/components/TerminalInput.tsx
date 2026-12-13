import { useCallback, useEffect, useRef } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';

interface TerminalInputProps {
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (command: string) => void;
  onHistoryNavigate: (direction: 'up' | 'down') => void;
  autoFocus: boolean;
}

export function TerminalInput({
  value,
  onChange,
  onSubmit,
  onHistoryNavigate,
  autoFocus,
}: TerminalInputProps) {
  const inputRef: { current: HTMLInputElement | null } = useRef(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      switch (event.key) {
        case 'Enter':
          event.preventDefault();
          onSubmit(value.trim());
          break;
        case 'ArrowUp':
          event.preventDefault();
          onHistoryNavigate('up');
          break;
        case 'ArrowDown':
          event.preventDefault();
          onHistoryNavigate('down');
          break;
        default:
          break;
      }
    },
    [value, onSubmit, onHistoryNavigate],
  );

  return (
    <div className="terminal-input-wrapper">
      <span className="terminal-prompt-inline">$</span>
      <input
        ref={inputRef}
        className="terminal-input"
        type="text"
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        spellCheck={false}
        aria-label="Command input"
      />
      <span className="terminal-cursor">█</span>
    </div>
  );
}