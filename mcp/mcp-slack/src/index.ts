import { defineMcpStub } from "@testingai/testai/mcp";

import { SLACK_MCP_TOOLS } from "./slack-tools.js";

export const slack = defineMcpStub("slack", SLACK_MCP_TOOLS);

export { SLACK_MCP_TOOLS } from "./slack-tools.js";
export type { SlackMcpToolName } from "./slack-tools.js";
