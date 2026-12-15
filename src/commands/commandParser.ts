import type { ParsedCommand } from '../types/terminal';

/**
 * Parses a raw input string into a command name and arguments.
 * Handles double-quoted strings to preserve spaces within arguments.
 *
 * Examples:
 *   'open https://example.com'  => { command: 'open', args: ['https://example.com'] }
 *   'search "hello world"'      => { command: 'search', args: ['hello world'] }
 *   'help'                      => { command: 'help', args: [] }
 */
export function parseCommand(input: string): ParsedCommand {
  const trimmed = input.trim();
  if (!trimmed) {
    return { command: '', args: [], quoted: false, unclosedQuote: false };
  }

  const args: string[] = [];
  let current = '';
  let inQuotes = false;
  let hasQuotes = false;
  let i = 0;

  while (i < trimmed.length) {
    const char = trimmed[i];

    if (char === '"') {
      hasQuotes = true;
      if (inQuotes) {
        inQuotes = false;
      } else {
        inQuotes = true;
      }
      i++;
      continue;
    }

    if (char === ' ' && !inQuotes) {
      if (current.length > 0) {
        args.push(current);
        current = '';
      }
      i++;
      continue;
    }

    current += char;
    i++;
  }

  if (current.length > 0) {
    args.push(current);
  }

  if (args.length === 0) {
    return { command: '', args: [], quoted: hasQuotes, unclosedQuote: inQuotes };
  }

  return {
    command: args[0].toLowerCase(),
    args: args.slice(1),
    quoted: hasQuotes,
    unclosedQuote: inQuotes,
  };
}