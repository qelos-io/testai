export type ClaudeCodeModel = "auto" | (string & {});

export interface ClaudeCodeOptions {
  /** Defaults to the `CLAUDE_MODEL` environment variable when set, otherwise `"auto"`. */
  model?: ClaudeCodeModel;
  /**
   * API token; when omitted, implementations should read `TESTAI_CLAUDE_TOKEN`
   * from the environment (wired when the harness is implemented).
   */
  token?: string;
}

export interface ClaudeCodeAgent {
  readonly kind: "claude-code";
  readonly options: ClaudeCodeOptions;
}

/** Agent discriminated union; extend with more `kind`s later. */
export type Agent = ClaudeCodeAgent;

export type AgentKind = Agent["kind"];
