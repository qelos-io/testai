import { defineMcpStub } from "@testingai/testai/mcp";

import { DATADOG_MCP_TOOLS } from "./datadog-tools.js";

export const datadog = defineMcpStub("datadog", DATADOG_MCP_TOOLS);

export { DATADOG_MCP_TOOLS } from "./datadog-tools.js";
export type { DatadogMcpToolName } from "./datadog-tools.js";
