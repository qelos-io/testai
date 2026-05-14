import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  formatHarnessQueryStallDiagnostics,
  isRetryableHarnessQueryError,
} from "../src/harness-agent-query.js";

describe("harness-agent-query diagnostics", () => {
  it("formatHarnessQueryStallDiagnostics includes connection context and trace tail", () => {
    const msg = formatHarnessQueryStallDiagnostics({
      reason: "timeout_or_abort",
      timeoutMs: 30_000,
      cwd: "/tmp/testai-work",
      modelLabel: "sonnet",
      anthropicBaseUrl: "https://example.invalid/v1",
      thirdPartyGateway: true,
      hasToken: true,
      traceTail: ['{"type":"system","subtype":"init"}'],
      underlying: new Error("boom"),
    });
    assert.match(msg, /aborted after 30000ms/);
    assert.match(msg, /\/tmp\/testai-work/);
    assert.match(msg, /sonnet/);
    assert.match(msg, /ANTHROPIC_BASE_URL:/);
    assert.match(msg, /https:\/\/example\.invalid\/v1/);
    assert.match(msg, /third-party Anthropic-compatible URL: yes/);
    assert.match(msg, /API token present.*: yes/);
    assert.match(msg, /Underlying: boom/);
    assert.match(msg, /"subtype":"init"/);
  });

  it("formatHarnessQueryStallDiagnostics explains empty trace", () => {
    const msg = formatHarnessQueryStallDiagnostics({
      reason: "no_terminal_result",
      timeoutMs: 5_000,
      cwd: "/x",
      modelLabel: "default",
      anthropicBaseUrl: undefined,
      thirdPartyGateway: false,
      hasToken: false,
      traceTail: [],
    });
    assert.match(msg, /ended without a result after 5000ms/);
    assert.match(msg, /no SDK messages recorded yet/);
    assert.match(msg, /\(unset\)/);
    assert.match(msg, /third-party Anthropic-compatible URL: no/);
    assert.match(msg, /API token present.*: no/);
  });
});

describe("isRetryableHarnessQueryError", () => {
  it("returns true for harness timeout stall message", () => {
    assert.equal(
      isRetryableHarnessQueryError(
        new Error(
          "TestAI harness Claude query aborted after 1ms.\nAdjust with…",
        ),
      ),
      true,
    );
  });

  it("returns true for AbortError and errno in cause / aggregate", () => {
    assert.equal(
      isRetryableHarnessQueryError(Object.assign(new Error("x"), { name: "AbortError" })),
      true,
    );
    const net = Object.assign(new Error("connect"), { code: "ECONNRESET" });
    assert.equal(isRetryableHarnessQueryError(net), true);
    assert.equal(
      isRetryableHarnessQueryError(
        new Error("wrapper", { cause: Object.assign(new Error(), { code: "ENOTFOUND" }) }),
      ),
      true,
    );
    assert.equal(
      isRetryableHarnessQueryError(
        new AggregateError(
          [Object.assign(new Error(), { code: "ETIMEDOUT" })],
          "fetch failed",
        ),
      ),
      true,
    );
  });

  it("returns false for non-retryable failures", () => {
    assert.equal(isRetryableHarnessQueryError(new Error("Missing Claude API token")), false);
    assert.equal(
      isRetryableHarnessQueryError(
        new Error(
          "TestAI harness Claude query ended without a result after 5000ms.",
        ),
      ),
      false,
    );
  });
});
