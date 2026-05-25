# Project conventions

## Docs accompany features

Every new feature MUST ship with documentation in `docs/guide/` that includes a runnable example.

- Add or update the relevant page under `docs/guide/` (e.g. `agents.md`, `mcp-stubs.md`, `testing-environment.md`) in the same change that introduces the feature.
- If the feature doesn't fit an existing page, create a new one and register it in `docs/.vitepress/config.ts`.
- Each documented feature needs at least one minimal, copy-pasteable code example showing real usage — not just an API signature.
- A feature without docs is incomplete; don't mark the task done until the docs entry exists.
