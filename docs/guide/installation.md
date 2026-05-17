---
description: "Install @testingai/testai, MCP stub packages, and preset project packages from npm—what to add for agents, mocks, and stack fixtures."
---

# Installation

TestAI is published as scoped npm packages from this monorepo. You only install what you need.

## Requirements

- **Node.js** ≥ 20

## Core library

The main entrypoint is **`@testingai/testai`**. It exposes `TestAI`, project factories, agents, and re-exports types used across the stack.

```bash
npm install @testingai/testai
```

## MCP vendor stubs (optional)

For tests that need fake MCP servers with trackable tool callables, add the **`@testingai/mcp-*`** packages you need (Datadog, Slack, Figma, Linear). **`createMcp`** and MCP types ship from **`@testingai/testai`**.

```bash
npm install @testingai/mcp-datadog
```

## Preset project packages (optional)

Each **`@testingai/pkg-*`** package exports a **zero-argument** factory that returns a fresh `TestProject` handle for that stack (React, Nuxt, FastAPI, …). Pick the stacks you exercise in CI or local tests.

```bash
npm install @testingai/pkg-nuxt
npm install @testingai/pkg-react
npm install @testingai/pkg-fastapi
npm install @testingai/pkg-golang
```

## Peer test runners

TestAI is plain TypeScript with async APIs — use **Vitest**, **Jest**, **node:test**, or any runner you prefer. No adapter package is required.

---

Next: [Getting started](./getting-started.md).
