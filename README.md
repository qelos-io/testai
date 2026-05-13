# @qelos/testai

TypeScript testing helpers for AI-related developer artifacts: agent skills, MCP servers, tools, and similar integrations. The library is meant to be **consumable from any test runner** (Jest, Vitest, Node’s built-in [`node:test`](https://nodejs.org/api/test.html), etc.); this repo’s own tests use Node’s native runner.

> **Status:** early scaffolding. Public API and docs will grow in follow-up work.

## Requirements

- **Node.js** ≥ 20

## Install

```bash
npm install @qelos/testai
```

## Development

| Script        | Description                                      |
| ------------- | ------------------------------------------------ |
| `npm run build`   | Compile `src/` to `dist/` (declaration + source maps). |
| `npm test`        | Run tests under `test/` with `node:test` + `tsx`.  |
| `npm run lint`    | ESLint over the repo.                            |
| `npm run typecheck` | `tsc --noEmit` (library + tests).              |

## License

MIT
