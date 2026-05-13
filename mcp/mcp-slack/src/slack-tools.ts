/**
 * Slack-hosted MCP tool names (stub parity with product surface).
 * @see https://docs.slack.dev/ai/mcp-server/ (rate limits / tool list)
 * @see https://docs.slack.dev/ai/slack-mcp-server/developing (scopes per tool)
 */
export const SLACK_MCP_TOOLS = [
  "slack_search_messages",
  "slack_search_files",
  "slack_search_users",
  "slack_search_channels",
  "slack_send_message",
  "slack_read_channel",
  "slack_read_thread",
  "slack_create_canvas",
  "slack_update_canvas",
  "slack_read_canvas",
  "slack_read_user_profile",
] as const;

export type SlackMcpToolName = (typeof SLACK_MCP_TOOLS)[number];
