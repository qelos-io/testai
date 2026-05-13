# @testingai/testai (monorepo)

TypeScript testing helpers for AI-related developer artifacts: agents, projects, skills, and harness composition. **`@testingai/testai`** is the core library (including **`createMcp`**, **`defineMcpStub`**, and **`createMockCallable`** under the `@testingai/testai/mcp` entry). **`@testingai/mcp-*`** packages ship call-tracking stubs aligned with popular hosted MCP catalogs (Datadog, Slack, Figma, Linear).

The harness will clone each preset into an isolated working tree, sync skills/agents/commands into agent-specific locations (Claude Code, Cursor, Windsurf, …), then expose `project.query(...)`. Today, preset factories allocate a temp directory and return the same `TestProject` handle shape; cloning and file layout are still TODO.

## Requirements

- **Node.js** ≥ 20

## Repo layout

| Path | Packages |
|------|-----------|
| `core/` | `@testingai/testai` — `TestAI.createTestingEnv`, `createProject`, `createPresetProject`, agents, **`createMcp` / `@testingai/testai/mcp`**. |
| `mcp/` | `@testingai/mcp-datadog`, `@testingai/mcp-slack`, `@testingai/mcp-figma`, `@testingai/mcp-linear` — one package per vendor; each exports a ready-made `McpServerStub` (e.g. `datadog`, `slack`) whose `.tools` mirror that server’s tool names. |
| `projects/` | `@testingai/pkg-react`, `@testingai/pkg-nuxt`, `@testingai/pkg-fastapi`, … |

### MCP stub sources

- **Datadog** — tool names from [Datadog MCP Server tools](https://docs.datadoghq.com/bits_ai/mcp_server/tools/) (full catalog in `DATADOG_MCP_TOOLS`).
- **Slack** — tool names aligned with [Slack MCP server](https://docs.slack.dev/ai/mcp-server/) / [Developing with Slack MCP](https://docs.slack.dev/ai/slack-mcp-server/developing) (see `SLACK_MCP_TOOLS` in package).
- **Figma** — [Tools and prompts](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/) (`FIGMA_MCP_TOOLS`).
- **Linear** — common Linear MCP tool set (`LINEAR_MCP_TOOLS`); extend as the official catalog evolves.

## Install

```bash
npm install @testingai/testai
npm install @testingai/mcp-datadog
```

## Usage

```ts
import {
  TestAI,
  createProject,
  createMcp,
  createMockCallable,
} from "@testingai/testai";
import { datadog } from "@testingai/mcp-datadog";
import { slack } from "@testingai/mcp-slack";
import { nuxtProject } from "@testingai/pkg-nuxt";

const custom = createMcp({
  id: "my-server",
  tools: { ping: createMockCallable("my-server.ping") },
});

await TestAI.createTestingEnv({
  project: createProject("./my-demo-project"),
  mcp: [datadog, slack, custom],
});

await TestAI.createTestingEnv({ project: nuxtProject() });
```

## Development (repo root)

| Script | Description |
|--------|-------------|
| `npm run build` | Builds `testai`, then all `mcp-*`, then all `pkg-*`. |
| `npm test` | Same bootstrap build, then each workspace `test`. |
| `npm run lint` | ESLint over `core/`, `mcp/`, `projects/`. |
| `npm run typecheck` | Builds `testai` + `mcp-*`, then `typecheck` in every workspace. |

## License

MIT
