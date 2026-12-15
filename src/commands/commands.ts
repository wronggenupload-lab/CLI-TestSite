import type { CommandDefinition } from '../types/terminal';
import {
  registerCommand,
  executeCommand,
  listCommands,
  commandCount,
} from './commandRegistry';

/**
 * Validates that a string is a well-formed http/https URL.
 */
function isValidUrl(input: string): boolean {
  try {
    const url = new URL(input);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Formats an error message for commands that require backend integration.
 */
function backendNotReady(feature: string): string {
  return `Backend integration not yet implemented. ${feature} is a placeholder and will be connected in Phase 2.`;
}

// ┌─────────────────────────────────────────────────────────────────────────┐
// │ Command Handlers                                                        │
// └─────────────────────────────────────────────────────────────────────────┘

const helpHandler: CommandDefinition = {
  handler: () => {
    const cmds = listCommands();
    const lines = cmds.map(
      ({ name, description }) => `  ${name.padEnd(12)}  ${description}`,
    );
    return [
      'Available commands:',
      ...lines,
      '',
      'Type a command and press Enter to execute.',
      'Use Arrow Up/Down to navigate command history.',
    ].join('\n');
  },
  description: 'Display available commands and descriptions',
  minArgs: 0,
};

const clearHandler: CommandDefinition = {
  handler: () => '__CLEAR__',
  description: 'Clear terminal output',
  minArgs: 0,
};

const aboutHandler: CommandDefinition = {
  handler: () => [
    'CLI-TestSite — CLI-style Web Browsing Application',
    'Version: 0.1.0 (Phase 1: Frontend Foundation)',
    'Stack: React 19 + TypeScript + Vite',
    '',
    'This is the frontend terminal interface. Backend integration',
    'for fetching external websites is planned for Phase 2.',
  ].join('\n'),
  description: 'Display application information',
  minArgs: 0,
};

const openHandler: CommandDefinition = {
  handler: (args) => {
    if (args.length === 0) {
      return 'Usage: open <url>\nExample: open https://example.com';
    }
    const url = args[0];
    if (!isValidUrl(url)) {
      return `Invalid URL: "${url}"\nPlease provide a valid http:// or https:// URL.`;
    }
    return `Queued navigation to ${url} — ${backendNotReady('open')}`;
  },
  description: 'Open a URL (backend integration pending)',
  minArgs: 1,
};

const searchHandler: CommandDefinition = {
  handler: (args) => {
    if (args.length === 0) {
      return 'Usage: search <query>\nExample: search terminal browser';
    }
    const query = args.join(' ');
    return `Search query: "${query}" — ${backendNotReady('search')}`;
  },
  description: 'Search for a query (backend integration pending)',
  minArgs: 1,
};

const historyHandler: CommandDefinition = {
  handler: () => {
    return '';
  },
  description: 'Display navigation history',
  minArgs: 0,
};

const backHandler: CommandDefinition = {
  handler: () => `Back navigation — ${backendNotReady('back')}`,
  description: 'Go back in navigation history',
  minArgs: 0,
};

const forwardHandler: CommandDefinition = {
  handler: () => `Forward navigation — ${backendNotReady('forward')}`,
  description: 'Go forward in navigation history',
  minArgs: 0,
};

const refreshHandler: CommandDefinition = {
  handler: () => `Refresh page — ${backendNotReady('refresh')}`,
  description: 'Refresh the current page',
  minArgs: 0,
};

const sayHandler: CommandDefinition = {
  handler: (args) => {
    return args.join(' ');
  },
  description: 'Print a message to the terminal',
  minArgs: 0,
};

// ┌─────────────────────────────────────────────────────────────────────────┐
// │ Command Registration                                                    │
// └─────────────────────────────────────────────────────────────────────────┘

export function registerAllCommands(): void {
  registerCommand('help', helpHandler);
  registerCommand('clear', clearHandler);
  registerCommand('about', aboutHandler);
  registerCommand('open', openHandler);
  registerCommand('search', searchHandler);
  registerCommand('history', historyHandler);
  registerCommand('back', backHandler);
  registerCommand('forward', forwardHandler);
  registerCommand('refresh', refreshHandler);
  registerCommand('say', sayHandler);
}

export { executeCommand, listCommands, commandCount };