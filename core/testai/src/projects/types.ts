import type { QueryResult } from "../query-result.js";

/** Harness uses `kind` to pick agent layout rules (skills dirs, etc.). */
export type ProjectKind = string;

export const WORKSPACE_PROJECT_KIND = "workspace";

export interface CreateProjectOptions {
  cwd: string;
  /** Optional human-readable label for logs/assertions. */
  label?: string;
  /**
   * Template / stack id (`workspace` = existing checkout only).
   * Preset packages (`@testingai/pkg-*`) set a fixed kind (e.g. `nuxt`, `react`).
   */
  kind?: ProjectKind;
}

export interface TestProject {
  readonly kind: ProjectKind;
  readonly cwd: string;
  /**
   * Drive the harnessed agent against this workspace (stub returns a structured
   * placeholder until the runner exists).
   */
  query(prompt: string): Promise<QueryResult>;
}
