import type { ClaudeCodeAgent, ClaudeCodeOptions } from "./types.js";

export { query } from "@anthropic-ai/claude-agent-sdk";

/** Env key for the TestAI-managed token (used with Anthropic-compatible gateways). */
export const TESTAI_CLAUDE_TOKEN_ENV = "TESTAI_CLAUDE_TOKEN";

/**
 * Positive integer (milliseconds): abort harness `TestingEnv.query()` after this duration and
 * throw a diagnostic error. Surfaces bad `ANTHROPIC_BASE_URL`, dead gateways, or auth stalls
 * without waiting for a long TCP hang. Per-call override on `TestAI.createTestingEnv({ queryTimeoutMs })`.
 */
export const TESTAI_HARNESS_QUERY_TIMEOUT_MS_ENV = "TESTAI_HARNESS_QUERY_TIMEOUT_MS";

/** Standard Anthropic SDK / Claude Code base URL override. */
export const ANTHROPIC_BASE_URL_ENV = "ANTHROPIC_BASE_URL";

/** When using a third-party gateway, the bearer token is read from this var by the Anthropic client. */
export const ANTHROPIC_AUTH_TOKEN_ENV = "ANTHROPIC_AUTH_TOKEN";

export const ANTHROPIC_API_KEY_ENV = "ANTHROPIC_API_KEY";

/**
 * Optional model override for the Claude Agent SDK (same idea as Claude Code / CLI).
 * Example: `openrouter/free` with `ANTHROPIC_BASE_URL` pointed at OpenRouter.
 */
export const CLAUDE_MODEL_ENV = "CLAUDE_MODEL";

/** Official Messages API host; other hosts (e.g. OpenRouter) use auth token + empty API key. */
export const DEFAULT_ANTHROPIC_API_HOST = "api.anthropic.com";

/**
 * Effective model for a `query()` call: explicit non-`auto` agent model wins; otherwise
 * non-empty {@link CLAUDE_MODEL_ENV} (e.g. `openrouter/free`); otherwise SDK default.
 */
export function resolveEffectiveClaudeModelForQuery(
  optionsModel: string | undefined,
): string | undefined {
  if (optionsModel && optionsModel !== "auto") return optionsModel;
  const fromEnv = process.env[CLAUDE_MODEL_ENV]?.trim();
  if (!fromEnv || fromEnv === "auto") return undefined;
  return fromEnv;
}

export function resolveClaudeToken(optionsToken?: string): string | undefined {
  return (
    optionsToken?.trim() ||
    process.env[TESTAI_CLAUDE_TOKEN_ENV]?.trim() ||
    process.env[ANTHROPIC_AUTH_TOKEN_ENV]?.trim() ||
    process.env[ANTHROPIC_API_KEY_ENV]?.trim() ||
    undefined
  );
}

function parseHttpUrl(raw: string): URL | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    return new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
  } catch {
    return undefined;
  }
}

/**
 * True when `baseUrl` targets a non-Anthropic HTTP gateway (e.g. `https://openrouter.ai/api`).
 * Official `api.anthropic.com` returns false.
 */
export function isThirdPartyAnthropicApiBaseUrl(baseUrl: string): boolean {
  const url = parseHttpUrl(baseUrl);
  if (!url) return false;
  return url.hostname !== DEFAULT_ANTHROPIC_API_HOST;
}

type AnthropicEnvSnapshot = {
  baseUrl: string | undefined;
  authToken: string | undefined;
  apiKey: string | undefined;
};

function readAnthropicEnvSnapshot(): AnthropicEnvSnapshot {
  return {
    baseUrl: process.env[ANTHROPIC_BASE_URL_ENV],
    authToken: process.env[ANTHROPIC_AUTH_TOKEN_ENV],
    apiKey: process.env[ANTHROPIC_API_KEY_ENV],
  };
}

function writeAnthropicEnvSnapshot(s: AnthropicEnvSnapshot): void {
  const assign = (key: string, value: string | undefined) => {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  };
  assign(ANTHROPIC_BASE_URL_ENV, s.baseUrl);
  assign(ANTHROPIC_AUTH_TOKEN_ENV, s.authToken);
  assign(ANTHROPIC_API_KEY_ENV, s.apiKey);
}

/**
 * For gateways like OpenRouter that speak the Anthropic API shape but expect a bearer token
 * instead of `ANTHROPIC_API_KEY`, sets process env for the current Node process:
 *
 * - `ANTHROPIC_BASE_URL` — normalized from env or `options.baseUrl`
 * - `ANTHROPIC_AUTH_TOKEN` — from `options.token`, `TESTAI_CLAUDE_TOKEN`, or existing Anthropic env
 * - {@link ANTHROPIC_API_KEY_ENV} — explicitly `""` (required by some clients when using auth token mode)
 *
 * No-op when `ANTHROPIC_BASE_URL` is unset or points at {@link DEFAULT_ANTHROPIC_API_HOST}.
 * Call {@link AnthropicGatewayEnvHandle.restore} when finished (e.g. after `query()` completes).
 */
export function applyThirdPartyAnthropicGatewayEnv(options?: {
  baseUrl?: string;
  token?: string;
}): AnthropicGatewayEnvHandle {
  const rawBase =
    options?.baseUrl ?? process.env[ANTHROPIC_BASE_URL_ENV] ?? "";
  if (!isThirdPartyAnthropicApiBaseUrl(rawBase)) {
    return { restore() {} };
  }
  const token = resolveClaudeToken(options?.token);
  if (!token) {
    throw new Error(
      `Missing Claude API token: set ${TESTAI_CLAUDE_TOKEN_ENV}, ${ANTHROPIC_AUTH_TOKEN_ENV}, or ${ANTHROPIC_API_KEY_ENV} when ${ANTHROPIC_BASE_URL_ENV} is a third-party Anthropic-compatible URL`,
    );
  }
  const normalized = parseHttpUrl(rawBase);
  if (!normalized) {
    throw new Error(
      `Invalid ${ANTHROPIC_BASE_URL_ENV}: expected a URL, got ${JSON.stringify(rawBase)}`,
    );
  }
  const before = readAnthropicEnvSnapshot();
  process.env[ANTHROPIC_BASE_URL_ENV] = normalized.toString();
  process.env[ANTHROPIC_AUTH_TOKEN_ENV] = token;
  process.env[ANTHROPIC_API_KEY_ENV] = "";

  return {
    restore() {
      writeAnthropicEnvSnapshot(before);
    },
  };
}

export type AnthropicGatewayEnvHandle = {
  restore(): void;
};

/**
 * Declares a Claude Code–backed agent for a testing environment.
 * Token resolution happens in the harness layer; when no API token env is set,
 * the Claude Agent SDK can use the local Claude Code installation's auth.
 */
export function claudeCode(options?: ClaudeCodeOptions): ClaudeCodeAgent {
  return {
    kind: "claude-code",
    options: {
      ...options,
      model:
        options?.model ??
        resolveEffectiveClaudeModelForQuery(undefined) ??
        "auto",
    },
  };
}
