import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import {
  ANTHROPIC_API_KEY_ENV,
  ANTHROPIC_AUTH_TOKEN_ENV,
  ANTHROPIC_BASE_URL_ENV,
  applyThirdPartyAnthropicGatewayEnv,
  CLAUDE_MODEL_ENV,
  DEFAULT_ANTHROPIC_API_HOST,
  isThirdPartyAnthropicApiBaseUrl,
  resolveClaudeToken,
  resolveEffectiveClaudeModelForQuery,
  TESTAI_CLAUDE_TOKEN_ENV,
} from "../src/agents/claude-code.js";

describe("Third-party Anthropic-compatible gateway env", () => {
  let backup: NodeJS.ProcessEnv;

  beforeEach(() => {
    backup = { ...process.env };
  });

  afterEach(() => {
    for (const k of Object.keys(process.env)) {
      if (!(k in backup)) delete process.env[k];
    }
    for (const [k, v] of Object.entries(backup)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  });

  it("detects non-Anthropic API hosts", () => {
    assert.equal(
      isThirdPartyAnthropicApiBaseUrl("https://openrouter.ai/api"),
      true,
    );
    assert.equal(
      isThirdPartyAnthropicApiBaseUrl(`https://${DEFAULT_ANTHROPIC_API_HOST}/v1`),
      false,
    );
    assert.equal(isThirdPartyAnthropicApiBaseUrl("openrouter.ai/api"), true);
  });

  it("is a no-op for official API host", () => {
    delete process.env[ANTHROPIC_AUTH_TOKEN_ENV];
    process.env[ANTHROPIC_BASE_URL_ENV] = `https://${DEFAULT_ANTHROPIC_API_HOST}`;
    process.env[TESTAI_CLAUDE_TOKEN_ENV] = "tok";
    const { restore } = applyThirdPartyAnthropicGatewayEnv();
    assert.equal(process.env[ANTHROPIC_AUTH_TOKEN_ENV], undefined);
    restore();
  });

  it("sets auth token and clears API key for third-party base URL", () => {
    process.env[ANTHROPIC_BASE_URL_ENV] = "https://openrouter.ai/api";
    process.env[TESTAI_CLAUDE_TOKEN_ENV] = "sk-or";
    process.env[ANTHROPIC_API_KEY_ENV] = "should-restore";

    const { restore } = applyThirdPartyAnthropicGatewayEnv();
    assert.equal(process.env[ANTHROPIC_AUTH_TOKEN_ENV], "sk-or");
    assert.equal(process.env[ANTHROPIC_API_KEY_ENV], "");
    assert.equal(
      process.env[ANTHROPIC_BASE_URL_ENV],
      "https://openrouter.ai/api",
    );
    restore();
    assert.equal(process.env[ANTHROPIC_API_KEY_ENV], "should-restore");
  });

  it("falls back to existing Anthropic API key when TestAI token is missing", () => {
    delete process.env[TESTAI_CLAUDE_TOKEN_ENV];
    process.env[ANTHROPIC_API_KEY_ENV] = "sk-ant";
    assert.equal(resolveClaudeToken(undefined), "sk-ant");
  });

  it("uses existing Anthropic auth token for third-party base URL", () => {
    delete process.env[TESTAI_CLAUDE_TOKEN_ENV];
    process.env[ANTHROPIC_BASE_URL_ENV] = "https://openrouter.ai/api";
    process.env[ANTHROPIC_AUTH_TOKEN_ENV] = "sk-existing";

    const { restore } = applyThirdPartyAnthropicGatewayEnv();
    assert.equal(process.env[ANTHROPIC_AUTH_TOKEN_ENV], "sk-existing");
    assert.equal(process.env[ANTHROPIC_API_KEY_ENV], "");
    restore();
    assert.equal(process.env[ANTHROPIC_AUTH_TOKEN_ENV], "sk-existing");
  });

  it("throws when third-party URL is set but token is missing", () => {
    delete process.env[TESTAI_CLAUDE_TOKEN_ENV];
    delete process.env[ANTHROPIC_AUTH_TOKEN_ENV];
    delete process.env[ANTHROPIC_API_KEY_ENV];
    process.env[ANTHROPIC_BASE_URL_ENV] = "https://openrouter.ai/api";
    assert.throws(
      () => applyThirdPartyAnthropicGatewayEnv(),
      new RegExp(TESTAI_CLAUDE_TOKEN_ENV),
    );
  });

  it("resolveEffectiveClaudeModelForQuery prefers explicit model over env", () => {
    process.env[CLAUDE_MODEL_ENV] = "openrouter/free";
    assert.equal(resolveEffectiveClaudeModelForQuery("opus"), "opus");
  });

  it("resolveEffectiveClaudeModelForQuery reads CLAUDE_MODEL when options are auto-like", () => {
    process.env[CLAUDE_MODEL_ENV] = "openrouter/free";
    assert.equal(resolveEffectiveClaudeModelForQuery(undefined), "openrouter/free");
    assert.equal(resolveEffectiveClaudeModelForQuery("auto"), "openrouter/free");
    assert.equal(resolveEffectiveClaudeModelForQuery(""), "openrouter/free");
  });

  it("resolveEffectiveClaudeModelForQuery ignores empty or auto env", () => {
    delete process.env[CLAUDE_MODEL_ENV];
    assert.equal(resolveEffectiveClaudeModelForQuery("auto"), undefined);
    process.env[CLAUDE_MODEL_ENV] = "  ";
    assert.equal(resolveEffectiveClaudeModelForQuery(undefined), undefined);
    process.env[CLAUDE_MODEL_ENV] = "auto";
    assert.equal(resolveEffectiveClaudeModelForQuery(undefined), undefined);
  });
});
