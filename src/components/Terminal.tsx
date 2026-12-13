import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  TerminalOutput,
  OutputType,
  BrowserState,
} from '../types/terminal';
import { parseCommand } from '../commands/commandParser';
import {
  executeCommand,
  registerAllCommands,
} from '../commands/commands';
import { TerminalOutput as OutputPane } from './TerminalOutput';
import { TerminalInput } from './TerminalInput';

const PROMPT = '$';
const MAX_OUTPUT_LINES = 500;

function createOutput(
  type: OutputType,
  text: string,
): TerminalOutput {
  return {
    id: crypto.randomUUID(),
    type,
    text,
    timestamp: Date.now(),
  };
}

export function Terminal() {
  const [outputs, setOutputs] = useState<TerminalOutput[]>([
    createOutput('info', 'CLI-TestSite Terminal v0.1.0'),
    createOutput('info', 'Type "help" for available commands.'),
  ]);
  const [inputValue, setInputValue] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const historyIndexRef = useRef<number | null>(null);
  const [browserState] = useState<BrowserState>({
    currentUrl: null,
    navigationHistory: [],
  });
  const outputsEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Register all commands on mount
  useEffect(() => {
    registerAllCommands();
  }, []);

  // Auto-scroll to bottom when outputs change
  useEffect(() => {
    outputsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [outputs]);

  // Restore input focus after state updates
  useEffect(() => {
    inputRef.current?.focus();
  });

  const addOutput = useCallback(
    (type: OutputType, text: string) => {
      setOutputs((prev) => {
        const next = [...prev, createOutput(type, text)];
        if (next.length > MAX_OUTPUT_LINES) {
          return next.slice(next.length - MAX_OUTPUT_LINES);
        }
        return next;
      });
    },
    [],
  );

  const addCommandOutput = useCallback(
    (command: string, result: string) => {
      // Display the command with prompt
      setOutputs((prev) => {
        const next = [...prev, createOutput('command', `${PROMPT} ${command}`)];
        if (next.length > MAX_OUTPUT_LINES) {
          return next.slice(next.length - MAX_OUTPUT_LINES);
        }
        return next;
      });
      // Display the result if non-empty
      if (result.trim().length > 0) {
        addOutput('output', result);
      }
    },
    [addOutput],
  );

  const handleCommandSubmit = useCallback(
    async (rawInput: string) => {
      if (!rawInput) {
        return;
      }

      setInputValue('');
      historyIndexRef.current = null;

      const parsed = parseCommand(rawInput);

      if (!parsed.command) {
        return;
      }

      // Add to command history (avoid duplicates)
      setCommandHistory((prev) => {
        if (prev.includes(rawInput)) {
          return prev;
        }
        return [...prev, rawInput];
      });

      // Handle clear specially (client-side only)
      if (parsed.command === 'clear') {
        setOutputs([
          createOutput('info', 'Terminal cleared. Type "help" for commands.'),
        ]);
        return;
      }

      // Display the command
      addCommandOutput(rawInput, '');

      try {
        const result = await executeCommand(parsed.command, parsed.args);

        // Special handling for history command - inject navigation history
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
          // Handled above, but just in case
          return;
        }

        addOutput('output', displayResult);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'An unknown error occurred.';
        addOutput('error', message);
      }
    },
    [browserState, addCommandOutput, addOutput],
  );

  const handleHistoryNavigate = useCallback(
    (direction: 'up' | 'down') => {
      if (commandHistory.length === 0) {
        return;
      }

      const prev = historyIndexRef.current;
        let newIndex: number | null;

        if (prev === null) {
          newIndex = direction === 'up' ? commandHistory.length - 1 : null;
        } else if (direction === 'up') {
          newIndex = Math.max(0, prev - 1);
        } else {
          if (prev + 1 >= commandHistory.length) {
            newIndex = null;
          } else {
            newIndex = prev + 1;
          }
        }

        if (newIndex !== null && newIndex !== prev) {
          setInputValue(commandHistory[newIndex] ?? '');
        }

        historyIndexRef.current = newIndex;
    },
    [commandHistory],
  );

  return (
    <div className="terminal">
      <div className="terminal-header">
        <span className="terminal-title">CLI-TestSite</span>
        <span className="terminal-version">v0.1.0</span>
      </div>
      <div className="terminal-body">
        <OutputPane outputs={outputs} />
        <div ref={outputsEndRef} />
      </div>
      <TerminalInput
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onSubmit={handleCommandSubmit}
        onHistoryNavigate={handleHistoryNavigate}
        autoFocus
      />
    </div>
  );
}