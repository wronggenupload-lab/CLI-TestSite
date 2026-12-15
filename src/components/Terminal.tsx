import { useCallback, useEffect, useState } from 'react';
import type { TerminalOutput, OutputType, BrowserState } from '../types/terminal';
import { parseCommand } from '../commands/commandParser';
import { executeCommand, registerAllCommands } from '../commands/commands';

const PROMPT = 'web-guest:>';

function createOutput(type: OutputType, text: string): TerminalOutput {
  return {
    id: crypto.randomUUID(),
    type,
    text,
    timestamp: Date.now(),
  };
}

export function Terminal() {
  const [outputs, setOutputs] = useState<TerminalOutput[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [cursorPosition, setCursorPosition] = useState(0);
  const [browserState] = useState<BrowserState>({
    currentUrl: null,
    navigationHistory: [],
  });

  // Register all commands on mount
  useEffect(() => {
    registerAllCommands();
  }, []);

  const submitCommand = useCallback(
    (rawInput: string) => {
      if (!rawInput) {
        return;
      }

      setInputValue('');
      setCursorPosition(0);

      const parsed = parseCommand(rawInput);

      if (!parsed.command) {
        return;
      }

      if (parsed.command === 'clear') {
        setOutputs([]);
        return;
      }

      if (parsed.command === 'say') {
        if (!parsed.quoted || parsed.unclosedQuote) {
          setOutputs((prev) => [
            ...prev,
            createOutput('output', 'Usage: say "message"'),
          ]);
          return;
        }
      }

      setOutputs((prev) => [...prev, createOutput('command', rawInput)]);

      executeCommand(parsed.command, parsed.args).then((result) => {
        let displayResult = result;
        if (parsed.command === 'history') {
          const { navigationHistory } = browserState;
          if (navigationHistory.length === 0) {
            displayResult = 'No navigation history yet.';
          } else {
            displayResult = [
              'Navigation history:',
              ...navigationHistory.map((url, i) => `  ${i + 1}. ${url}`),
            ].join('\n');
          }
        }

        if (result === '__CLEAR__') {
          return;
        }

        setOutputs((prev) => [...prev, createOutput('output', displayResult)]);
      }).catch((error) => {
        setOutputs((prev) => [
          ...prev,
          createOutput(
            'error',
            error instanceof Error ? error.message : 'An unknown error occurred.',
          ),
        ]);
      });
    },
    [browserState],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Never interfere with Alt / Ctrl / Meta combinations
      if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }

      // Only process while the window is focused
      if (!document.hasFocus()) {
        return;
      }

      switch (event.key) {
        case 'Enter':
          event.preventDefault();
          submitCommand(inputValue);
          break;

        case 'Backspace':
          event.preventDefault();
          if (cursorPosition > 0) {
            setInputValue(
              inputValue.slice(0, cursorPosition - 1) +
                inputValue.slice(cursorPosition),
            );
            setCursorPosition(cursorPosition - 1);
          }
          break;

        case 'Delete':
          event.preventDefault();
          if (cursorPosition < inputValue.length) {
            setInputValue(
              inputValue.slice(0, cursorPosition) +
                inputValue.slice(cursorPosition + 1),
            );
          }
          break;

        case 'ArrowLeft':
          event.preventDefault();
          setCursorPosition((prev) => Math.max(0, prev - 1));
          break;

        case 'ArrowRight':
          event.preventDefault();
          setCursorPosition((prev) => Math.min(inputValue.length, prev + 1));
          break;

        case 'Home':
          event.preventDefault();
          setCursorPosition(0);
          break;

        case 'End':
          event.preventDefault();
          setCursorPosition(inputValue.length);
          break;

        case 'Escape':
          event.preventDefault();
          setInputValue('');
          setCursorPosition(0);
          break;

        default:
          if (event.key.length === 1) {
            event.preventDefault();
            setInputValue(
              inputValue.slice(0, cursorPosition) +
                event.key +
                inputValue.slice(cursorPosition),
            );
            setCursorPosition(cursorPosition + 1);
          }
          break;
      }
    },
    [inputValue, cursorPosition, submitCommand],
  );

  // Centralized keyboard listener — cleaned up on unmount
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return (
    <div className="terminal">
      <div className="terminal-header">
        <span className="terminal-title">CLI-Web v0.1</span>
      </div>
      <div className="terminal-body">
        <div className="terminal-output">
          {outputs.map((entry) => (
            <div
              key={entry.id}
              className={`terminal-entry ${entry.type}`}
            >
              {entry.type === 'command' && (
                <span className="terminal-prompt">{PROMPT}</span>
              )}
              {entry.text}
            </div>
          ))}
        </div>
      </div>
      <div className="terminal-input-line">
        <span className="terminal-prompt-inline">{PROMPT}</span>
        <span className="terminal-typed-before">
          {inputValue.slice(0, cursorPosition)}
        </span>
        <span className="terminal-cursor">█</span>
        <span className="terminal-typed-after">
          {inputValue.slice(cursorPosition)}
        </span>
      </div>
    </div>
  );
}
