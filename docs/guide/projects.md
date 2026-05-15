---
description: createProject, createPresetProject, and TestProject—cwd, stack kind, and query entrypoints for TestAI workspace fixtures.
---

# Projects & fixtures

A **`TestProject`** is the handle your tests and harness use for **cwd**, **stack kind**, and **query** entrypoints.

## `createProject` — existing checkout

**`createProject`** accepts either a **path string** (repository root) or an options object:

```ts
import { createProject } from "@testingai/testai";

createProject("./path/to/repo");
createProject({ cwd: "./path/to/repo", label: "e2e", kind: "workspace" });
```

The default **`kind`** is the workspace project kind exported as **`WORKSPACE_PROJECT_KIND`**. Use **`label`** for logging or snapshots when you have several projects in one test.

## `createPresetProject` — temp materialization

Lower-level API used by **`@testingai/pkg-*`** packages: allocates a **temporary directory** whose name is prefixed with **`testai-{kind}-`**, and returns the same **`TestProject`** shape.

```ts
import { createPresetProject } from "@testingai/testai";

const project = createPresetProject({ kind: "nuxt" });
```

Bundled scaffold clone, skill sync, and agent-specific layout are **not implemented yet**; the API is already aligned with that future behavior.

## `TestProject.query`

**`query(prompt: string)`** returns a **`QueryResult`** (currently an **empty** placeholder via **`emptyQueryResult()`**). Tests should depend on the **presence** of **`query`** and its return type, not on real LLM output, until the harness lands.

## Subpath exports

Types and helpers also surface from:

- **`@testingai/testai/projects`** — project module entry.
