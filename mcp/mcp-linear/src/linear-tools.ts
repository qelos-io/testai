/**
 * Linear MCP-style tool surface (stub parity with common Linear MCP servers).
 * @see https://linear.app/docs/mcp (and hosted server tool lists)
 */
export const LINEAR_MCP_TOOLS = [
  "create_issue",
  "get_issue",
  "list_issues",
  "save_issue",
  "create_comment",
  "list_comments",
  "create_issue_label",
  "list_issue_labels",
  "create_project",
  "get_project",
  "list_projects",
  "list_project_labels",
  "get_team",
  "list_teams",
  "list_cycles",
  "get_issue_status",
  "list_issue_statuses",
  "get_user",
  "list_users",
  "create_document",
  "get_document",
  "list_documents",
  "search_issues",
  "list_issue_relations",
  "list_workflow_states",
] as const;

export type LinearMcpToolName = (typeof LINEAR_MCP_TOOLS)[number];
