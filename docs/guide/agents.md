---
description: Claude Code and other agent backends in TestAI—claudeCode(), env vars, and how agents attach to createTestingEnv.
---

# Agents

Agents describe **which product or CLI** backs a testing run (Claude Code today; more kinds later).

## Default: Claude Code

**`claudeCode(options?)`** returns a **`ClaudeCodeAgent`** with **`kind: "claude-code"`**. Options include **`model`**, defaulting to **`"auto"`**.

```ts
import { claudeCode, TESTAI_CLAUDE_TOKEN_ENV } from "@testingai/testai";
// or: import { claudeCode } from "@testingai/testai/agents";

const agent = claudeCode({ model: "auto" });
```

**`TESTAI_CLAUDE_TOKEN_ENV`** is the constant **`"TESTAI_CLAUDE_TOKEN"`** — the harness is expected to resolve tokens from that environment variable when execution is implemented; the core library only declares the shape today.

## Wiring in `createTestingEnv`

If you omit **`agent`**, **`createTestingEnv`** uses **`claudeCode()`** internally. Pass a custom **`Agent`** when you need explicit options or future agent kinds.

## Types

Relevant exports include **`Agent`**, **`AgentKind`**, **`ClaudeCodeAgent`**, **`ClaudeCodeModel`**, and **`ClaudeCodeOptions`** from **`@testingai/testai`** or **`@testingai/testai/agents`**.
