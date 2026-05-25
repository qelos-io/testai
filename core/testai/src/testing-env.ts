import { claudeCode } from "./agents/claude-code.js";
import type { Agent } from "./agents/types.js";
import {
  isRetryableHarnessQueryError,
  runClaudeHarnessQuery,
} from "./harness-agent-query.js";
import {
  isTestaiManagedTempCwd,
  materializeClaudeProjectLayout,
} from "./materialize-claude-layout.js";
import type { McpServerStub } from "./mcp/types.js";
import type { TestProject } from "./projects/types.js";
import type { QueryResult } from "./query-result.js";

export interface CreateTestingEnvOptions {
  /** Defaults to `claudeCode()` when omitted. */
  agent?: Agent;
  project: TestProject;
  /**
   * Abort the Claude Agent SDK `query()` after this many milliseconds and throw a diagnostic
   * error. When omitted, uses non-zero `TESTAI_HARNESS_QUERY_TIMEOUT_MS` if set in the environment.
   */
  queryTimeoutMs?: number;
  /**
   * Maximum attempts for {@link TestingEnv.query} when the harness hits a timeout/abort or a
   * transient network failure. Defaults to `3`.
   */
  queryMaxAttempts?: number;
  skills?: readonly unknown[];
  mcp?: readonly McpServerStub[];
  /**
   * Mockable stub for Claude Code's built-in tools (`Read`, `Write`, `Bash`,
   * `WebFetch`, …). Build with `claudeBuiltins()`; tools without a
   * `mockImplementation` pass through to the real tool. The harness wires the
   * stub through a PreToolUse hook for tool-result substitution.
   */
  builtins?: McpServerStub;
  /**
   * Subagent markdown specs `{ name, content }` written to `.claude/agents/<name>.md`.
   * Harness {@link Agent} values (`kind: "claude-code"`) are ignored for layout.
   */
  agents?: readonly unknown[];
  /**
   * Markdown bodies written to `.claude/commands/<slug>.md` (slug from first line or `command-{i}`).
   */
  commands?: readonly string[];
  /**
   * When true, writes `.claude/skills`, `.claude/agents`, and `.claude/commands` under `project.cwd`.
   * When omitted, layout is written automatically only for preset temp dirs (`testai-*` under `os.tmpdir()`).
   */
  materializeLayout?: boolean;
}

export interface TestingEnv {
  readonly agent: Agent;
  readonly project: TestProject;
  readonly mcp: readonly McpServerStub[];
  dispose(): Promise<void>;
  query(prompt: string): Promise<QueryResult>;
}

function defaultAgent(): Agent {
  return claudeCode();
}

/**
 * Compose agent, workspace, MCP stubs, and {@link TestingEnv.query} backed by the Claude Agent SDK.
 */
async function createTestingEnv(
  options: CreateTestingEnvOptions,
): Promise<TestingEnv> {
  const agent = options.agent ?? defaultAgent();
  const mcp = options.mcp ?? [];
  const queryMaxAttempts =
    options.queryMaxAttempts === undefined ? 3 : options.queryMaxAttempts;
  if (
    !Number.isInteger(queryMaxAttempts) ||
    !Number.isFinite(queryMaxAttempts) ||
    queryMaxAttempts < 1
  ) {
    throw new Error(
      "CreateTestingEnvOptions.queryMaxAttempts must be a positive integer.",
    );
  }

  const hasLayoutItems =
    (options.skills?.length ?? 0) > 0 ||
    (options.agents?.length ?? 0) > 0 ||
    (options.commands?.length ?? 0) > 0;

  const materialize =
    options.materializeLayout ??
    (hasLayoutItems ? isTestaiManagedTempCwd(options.project.cwd) : false);

  if (hasLayoutItems && !materialize) {
    throw new Error(
      "CreateTestingEnvOptions: skills, agents, or commands require materializeLayout: true, or use a preset temp project cwd (directory name testai-* under os.tmpdir()).",
    );
  }

  let skillsForHarness = options.skills;
  if (hasLayoutItems && materialize) {
    const { skills } = await materializeClaudeProjectLayout({
      cwd: options.project.cwd,
      skills: options.skills,
      agents: options.agents,
      commands: options.commands,
    });
    if (skills !== undefined) {
      skillsForHarness = skills;
    }
  }

  return {
    agent,
    project: options.project,
    mcp,
    async dispose() {
      /* no-op until resources are owned */
    },
    async query(prompt: string): Promise<QueryResult> {
      if (agent.kind !== "claude-code") {
        throw new Error(
          `Unsupported agent kind for harness query: ${String(agent.kind)}`,
        );
      }
      let lastErr: unknown;
      for (let attempt = 1; attempt <= queryMaxAttempts; attempt++) {
        try {
          return await runClaudeHarnessQuery({
            agent,
            cwd: options.project.cwd,
            mcp,
            builtins: options.builtins,
            skills: skillsForHarness,
            prompt,
            queryTimeoutMs: options.queryTimeoutMs,
          });
        } catch (err) {
          lastErr = err;
          const retry =
            attempt < queryMaxAttempts && isRetryableHarnessQueryError(err);
          if (!retry) throw err;
        }
      }
      throw lastErr;
    },
  };
}

export const TestAI = {
  createTestingEnv,
} as const;
