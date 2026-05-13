import { defineMcpStub } from "@testingai/testai/mcp";

import { FIGMA_MCP_TOOLS } from "./figma-tools.js";

export const figma = defineMcpStub("figma", FIGMA_MCP_TOOLS);

export { FIGMA_MCP_TOOLS } from "./figma-tools.js";
export type { FigmaMcpToolName } from "./figma-tools.js";
