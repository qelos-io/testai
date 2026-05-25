/**
 * Names of Claude Code built-in tools that {@link claudeBuiltins} seeds as
 * mockable slots. Grouped by category for documentation only — the runtime
 * registry is flat ({@link CLAUDE_BUILTIN_TOOL_NAMES}).
 *
 * Tool names mirror the Claude Code tool catalog. Not every release exposes
 * every tool; harnessing an unknown name still works (the mock just never
 * fires because the agent never invokes it).
 */
export const CLAUDE_BUILTIN_FS_TOOLS = [
  "Read",
  "Write",
  "Edit",
  "Glob",
  "Grep",
  "NotebookEdit",
] as const;

export const CLAUDE_BUILTIN_BASH_TOOLS = [
  "Bash",
  "BashOutput",
  "KillShell",
] as const;

export const CLAUDE_BUILTIN_HTTP_TOOLS = [
  "WebFetch",
  "WebSearch",
] as const;

export const CLAUDE_BUILTIN_TOOL_NAMES = [
  ...CLAUDE_BUILTIN_FS_TOOLS,
  ...CLAUDE_BUILTIN_BASH_TOOLS,
  ...CLAUDE_BUILTIN_HTTP_TOOLS,
] as const;

export type ClaudeBuiltinToolName = (typeof CLAUDE_BUILTIN_TOOL_NAMES)[number];
