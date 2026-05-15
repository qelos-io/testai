import type { MockCallable } from "./mock-callable.js";

/**
 * Tool record on an MCP stub. Mutable so tests can swap implementations:
 *
 * ```ts
 * // Typed (recommended):
 * figma.tools.generate_figma_design.mockImplementation((p) => ({...}));
 *
 * // Direct assignment also works at runtime (Proxy-wrapped); requires
 * // a type-loose cast because TypeScript index signatures can't express
 * // asymmetric read / write types:
 * (figma.tools as any).generate_figma_design = (p) => ({...});
 * ```
 */
export type McpToolMap = Record<string, MockCallable>;

export interface McpServerStub {
  readonly id: string;
  readonly tools: McpToolMap;
  /** Clear call history, implementations, and mock return values for every tool on this server. */
  resetAll(): void;
}

export interface CreateMcpOptions {
  id: string;
  tools?: Record<string, MockCallable>;
}
