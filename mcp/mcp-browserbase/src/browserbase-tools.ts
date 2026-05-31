/**
 * Browserbase MCP tool names (stub parity with hosted server surface).
 * @see https://github.com/browserbase/mcp-server-browserbase#tools
 */
export const BROWSERBASE_MCP_TOOLS = [
  "start",
  "end",
  "navigate",
  "act",
  "observe",
  "extract",
] as const;

export type BrowserbaseMcpToolName = (typeof BROWSERBASE_MCP_TOOLS)[number];
