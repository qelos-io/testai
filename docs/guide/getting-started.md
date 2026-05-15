---
description: Compose a testing environment with a project on disk and optional MCP stubs—the smallest useful TestAI patterns in TypeScript.
---

# Getting started

This page walks through the smallest useful patterns: compose a **testing environment** with a **project** and optional **MCP stubs**.

## 1. Existing workspace on disk

Use **`createProject`** when the code under test already lives in a directory (for example a clone your test prepared).

```ts
import { TestAI, createProject } from "@testingai/testai";

const env = await TestAI.createTestingEnv({
  project: createProject("./my-demo-project"),
});

// env.agent — default Claude Code agent unless you override
// env.project — TestProject with .cwd and .query(...)
// env.mcp — array of stubs you passed (or empty)

await env.dispose();
```

`project.query(prompt)` is part of the stable handle shape; today it returns an empty placeholder result until the harness implements real queries.

## 2. Add MCP stubs

Pass **`mcp`** as an array of stub servers from **`@testingai/mcp-*`** packages (for example **`@testingai/mcp-datadog`**). Each stub exposes an `id` and a map of **mock callables** you can assert on in tests.

```ts
import { TestAI, createProject } from "@testingai/testai";
import { datadog } from "@testingai/mcp-datadog";

const env = await TestAI.createTestingEnv({
  project: createProject("./my-demo-project"),
  mcp: [datadog],
});

await env.dispose();
```

See [Vendor MCP stubs](./mcp-stubs.md) for packages and tool catalogs.

## 3. Preset stack fixture

When you do not have a fixed path, use a **`pkg-*`** factory. It materializes a fresh directory tagged with a **stack kind** (used later for layout rules).

```ts
import { TestAI } from "@testingai/testai";
import { nuxtProject } from "@testingai/pkg-nuxt";

const env = await TestAI.createTestingEnv({
  project: nuxtProject(),
});

await env.dispose();
```

See [Preset projects](./preset-projects.md) for all packages.

## 4. Custom agent

Omit **`agent`** to get the default **`claudeCode()`** profile, or pass your own **`Agent`** from **`@testingai/testai/agents`**.

```ts
import { TestAI, createProject, claudeCode } from "@testingai/testai";

const env = await TestAI.createTestingEnv({
  agent: claudeCode({ model: "auto" }),
  project: createProject("./app"),
});
```

Details: [Agents](./agents.md).

---

From here, read [Testing environment](./testing-environment.md) and [Projects](./projects.md) for the full option surface.
