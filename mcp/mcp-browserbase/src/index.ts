import { defineMcpStub } from "@testingai/testai/mcp";

import { BROWSERBASE_MCP_TOOLS } from "./browserbase-tools.js";

export const browserbase = defineMcpStub("browserbase", BROWSERBASE_MCP_TOOLS);

export { BROWSERBASE_MCP_TOOLS } from "./browserbase-tools.js";
export type { BrowserbaseMcpToolName } from "./browserbase-tools.js";
