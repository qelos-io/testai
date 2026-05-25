---
description: Concrete TestAI usage patterns—wiring MCP stubs and asserting tool calls, declaring inline and registered skills, and asserting on QueryResult.response/files/trace.
---

# Examples

Runnable patterns for the four areas that come up most often when wiring tests against **`TestAI.createTestingEnv`**:

1. [MCP stubs](#_1-mcp-stubs) — vendor + custom servers, stubbing tool returns, asserting calls.
2. [Skills](#_2-skills) — inline content, named libraries, multiple skills per env.
3. [Query result assertions](#_3-query-result-assertions) — `response`, `files`, `functions`, `trace`.
4. [Mocking built-in tools](#_4-mocking-built-in-tools) — substitute `Read` / `Write` / `Bash` / `WebFetch` per test.

Examples use **Vitest** for the assertion DSL, but the harness is runner-agnostic — swap in Jest or `node:test` without changing the **`TestAI`** calls.

## 1. MCP stubs

### Vendor stub with default behavior

Drop a vendor stub into **`mcp`** and assert on call history after the agent runs. Tool slots are created with **`createMockCallable`**, so they expose **`callCount`**, **`calls`**, **`toBeCalled(n)`**, and **`reset()`**.

```ts
import { afterEach, expect, test } from "vitest";
import { TestAI, createProject } from "@testingai/testai";
import { datadog } from "@testingai/mcp-datadog";

afterEach(() => datadog.resetAll());

test("agent searches Datadog logs", async () => {
  const env = await TestAI.createTestingEnv({
    project: createProject("./fixtures/api-service"),
    mcp: [datadog],
  });

  await env.query("Find error logs from the checkout service in the last hour.");

  datadog.tools.search_datadog_logs.toBeCalled(1);
  expect(datadog.tools.search_datadog_logs.calls[0]).toMatchObject([
    expect.objectContaining({ query: expect.stringContaining("checkout") }),
  ]);

  await env.dispose();
});
```

### Stubbing return values

Use **`mockReturnValue`** for a fixed payload or **`mockImplementation`** when the response depends on the args the agent passes. The harness JSON-encodes plain return values into MCP tool results automatically; return an object already containing **`content`** to pass through a raw MCP **`CallToolResult`**.

```ts
import { TestAI, createProject } from "@testingai/testai";
import { slack } from "@testingai/mcp-slack";

const env = await TestAI.createTestingEnv({
  project: createProject("./app"),
  mcp: [slack],
});

slack.tools.slack_list_channels.mockReturnValue({
  channels: [
    { id: "C1", name: "general" },
    { id: "C2", name: "alerts" },
  ],
});

slack.tools.slack_post_message.mockImplementation(({ channel, text }) => ({
  ok: true,
  ts: `${Date.now()}.000`,
  channel,
  echoed: text,
}));

await env.query("Post 'deploy started' to #alerts.");
slack.tools.slack_post_message.toBeCalled(1);
```

### Multiple vendor stubs in one env

Pass a heterogeneous array. Each stub keeps its own call log and **`resetAll()`**.

```ts
import { TestAI, createProject } from "@testingai/testai";
import { datadog } from "@testingai/mcp-datadog";
import { linear } from "@testingai/mcp-linear";

const env = await TestAI.createTestingEnv({
  project: createProject("./app"),
  mcp: [datadog, linear],
});

await env.query("Investigate the latest error spike, then file a Linear ticket.");

datadog.tools.search_datadog_logs.toBeCalled(1);
linear.tools.create_issue.toBeCalled(1);
```

### Custom ad-hoc MCP with `createMcp`

When you need a one-off server that does not match any vendor catalog, build it with **`createMcp`**. Seed tool names up front, or assign callables at runtime via the proxy.

```ts
import { TestAI, createMcp, createProject } from "@testingai/testai";

const billing = createMcp({
  id: "billing",
  tools: ["lookup_invoice", "refund_charge"],
});

billing.tools.lookup_invoice.mockImplementation(({ id }) => ({
  id,
  status: "paid",
  total_usd: 42,
}));

const env = await TestAI.createTestingEnv({
  project: createProject("./support-bot"),
  mcp: [billing],
});

await env.query("Pull invoice INV-9000 and confirm payment status.");
billing.tools.lookup_invoice.toBeCalled(1);
expect(billing.tools.refund_charge.callCount).toBe(0);
```

## 2. Skills

Skills are written to **`.claude/skills/<name>/SKILL.md`** under **`project.cwd`** so the agent can load them at runtime. The layout is materialized automatically when **`project.cwd`** is a preset temp dir (the **`pkg-*`** factories), and on demand otherwise via **`materializeLayout: true`**.

### Inline skill with `{ name, content }`

The most common shape. Frontmatter is added for you.

```ts
import { TestAI } from "@testingai/testai";
import { nuxtProject } from "@testingai/pkg-nuxt";

const env = await TestAI.createTestingEnv({
  project: nuxtProject(),
  skills: [
    {
      name: "figma-to-css",
      content: [
        "When given a Figma frame URL, fetch tokens via the figma MCP",
        "and produce a Tailwind-style CSS class per layer.",
      ].join("\n"),
    },
  ],
});

await env.query("Convert this Figma frame to CSS: https://figma.com/file/XYZ");
```

### Register an already-installed skill by name

If the skill lives on disk under **`.claude/skills/<name>/`** already (committed into the project, or shipped with the preset), pass just the slug. It is forwarded straight to the Agent SDK with no file writes.

```ts
const env = await TestAI.createTestingEnv({
  project: createProject("./app"),
  skills: ["security-review", "code-review"],
});
```

### Mixing inline + named, on a non-preset project

For a real checkout (not a **`pkg-*`** temp dir), opt in to layout writes explicitly.

```ts
import { TestAI, createProject } from "@testingai/testai";

const env = await TestAI.createTestingEnv({
  project: createProject({ cwd: "./demo-app" }),
  materializeLayout: true,
  skills: [
    "security-review",
    { name: "release-notes", content: "Summarize git log since last tag." },
  ],
  commands: ["# deploy\nRun `npm run deploy` and watch logs."],
});
```

After this call you'll find **`.claude/skills/release-notes/SKILL.md`** and **`.claude/commands/deploy.md`** written under **`./demo-app`**.

## 3. Query result assertions

**`env.query(prompt)`** resolves to a **`QueryResult`**:

```ts
interface QueryResult {
  readonly files: { added: string[]; modified: string[]; removed: string[] };
  readonly functions: { added: string[]; modified: string[] };
  readonly response: string;
  readonly trace: string[]; // JSON-encoded SDK message summaries, in order
}
```

### Asserting on the agent response

**`response`** is the final assistant text from the SDK success payload — empty when the run never completed a model turn.

```ts
const result = await env.query("Summarize the changes in src/ in one sentence.");

expect(result.response).toMatch(/auth/i);
expect(result.response.length).toBeGreaterThan(0);
```

### Asserting on file changes

The harness tracks files persisted during the run and (for preset temp projects) reconciles against a git baseline so deletions surface in **`removed`**.

```ts
const result = await env.query("Add a /health route that returns { ok: true }.");

expect(result.files.added).toContain("src/routes/health.ts");
expect(result.files.modified).toEqual(
  expect.arrayContaining(["src/routes/index.ts"]),
);
expect(result.files.removed).toHaveLength(0);
```

You can combine file assertions with MCP call assertions to lock down both the *what* and the *how*:

```ts
const result = await env.query("File a Linear ticket for the failing test and add a TODO.");

linear.tools.create_issue.toBeCalled(1);
expect(result.files.modified).toContain("src/api/checkout.ts");
```

### Asserting on the SDK trace

**`trace`** is one JSON line per SDK stream event in order — useful for debugging stalls or verifying the agent reached a particular subagent / tool phase. Each entry has at least **`type`** and may carry **`subtype`**.

```ts
const result = await env.query("Ship the fix.");

const types = result.trace.map((line) => JSON.parse(line).type);
expect(types).toContain("assistant");
expect(types.at(-1)).toBe("result");

// Substring debugging when something looks off:
console.error(result.trace.join("\n"));
```

### Function changes

**`functions.added`** / **`functions.modified`** are part of the stable shape for upcoming AST-level diffing. They are empty in the current harness; assert on them only when you want your test to track that work landing.

## 4. Mocking built-in tools

Use **`claudeBuiltins()`** to swap Claude Code's built-in tools (`Read`, `Write`, `Edit`, `Bash`, `WebFetch`, …) per test. Unmocked tools still execute normally — see [Built-in tools](./builtin-tools.md) for the full reference.

### Mock a single tool, let the rest run

```ts
import { afterEach, expect, test } from "vitest";
import { TestAI, createProject, claudeBuiltins } from "@testingai/testai";

const builtins = claudeBuiltins();
afterEach(() => builtins.resetAll());

test("fetches a URL without leaving the test process", async () => {
  builtins.tools.WebFetch.mockReturnValue("<html><h1>stub</h1></html>");

  const env = await TestAI.createTestingEnv({
    project: createProject("./app"),
    builtins,
  });

  await env.query("Fetch https://example.com and summarize the h1.");
  builtins.tools.WebFetch.toBeCalled(1);
  expect(builtins.tools.WebFetch.calls[0][0]).toMatchObject({
    url: "https://example.com",
  });

  await env.dispose();
});
```

### Branch the mock on the input

```ts
const builtins = claudeBuiltins();

builtins.tools.Bash.mockImplementation(({ command }: { command: string }) => {
  if (command.startsWith("npm test")) {
    return { stdout: "1 passing", stderr: "", exit_code: 0 };
  }
  if (command.startsWith("npm run lint")) {
    return { stdout: "", stderr: "0 errors", exit_code: 0 };
  }
  return { stdout: "", stderr: "unknown", exit_code: 1 };
});

const env = await TestAI.createTestingEnv({
  project: createProject("./app"),
  builtins,
});

await env.query("Run tests and lint, summarize results.");
builtins.tools.Bash.toBeCalled(2);
```

### Assert on real tool calls without mocking

Even when you don't replace the implementation, every invocation of a registered tool name is recorded — useful for "did the agent touch the right file?" assertions while letting the real tool run.

```ts
const builtins = claudeBuiltins();
const env = await TestAI.createTestingEnv({
  project: createProject("./app"),
  builtins,
});

await env.query("Open src/index.ts.");
builtins.tools.Read.toBeCalled(1);
expect(builtins.tools.Read.calls[0][0]).toMatchObject({
  file_path: expect.stringMatching(/src\/index\.ts$/),
});
```

### Empty placeholder from `project.query`

**`project.query()`** (on the **`TestProject`** handle, not on **`env`**) returns **`emptyQueryResult()`** — useful as a fixture in unit tests that should not hit the SDK at all.

```ts
import { emptyQueryResult } from "@testingai/testai";

const stub = emptyQueryResult();
expect(stub.response).toBe("");
expect(stub.files.added).toEqual([]);
```
