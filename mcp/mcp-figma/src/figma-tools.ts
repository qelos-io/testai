/**
 * Figma remote MCP tool catalog (stub parity).
 * @see https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/
 */
export const FIGMA_MCP_TOOLS = [
  "add_code_connect_map",
  "create_new_file",
  "generate_diagram",
  "generate_figma_design",
  "get_code_connect_map",
  "get_code_connect_suggestions",
  "get_context_for_code_connect",
  "get_design_context",
  "get_figjam",
  "get_libraries",
  "get_metadata",
  "get_screenshot",
  "get_variable_defs",
  "search_design_system",
  "send_code_connect_mappings",
  "upload_assets",
  "use_figma",
  "whoami",
] as const;

export type FigmaMcpToolName = (typeof FIGMA_MCP_TOOLS)[number];
