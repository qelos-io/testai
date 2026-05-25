---
description: Mock Claude Code's built-in tools (Read, Write, Bash, WebFetch, …) per test—pass-through by default, with the same MockCallable API as MCP stubs.
---

# Built-in tools

`@testingai/testai` exposes a mockable stub for Claude Code's **built-in** tools — file system (**`Read`**, **`Write`**, **`Edit`**, **`Glob`**, **`Grep`**, **`NotebookEdit`**), shell (**`Bash`**, **`BashOutput`**, **`KillShell`**), and HTTP (**`WebFetch`**, **`WebSearch`**) — so unit tests can substitute a specific tool's result without going to disk or the network.

It uses the same **`MockCallable`** ergonomics as vendor MCP stubs: **`mockImplementation`**, **`mockReturnValue`**, **`callCount`**, **`calls`**, **`toBeCalled(n)`**, **`reset()`**, **`resetAll()`**.

## Wire it into `createTestingEnv`

```ts
import { TestAI, createProject, claudeBuiltins } from "@testingai/testai";

const builtins = claudeBuiltins();
builtins.tools.Read.mockReturnValue("// mocked file contents");
builtins.tools.Bash.mockImplementation(({ command }) => ({
  stdout: `ran: ${command}`,
  stderr: "",
  exit_code: 0,
}));

const env = await TestAI.createTestingEnv({
  project: createProject("./app"),
  builtins,
});

await env.query("Read src/index.ts and run `npm test`.");

builtins.tools.Read.toBeCalled(1);
builtins.tools.Bash.toBeCalled(1);

await env.dispose();
```

The stub is also exposed at the **`@testingai/testai/builtins`** subpath if you want a narrower import.

## Pass-through behavior

Tools without **`mockImplementation`** / **`mockReturnValue`** **pass through** to the real Claude Code tool. Call history is still recorded — so you can mix real tool use with assertions:

```ts
const builtins = claudeBuiltins();
builtins.tools.WebFetch.mockReturnValue("<html>stub</html>"); // mocked

const env = await TestAI.createTestingEnv({
  project: createProject("./app"),
  builtins,
});

await env.query("Read package.json then fetch https://example.com");

// Real Read ran:
builtins.tools.Read.toBeCalled(1);
expect(builtins.tools.Read.calls[0][0]).toMatchObject({
  file_path: expect.stringMatching(/package\.json$/),
});

// WebFetch was mocked — no network I/O happened:
builtins.tools.WebFetch.toBeCalled(1);
```

## How the substitution works

The harness registers a Claude Agent SDK **`PreToolUse`** hook. On every tool invocation:

1. If the tool name is **not** in the registry, the hook does nothing.
2. If the tool name **is** in the registry, the call is recorded on the matching **`MockCallable`** (incrementing **`callCount`** / appending to **`calls`**).
3. If a **`mockImplementation`** / **`mockReturnValue`** has been set, the hook denies the real tool execution and returns the mocked value to the model as the tool result (strings pass through; other values are JSON-encoded; **`undefined`** becomes **`"ok"`**).
4. Otherwise the real tool runs.

This means the model receives the mocked value framed as a **`permissionDecision: 'deny'`** message — fine for assertions and for replaying canned data into a deterministic test, but not a literal substitute for a "successful" tool result the way a real Claude Code execution would look.

## Per-test reset

Built-in tool slots are module-singleton when you reuse a single **`claudeBuiltins()`** across tests. Call **`builtins.resetAll()`** between tests, or recreate the stub in each test's setup.

```ts
import { afterEach } from "vitest";

const builtins = claudeBuiltins();
afterEach(() => builtins.resetAll());
```

## Extending the registry

If a newer Claude Code release ships a tool we have not enumerated yet, seed it with **`extraTools`**:

```ts
const builtins = claudeBuiltins({
  extraTools: ["SomeBrandNewTool"],
});
builtins.tools.SomeBrandNewTool.mockReturnValue("…");
```

## Exports

From **`@testingai/testai`** (or **`@testingai/testai/builtins`**):

- **`claudeBuiltins(options?)`** — factory returning an **`McpServerStub`**-shaped stub.
- **`CLAUDE_BUILTIN_TOOL_NAMES`**, **`CLAUDE_BUILTIN_FS_TOOLS`**, **`CLAUDE_BUILTIN_BASH_TOOLS`**, **`CLAUDE_BUILTIN_HTTP_TOOLS`** — the seeded tool name lists.
- **`CLAUDE_BUILTINS_ID`** — the **`stub.id`** value (`"claude-builtins"`).
- Types: **`ClaudeBuiltinsOptions`**, **`ClaudeBuiltinToolName`**.
