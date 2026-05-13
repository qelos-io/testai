import { createMockCallable } from "./mock-callable.js";
import { createToolMapProxy } from "./tool-map-proxy.js";
import type { McpServerStub } from "./types.js";

/** Build a stub server with one mock callable per tool name (call tracking). */
export function defineMcpStub(
  id: string,
  toolNames: readonly string[],
): McpServerStub {
  const initial = Object.fromEntries(
    toolNames.map((name) => [name, createMockCallable(`${id}.${name}`)]),
  );
  return { id, tools: createToolMapProxy(id, initial) };
}
