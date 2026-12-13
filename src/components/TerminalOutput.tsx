import type { TerminalOutput } from '../types/terminal';

interface TerminalOutputProps {
  outputs: TerminalOutput[];
}

const typeClassMap: Record<TerminalOutput['type'], string> = {
  command: 'terminal-output-command',
  output: 'terminal-output-output',
  error: 'terminal-output-error',
  info: 'terminal-output-info',
};

export function TerminalOutput({ outputs }: TerminalOutputProps) {
  return (
    <div className="terminal-output" ref={undefined}>
      {outputs.map((entry) => (
        <div
          key={entry.id}
          className={`terminal-entry ${typeClassMap[entry.type]}`}
        >
          {entry.type === 'command' && (
            <span className="terminal-prompt">$</span>
          )}
          {entry.text}
        </div>
      ))}
      <div className="terminal-scroll-spacer" />
    </div>
  );
}