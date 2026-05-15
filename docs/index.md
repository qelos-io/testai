---
layout: home
description: Compose agents, workspace fixtures, and MCP stubs in TypeScript for Vitest, Jest, Node test runner, BDD, and other runners—framework-agnostic test harnesses for AI-native codebases.

hero:
  name: TestAI
  text: Test harnesses for AI-native codebases
  tagline: Compose agents, workspace fixtures, and MCP stubs in TypeScript — framework-agnostic (Vitest, Jest, Node test runner, …).
  image:
    src: /logo-icon.png
    alt: TestAI
  actions:
    - theme: brand
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: Install packages
      link: /guide/installation

features:
  - icon: 🔌
    title: MCP stubs
    details: Trackable mock MCP servers (Datadog, Slack, Figma, Linear) so tests can assert which tools were invoked — without live services.
  - icon: 📁
    title: Projects & presets
    details: Point at an existing checkout with createProject, or spin up stack fixtures via @testingai/pkg-react, pkg-nuxt, pkg-fastapi, and friends.
  - icon: 🤖
    title: Agent wiring
    details: Declare Claude Code and other agent backends on the same TestingEnv shape the real runner will consume later.
  - icon: 🧩
    title: Nest-style composition
    details: TestAI.createTestingEnv bundles project + optional MCP + optional custom agent — one entrypoint for integration-style tests.

---

<div class="home-badges">
  <a href="https://github.com/qelos-io/testai/actions/workflows/ci.yml"><img src="https://github.com/qelos-io/testai/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://www.npmjs.com/package/@testingai/testai"><img src="https://img.shields.io/npm/v/@testingai/testai" alt="npm version"></a>
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/node/v/@testingai/testai" alt="Node"></a>
  <a href="https://github.com/qelos-io/testai"><img src="https://img.shields.io/github/stars/qelos-io/testai?style=social" alt="GitHub stars"></a>
</div>

<div class="vp-doc__container home-note" style="max-width: 960px; margin: 2rem auto 4rem; padding: 0 24px; text-align: center;">
  <p style="color: var(--vp-c-text-2); font-size: 1.05rem; line-height: 1.7;">
    The library is evolving: preset factories currently allocate temp directories and return a stable <code>TestProject</code> handle; full clone, skill sync, and harness execution are on the roadmap — the public API is already shaped for that future.
    <a href="https://github.com/qelos-io/testai" style="display: inline-block; margin-top: 0.75rem;">Source on GitHub →</a>
  </p>
</div>
