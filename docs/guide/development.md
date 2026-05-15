---
description: Root npm scripts for build, test, lint, typecheck, docs—how to run and ship the TestAI monorepo locally.
---

# Development

Commands are defined at the **workspace root** `package.json`.

| Script | What it does |
|--------|----------------|
| **`npm run build`** | Builds **`testai`** → all **`mcp-*`** → all **`pkg-*`** workspaces (order matters for dependents). |
| **`npm test`** | Runs the same bootstrap **build**, then **`test`** in every workspace that defines it. |
| **`npm run lint`** | ESLint over **`core/`**, **`mcp/`**, **`projects/`**. |
| **`npm run typecheck`** | Builds **`testai`** + **`mcp-*`**, then **`typecheck`** everywhere **`--if-present`**. |
| **`npm run check`** | **`lint`** + **`typecheck`** + **`test`** + **`build`**. |
| **`npm run docs:dev`** | Starts the VitePress dev server for this documentation. |
| **`npm run docs:build`** | Static production build to **`docs/.vitepress/dist`**. |

## Docs locally

```bash
npm install
npm run docs:dev
```

Open the URL printed in the terminal (typically `http://localhost:5173`).

## Contributing

When you change public APIs, update the matching page under **`docs/guide/`** and smoke the docs build with **`npm run docs:build`**.
