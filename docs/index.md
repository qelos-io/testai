---
layout: home

hero:
  name: TestAI
  text: Test harnesses for AI-native codebases
  tagline: Compose agents, workspace fixtures, and MCP stubs in TypeScript — framework-agnostic (Vitest, Jest, Node test runner, …).
  image:
    src: /logo.svg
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
    details: Trackable mock MCP servers (Atlassian, Exa, GitHub, Chrome DevTools, …) so tests can assert which tools were invoked — without live services.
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

<div class="vp-doc__container" style="max-width: 960px; margin: 2rem auto 4rem; padding: 0 24px; text-align: center;">
  <p style="color: var(--vp-c-text-2); font-size: 1.05rem; line-height: 1.7;">
    The library is evolving: preset factories currently allocate temp directories and return a stable <code>TestProject</code> handle; full clone, skill sync, and harness execution are on the roadmap — the public API is already shaped for that future.
    <a href="https://github.com/qelos-io/testai" style="display: inline-block; margin-top: 0.75rem;">Source on GitHub →</a>
  </p>
</div>
