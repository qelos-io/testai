import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  CLAUDE_BUILTIN_BASH_TOOLS,
  CLAUDE_BUILTIN_FS_TOOLS,
  CLAUDE_BUILTIN_HTTP_TOOLS,
  CLAUDE_BUILTIN_TOOL_NAMES,
  CLAUDE_BUILTINS_ID,
  claudeBuiltins,
} from "../src/builtins/index.js";
import {
  buildBuiltinPreToolUseHook,
  serializeMockReturn,
} from "../src/builtins/pretooluse-hook.js";
import { isMockCallable } from "../src/mcp/mock-callable.js";

describe("claudeBuiltins() registry", () => {
  it("seeds Read / Write / Bash / WebFetch as MockCallables", () => {
    const stub = claudeBuiltins();
    assert.equal(stub.id, CLAUDE_BUILTINS_ID);
    for (const name of CLAUDE_BUILTIN_TOOL_NAMES) {
      assert.ok(
        isMockCallable(stub.tools[name]),
        `${name} should be a MockCallable`,
      );
    }
    // Spot-check category coverage:
    assert.ok(CLAUDE_BUILTIN_FS_TOOLS.includes("Read"));
    assert.ok(CLAUDE_BUILTIN_BASH_TOOLS.includes("Bash"));
    assert.ok(CLAUDE_BUILTIN_HTTP_TOOLS.includes("WebFetch"));
  });

  it("seeds extra tool names without dropping the defaults", () => {
    const stub = claudeBuiltins({ extraTools: ["CustomTool"] });
    assert.ok(isMockCallable(stub.tools.Read));
    assert.ok(isMockCallable(stub.tools.CustomTool));
  });

  it("resetAll() clears state on every seeded tool", () => {
    const stub = claudeBuiltins();
    stub.tools.Read.mockReturnValue("contents");
    assert.equal(stub.tools.Read({ file_path: "/a" }), "contents");
    stub.resetAll();
    assert.equal(stub.tools.Read.callCount, 0);
    assert.equal(stub.tools.Read.hasImplementation, false);
    assert.equal(stub.tools.Read({ file_path: "/a" }), undefined);
  });
});

describe("MockCallable.hasImplementation", () => {
  it("flips true after mockImplementation / mockReturnValue", () => {
    const stub = claudeBuiltins();
    assert.equal(stub.tools.Read.hasImplementation, false);
    stub.tools.Read.mockReturnValue("ok");
    assert.equal(stub.tools.Read.hasImplementation, true);
    stub.tools.Read.reset();
    assert.equal(stub.tools.Read.hasImplementation, false);
    stub.tools.Read.mockImplementation(() => "again");
    assert.equal(stub.tools.Read.hasImplementation, true);
  });
});

describe("serializeMockReturn", () => {
  it("passes through strings, encodes objects, defaults undefined to 'ok'", () => {
    assert.equal(serializeMockReturn("plain"), "plain");
    assert.equal(serializeMockReturn(undefined), "ok");
    assert.equal(serializeMockReturn({ a: 1 }), '{"a":1}');
    assert.equal(serializeMockReturn(42), "42");
  });
});

describe("buildBuiltinPreToolUseHook", () => {
  it("returns undefined when no stub is supplied", () => {
    assert.equal(buildBuiltinPreToolUseHook(undefined), undefined);
  });

  it("passes through unknown tool names", async () => {
    const stub = claudeBuiltins();
    const hook = buildBuiltinPreToolUseHook(stub);
    assert.ok(hook);
    const out = await hook({ tool_name: "NotARealTool", tool_input: {} });
    assert.deepEqual(out, { continue: true });
  });

  it("passes through known tools that have no implementation, but records the call", async () => {
    const stub = claudeBuiltins();
    const hook = buildBuiltinPreToolUseHook(stub);
    assert.ok(hook);
    const out = await hook({
      tool_name: "Bash",
      tool_input: { command: "ls" },
    });
    assert.deepEqual(out, { continue: true });
    stub.tools.Bash.toBeCalled(1);
    assert.deepEqual(stub.tools.Bash.calls[0], [{ command: "ls" }]);
  });

  it("substitutes the result via permissionDecision: deny when a mock is set", async () => {
    const stub = claudeBuiltins();
    stub.tools.Read.mockImplementation(({ file_path }: { file_path: string }) =>
      `// contents of ${file_path}`,
    );
    const hook = buildBuiltinPreToolUseHook(stub);
    assert.ok(hook);
    const out = await hook({
      tool_name: "Read",
      tool_input: { file_path: "/app/index.ts" },
    });
    assert.deepEqual(out, {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: "// contents of /app/index.ts",
      },
    });
    stub.tools.Read.toBeCalled(1);
  });

  it("JSON-encodes structured return values", async () => {
    const stub = claudeBuiltins();
    stub.tools.Bash.mockReturnValue({
      stdout: "hello",
      stderr: "",
      exit_code: 0,
    });
    const hook = buildBuiltinPreToolUseHook(stub);
    assert.ok(hook);
    const out = await hook({
      tool_name: "Bash",
      tool_input: { command: "echo hello" },
    });
    assert.ok("hookSpecificOutput" in out);
    assert.equal(
      out.hookSpecificOutput.permissionDecisionReason,
      '{"stdout":"hello","stderr":"","exit_code":0}',
    );
  });

  it("ignores non-PreToolUse hook events", async () => {
    const stub = claudeBuiltins();
    const hook = buildBuiltinPreToolUseHook(stub);
    assert.ok(hook);
    const out = await hook({
      hook_event_name: "PostToolUse",
      tool_name: "Read",
      tool_input: { file_path: "/a" },
    });
    assert.deepEqual(out, { continue: true });
    stub.tools.Read.toBeCalled(0);
  });
});
