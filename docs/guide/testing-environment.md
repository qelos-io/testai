---
description: TestAI.createTestingEnv options—project, agent, mcp stubs, skills, commands, and multi-agent fields for composing a test harness.
---

# Testing environment

**`TestAI.createTestingEnv`** is the NestJS-style composition root: you pass a **`project`**, and optionally **`agent`**, **`mcp`**, **`skills`**, **`commands`**, or multiple **`agents`** (reserved).

## `CreateTestingEnvOptions`

| Field | Description |
|--------|--------------|
| **`project`** | Required. A **`TestProject`** from `createProject`, `createPresetProject`, or a `pkg-*` factory. |
| **`agent`** | Optional. Defaults to **`claudeCode()`** when omitted. |
| **`mcp`** | Optional. Readonly list of **`McpServerStub`** instances (typically from **`@testingai/mcp-datadog`**, **`@testingai/mcp-slack`**, …). Defaults to `[]`. |
| **`skills`** | Optional. Reserved for skill fixtures (semantics TBD). |
| **`commands`** | Optional. Command allowlist / harness fixtures (semantics TBD). |
| **`agents`** | Optional. Reserved for multi-agent scenarios. |

## `TestingEnv`

The resolved value includes:

- **`agent`** — the active **`Agent`** handle.
- **`project`** — the **`TestProject`** you passed through.
- **`mcp`** — the readonly list of MCP stubs.
- **`dispose()`** — async cleanup; today a no-op until the harness owns temp resources.

Call **`dispose()`** when your test finishes so future versions can tear down clones and processes without leaking.

## Design note

The current implementation **validates wiring** and returns stable handles. Swapping in a real runner (Claude Code, Cursor, Windsurf, …) should not require changing how tests construct **`CreateTestingEnvOptions`**.
