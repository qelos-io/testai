import { defineMcpStub } from "@testingai/testai/mcp";

import { LINEAR_MCP_TOOLS } from "./linear-tools.js";

export const linear = defineMcpStub("linear", LINEAR_MCP_TOOLS);

export { LINEAR_MCP_TOOLS } from "./linear-tools.js";
export type { LinearMcpToolName } from "./linear-tools.js";
