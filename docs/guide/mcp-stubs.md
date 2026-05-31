---
description: Mock MCP servers for tests—Datadog, Slack, Figma, Linear, Browserbase stubs, tool catalogs, and asserting which tools were invoked without network I/O.
---

# Vendor MCP stubs

**`createMcp`**, **`defineMcpStub`**, **`createMockCallable`**, and MCP types live in **`@testingai/testai`** (and the **`@testingai/testai/mcp`** export). Each **`@testingai/mcp-*`** package ships a ready-made **`McpServerStub`** whose **`tools`** keys mirror that vendor’s MCP tool catalog (call-tracking only — no network I/O).

## Packages

| Package | Export | Server `id` | Catalog |
|---------|--------|-------------|-----------|
| **`@testingai/mcp-datadog`** | **`datadog`** | `datadog` | `DATADOG_MCP_TOOLS` — [Datadog MCP tools](https://docs.datadoghq.com/bits_ai/mcp_server/tools/) |
| **`@testingai/mcp-slack`** | **`slack`** | `slack` | `SLACK_MCP_TOOLS` — [Slack MCP](https://docs.slack.dev/ai/mcp-server/) |
| **`@testingai/mcp-figma`** | **`figma`** | `figma` | `FIGMA_MCP_TOOLS` — [Figma tools & prompts](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/) |
| **`@testingai/mcp-linear`** | **`linear`** | `linear` | `LINEAR_MCP_TOOLS` — common Linear MCP surface |
| **`@testingai/mcp-browserbase`** | **`browserbase`** | `browserbase` | `BROWSERBASE_MCP_TOOLS` — [Browserbase MCP tools](https://github.com/browserbase/mcp-server-browserbase#tools) |

## Usage with `TestAI`

```ts
import { TestAI, createProject } from "@testingai/testai";
import { datadog } from "@testingai/mcp-datadog";
import { slack } from "@testingai/mcp-slack";

const env = await TestAI.createTestingEnv({
  project: createProject("./app"),
  mcp: [datadog, slack],
});

datadog.tools.search_datadog_logs("service:api");
datadog.tools.search_datadog_logs.toBeCalled(1);

await env.dispose();
```

## Stub behavior (`mockImplementation`, return values)

Each tool is a **`MockCallable`**: you can assert with **`.callCount`**, **`.calls`**, **`.toBeCalled(n)`**, and **`.reset()`**.

- **`stub.resetAll()`** — resets **every** tool on that MCP server in one call (same as per-tool **`reset()`** on each slot: clears call history, **`mockImplementation`**, and **`mockReturnValue`**). Use this between tests or examples when the stub is module-singleton state (e.g. **`figma`** from **`@testingai/mcp-figma`**).
- **`mockImplementation(fn)`** / **`mockReturnValue(value)`** — set what the stub returns when the agent invokes the tool. The harness forwards that value to the model (JSON text by default, or pass through an object that already has MCP **`content`**).
- **Direct assignment** — **`stub.tools.some_tool = (args) => ({ ... })`** is supported at **runtime** via a Proxy (the underlying mock object stays the same so assertions keep working). TypeScript’s index signature cannot type plain-function assignment; prefer **`mockImplementation`** in TS, or cast **`stub.tools as Record<string, unknown>`** if you want assignment style.

## Custom MCP with `createMcp`

Use **`createMcp`** from **`@testingai/testai`** when you need an ad-hoc stub server with a custom tool map (see types **`CreateMcpOptions`**, **`McpServerStub`**, **`McpToolMap`**, **`MockCallable`**).

## Relationship to `@testingai/testai`

**`TestAI.createTestingEnv`** types the **`mcp`** option as **`readonly McpServerStub[]`**. Vendor packages implement that shape using **`defineMcpStub`** from **`@testingai/testai/mcp`**.
