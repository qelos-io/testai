---
description: "@testingai/pkg-react, pkg-nuxt, pkg-fastapi, pkg-golang—preset TestProject factories for React, Nuxt, FastAPI, and Go fixtures without passing cwd."
---

# Preset projects (`@testingai/pkg-*`)

**Preset** packages ship **zero-argument factories** that return a **`TestProject`** for a given stack. They wrap **`createPresetProject({ kind })`** so your tests do not pass **`cwd`** in the public API.

## Available packages

| Package | Factory | Preset `kind` |
|---------|---------|----------------|
| **`@testingai/pkg-react`** | **`reactProject()`** | `react` |
| **`@testingai/pkg-nuxt`** | **`nuxtProject()`** | `nuxt` |
| **`@testingai/pkg-fastapi`** | **`fastapiProject()`** | `fastapi` |
| **`@testingai/pkg-golang`** | **`golangProject()`** | `golang` |

Each package re-exports common project types (**`TestProject`**, **`CreateProjectOptions`**, …) from **`@testingai/testai`** for convenience.

## Example

```ts
import { TestAI } from "@testingai/testai";
import { reactProject } from "@testingai/pkg-react";

const env = await TestAI.createTestingEnv({
  project: reactProject(),
});

console.log(env.project.cwd, env.project.kind);

await env.dispose();
```

## Roadmap

The README describes the target behavior: **clone each preset into an isolated working tree**, sync **skills / agents / commands** into agent-specific locations (Claude Code, Cursor, Windsurf, …), then expose **`project.query`**. Today factories allocate a **temp directory** only; cloning and file layout are **TODO** — but **`kind`** is already set for harness rules when they arrive.
