import { createMockCallable } from "../mcp/mock-callable.js";
import { createResetAllHandler } from "../mcp/reset-all-tools.js";
import { createToolMapProxy } from "../mcp/tool-map-proxy.js";
import type { McpServerStub } from "../mcp/types.js";

import {
  CLAUDE_BUILTIN_TOOL_NAMES,
  type ClaudeBuiltinToolName,
} from "./tool-names.js";

/** Identifier used for the built-in tool stub (`stub.id`). Not an MCP server name — the harness wires built-ins through a PreToolUse hook instead. */
export const CLAUDE_BUILTINS_ID = "claude-builtins";

export interface ClaudeBuiltinsOptions {
  /**
   * Extra tool names to seed on top of {@link CLAUDE_BUILTIN_TOOL_NAMES}.
   * Useful when a Claude Code release adds a tool we have not enumerated yet.
   */
  readonly extraTools?: readonly string[];
}

/**
 * Build a {@link McpServerStub}-shaped registry of Claude Code's built-in tools
 * (`Read`, `Write`, `Edit`, `Bash`, `WebFetch`, …). Pass it through the
 * `builtins` option on `TestAI.createTestingEnv` to mock specific tools per test.
 *
 * Unmocked slots **pass through** to the real tool; call history is still
 * recorded so you can assert `stub.tools.Bash.toBeCalled(n)` either way.
 *
 * ```ts
 * const builtins = claudeBuiltins();
 * builtins.tools.Read.mockReturnValue("mocked file contents");
 * builtins.tools.Bash.mockImplementation(({ command }) => ({
 *   stdout: "ok", stderr: "", exit_code: 0,
 * }));
 *
 * const env = await TestAI.createTestingEnv({
 *   project: createProject("./app"),
 *   builtins,
 * });
 * ```
 */
export function claudeBuiltins(
  options: ClaudeBuiltinsOptions = {},
): McpServerStub {
  const names = [
    ...CLAUDE_BUILTIN_TOOL_NAMES,
    ...(options.extraTools ?? []),
  ];
  const initial = Object.fromEntries(
    names.map((name) => [name, createMockCallable(`${CLAUDE_BUILTINS_ID}.${name}`)]),
  );
  const tools = createToolMapProxy(CLAUDE_BUILTINS_ID, initial);
  return {
    id: CLAUDE_BUILTINS_ID,
    tools,
    resetAll: createResetAllHandler(tools),
  };
}

export type { ClaudeBuiltinToolName };
