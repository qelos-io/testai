import { createMockCallable } from "./mock-callable.js";
import { createResetAllHandler } from "./reset-all-tools.js";
import { createToolMapProxy } from "./tool-map-proxy.js";
import type { CreateMcpOptions, McpServerStub } from "./types.js";

/**
 * Build a custom MCP stub with named tools (each tool tracks `.callCount` / `.toBeCalled`).
 */
export function createMcp(options: CreateMcpOptions): McpServerStub {
  const entries = Object.entries(options.tools ?? {});
  const initial =
    entries.length > 0
      ? Object.fromEntries(entries)
      : { default_tool: createMockCallable(`${options.id}.default_tool`) };
  const tools = createToolMapProxy(options.id, initial);
  return {
    id: options.id,
    tools,
    resetAll: createResetAllHandler(tools),
  };
}
