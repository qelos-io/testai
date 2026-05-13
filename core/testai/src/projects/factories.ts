import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { emptyQueryResult } from "../query-result.js";
import {
  WORKSPACE_PROJECT_KIND,
  type CreateProjectOptions,
  type TestProject,
} from "./types.js";

/** Path string (existing checkout) or full options. */
export type CreateProjectInput = string | CreateProjectOptions;

function normalizeInput(input: CreateProjectInput): CreateProjectOptions {
  if (typeof input === "string") {
    return { cwd: input, kind: WORKSPACE_PROJECT_KIND };
  }
  return {
    cwd: input.cwd,
    label: input.label,
    kind: input.kind ?? WORKSPACE_PROJECT_KIND,
  };
}

function makeProject(opts: CreateProjectOptions): TestProject {
  const kind = opts.kind ?? WORKSPACE_PROJECT_KIND;
  return {
    kind,
    cwd: opts.cwd,
    async query(prompt: string) {
      void prompt;
      return emptyQueryResult();
    },
  };
}

/**
 * Point the harness at an existing directory on disk (`cwd` is the checkout root).
 */
export function createProject(input: CreateProjectInput): TestProject {
  return makeProject(normalizeInput(input));
}

export interface CreatePresetProjectOptions {
  /** Stack id (e.g. `nuxt`, `react`); used for harness layout rules. */
  kind: string;
}

/**
 * Materialize a fresh working copy of a preset template and return its handle.
 * Today this only allocates a temp directory; a future version will clone the
 * bundled scaffold, inject skills/agents/commands, and return the same shape.
 */
export function createPresetProject(
  options: CreatePresetProjectOptions,
): TestProject {
  const prefix = join(tmpdir(), `testai-${options.kind}-`);
  const cwd = mkdtempSync(prefix);
  return makeProject({ cwd, kind: options.kind });
}
