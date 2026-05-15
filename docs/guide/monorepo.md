---
description: TestAI npm workspaces layout—core, mcp-*, pkg-* packages, docs site at testingai.ai, and publishing notes.
---

# Monorepo layout

The GitHub repository is a **npm workspaces** monorepo. Paths below are relative to the repo root.

| Area | Path pattern | Packages |
|------|----------------|----------|
| **Core** | `core/*` | **`@testingai/testai`** — `TestAI`, `createProject`, `createPresetProject`, agents, **`createMcp`**, **`@testingai/testai/mcp`**. |
| **MCP** | `mcp/*` | **`@testingai/mcp-datadog`**, **`@testingai/mcp-slack`**, **`@testingai/mcp-figma`**, **`@testingai/mcp-linear`** — vendor-aligned stub catalogs. |
| **Presets** | `projects/*` | **`@testingai/pkg-react`**, **`@testingai/pkg-nuxt`**, **`@testingai/pkg-fastapi`**, … |

## Documentation site

This VitePress site lives under **`docs/`** (package **`@testingai/docs`**, private). It is published at **[https://testingai.ai](https://testingai.ai)**. Run **`npm run docs:dev`** from the repo root after installing dependencies.

## Publishing

Core and MCP packages declare **`repository`**, **`bugs`**, and **`homepage`** metadata in their **`package.json`** files for npm and GitHub linking.
