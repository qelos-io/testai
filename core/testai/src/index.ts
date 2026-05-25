/**
 * @testingai/testai — testing helpers for AI-related artifacts (skills, agents, projects, etc.).
 */

export { TestAI } from "./testing-env.js";
export type { CreateTestingEnvOptions, TestingEnv } from "./testing-env.js";

export {
  ANTHROPIC_API_KEY_ENV,
  ANTHROPIC_AUTH_TOKEN_ENV,
  ANTHROPIC_BASE_URL_ENV,
  applyThirdPartyAnthropicGatewayEnv,
  CLAUDE_MODEL_ENV,
  claudeCode,
  DEFAULT_ANTHROPIC_API_HOST,
  isThirdPartyAnthropicApiBaseUrl,
  query,
  resolveClaudeToken,
  resolveEffectiveClaudeModelForQuery,
  TESTAI_CLAUDE_TOKEN_ENV,
  TESTAI_HARNESS_QUERY_TIMEOUT_MS_ENV,
} from "./agents/index.js";
export type {
  Agent,
  AgentKind,
  AnthropicGatewayEnvHandle,
  ClaudeCodeAgent,
  ClaudeCodeModel,
  ClaudeCodeOptions,
} from "./agents/index.js";

export {
  createPresetProject,
  createProject,
  WORKSPACE_PROJECT_KIND,
} from "./projects/index.js";
export type {
  CreatePresetProjectOptions,
  CreateProjectInput,
  CreateProjectOptions,
  FileChangeReport,
  FunctionChangeReport,
  ProjectKind,
  QueryResult,
  QueryTraceLine,
  TestProject,
} from "./projects/index.js";

export {
  createMcp,
  createMockCallable,
  defineMcpStub,
  isMockCallable,
  MOCK_INTERNAL_SYMBOL,
} from "./mcp/index.js";
export type {
  CreateMcpOptions,
  McpServerStub,
  McpToolMap,
  MockCallable,
} from "./mcp/index.js";

export { emptyQueryResult } from "./query-result.js";

export {
  CLAUDE_BUILTIN_BASH_TOOLS,
  CLAUDE_BUILTIN_FS_TOOLS,
  CLAUDE_BUILTIN_HTTP_TOOLS,
  CLAUDE_BUILTIN_TOOL_NAMES,
  CLAUDE_BUILTINS_ID,
  claudeBuiltins,
} from "./builtins/index.js";
export type {
  ClaudeBuiltinsOptions,
  ClaudeBuiltinToolName,
} from "./builtins/index.js";
