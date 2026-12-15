export type OutputType = 'command' | 'output' | 'error' | 'info';

export interface TerminalOutput {
  id: string;
  type: OutputType;
  text: string;
  timestamp: number;
}

export type CommandHandler = (args: string[]) => string | Promise<string>;

export interface CommandDefinition {
  handler: CommandHandler;
  description: string;
  minArgs?: number;
}

export interface CommandRegistry {
  [name: string]: CommandDefinition;
}

export interface ParsedCommand {
  command: string;
  args: string[];
  quoted: boolean;
  unclosedQuote: boolean;
}

export interface BrowserState {
  currentUrl: string | null;
  navigationHistory: string[];
}