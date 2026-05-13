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
} from "./claude-code.js";
export type { AnthropicGatewayEnvHandle } from "./claude-code.js";
export type {
  Agent,
  AgentKind,
  ClaudeCodeAgent,
  ClaudeCodeModel,
  ClaudeCodeOptions,
} from "./types.js";
