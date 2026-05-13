export interface FileChangeReport {
  readonly added: readonly string[];
  readonly modified: readonly string[];
  readonly removed: readonly string[];
}

export interface FunctionChangeReport {
  readonly modified: readonly string[];
  readonly added: readonly string[];
}

/** One JSON line per SDK stream event (see {@link QueryResult.trace}). */
export type QueryTraceLine = string;

export interface QueryResult {
  readonly files: FileChangeReport;
  readonly functions: FunctionChangeReport;
  /**
   * Final assistant-facing text from the agent run (from the SDK success `result` payload).
   * Empty when no model turn completed (e.g. placeholder `project.query`).
   */
  readonly response: string;
  /**
   * JSON-encoded summary per SDK message, in stream order. For substring debugging,
   * use {@link QueryResult.response} or `trace.join("\\n")`.
   */
  readonly trace: readonly QueryTraceLine[];
}

export function emptyQueryResult(): QueryResult {
  return {
    files: { added: [], modified: [], removed: [] },
    functions: { modified: [], added: [] },
    response: "",
    trace: [],
  };
}
