import type { CommandDefinition, CommandRegistry } from '../types/terminal';

const registry: CommandRegistry = {};

/**
 * Registers a command in the registry.
 * Re-registering an existing command name overwrites the previous definition.
 */
export function registerCommand(
  name: string,
  definition: CommandDefinition,
): void {
  registry[name.toLowerCase()] = definition;
}

/**
 * Retrieves a command definition by name.
 * Returns undefined if the command is not registered.
 */
export function getCommand(name: string): CommandDefinition | undefined {
  return registry[name.toLowerCase()];
}

/**
 * Lists all registered command names and their descriptions.
 */
export function listCommands(): Array<{ name: string; description: string }> {
  return Object.entries(registry).map(([name, def]) => ({
    name,
    description: def.description,
  }));
}

/**
 * Executes a registered command with the given arguments.
 * Throws an error if the command is not found.
 */
export async function executeCommand(
  name: string,
  args: string[],
): Promise<string> {
  const def = getCommand(name);
  if (!def) {
    const fullInput = args.length > 0 ? `${name} ${args.join(' ')}` : name;
    throw new Error(`Unknown command: ${fullInput}`);
  }
  return def.handler(args);
}

/**
 * Returns the number of registered commands.
 */
export function commandCount(): number {
  return Object.keys(registry).length;
}