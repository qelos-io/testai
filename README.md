<p align="center">
  <img src="docs/public/logo.png" alt="TestAI" width="280">
</p>

<p align="center">
  <a href="https://github.com/qelos-io/testai/actions/workflows/ci.yml"><img src="https://github.com/qelos-io/testai/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://www.npmjs.com/package/@testingai/testai"><img src="https://img.shields.io/npm/v/@testingai/testai" alt="npm version"></a>
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/node/v/@testingai/testai" alt="Node"></a>
  <a href="https://testingai.ai"><img src="https://img.shields.io/badge/docs-testingai.ai-004A7C" alt="Docs"></a>
</p>

TypeScript testing helpers for AI-native codebases: compose **agents**, **workspace fixtures**, and **MCP stubs** in one harness — framework-agnostic (Vitest, Jest, Node test runner, …).

**Documentation:** [https://testingai.ai](https://testingai.ai)

## What you get

| Layer | Packages | Role |
|-------|----------|------|
| **Core** | [`@testingai/testai`](https://testingai.ai/guide/installation) | `TestAI.createTestingEnv`, `createProject`, agents, `createMcp` / `@testingai/testai/mcp`. |
| **MCP stubs** | [`@testingai/mcp-*`](https://testingai.ai/guide/mcp-stubs) | Trackable mock MCP servers (Datadog, Slack, Figma, Linear) — assert which tools were invoked without live services. |
| **Presets** | [`@testingai/pkg-*`](https://testingai.ai/guide/preset-projects) | Stack fixtures (`pkg-react`, `pkg-nuxt`, `pkg-fastapi`, …) that return a fresh `TestProject` handle. |

The library is evolving: preset factories currently allocate temp directories and return a stable `TestProject` handle; full clone, skill sync, and harness execution are on the roadmap — the [public API](https://testingai.ai/guide/testing-environment) is already shaped for that future.

## Requirements

- **Node.js** ≥ 20

## Install

```bash
npm install @testingai/testai
npm install @testingai/mcp-datadog   # optional MCP stub
npm install @testingai/pkg-nuxt      # optional preset fixture
```

See [Installation](https://testingai.ai/guide/installation) for the full package list.

## Quick start

```ts
import { TestAI, createProject } from "@testingai/testai";
import { datadog } from "@testingai/mcp-datadog";
import { nuxtProject } from "@testingai/pkg-nuxt";

// Existing checkout on disk + MCP stubs
const env = await TestAI.createTestingEnv({
  project: createProject("./my-demo-project"),
  mcp: [datadog],
});

// Or a preset stack fixture
await TestAI.createTestingEnv({ project: nuxtProject() });

await env.dispose();
```

Walkthrough: [Getting started](https://testingai.ai/guide/getting-started) · [Testing environment](https://testingai.ai/guide/testing-environment) · [Vendor MCP stubs](https://testingai.ai/guide/mcp-stubs)

## Documentation

| Topic | Link |
|-------|------|
| Getting started | [testingai.ai/guide/getting-started](https://testingai.ai/guide/getting-started) |
| Installation | [testingai.ai/guide/installation](https://testingai.ai/guide/installation) |
| Testing environment | [testingai.ai/guide/testing-environment](https://testingai.ai/guide/testing-environment) |
| Projects & fixtures | [testingai.ai/guide/projects](https://testingai.ai/guide/projects) |
| Agents | [testingai.ai/guide/agents](https://testingai.ai/guide/agents) |
| MCP stubs | [testingai.ai/guide/mcp-stubs](https://testingai.ai/guide/mcp-stubs) |
| Preset projects | [testingai.ai/guide/preset-projects](https://testingai.ai/guide/preset-projects) |
| Monorepo layout | [testingai.ai/guide/monorepo](https://testingai.ai/guide/monorepo) |
| Development | [testingai.ai/guide/development](https://testingai.ai/guide/development) |

## Monorepo layout

| Path | Packages |
|------|----------|
| `core/` | `@testingai/testai` |
| `mcp/` | `@testingai/mcp-datadog`, `@testingai/mcp-slack`, `@testingai/mcp-figma`, `@testingai/mcp-linear` |
| `projects/` | `@testingai/pkg-react`, `@testingai/pkg-nuxt`, `@testingai/pkg-fastapi`, … |
| `docs/` | VitePress site — [testingai.ai](https://testingai.ai) |

## Development

Commands run from the **repo root**. Full reference: [Development](https://testingai.ai/guide/development).

| Script | Description |
|--------|-------------|
| `npm run build` | Builds `testai` → all `mcp-*` → all `pkg-*`. |
| `npm test` | Bootstrap build, then `test` in every workspace (including e2e). |
| `npm run test:packages` | Workspace tests only (no e2e). |
| `npm run lint` | ESLint over `core/`, `mcp/`, `projects/`, `e2e/`. |
| `npm run typecheck` | Builds `testai` + `mcp-*`, then `typecheck` everywhere. |
| `npm run check` | `lint` + `typecheck` + `test` + `build`. |
| `npm run docs:dev` | Local VitePress dev server for [docs/](docs/). |

## License

MIT
