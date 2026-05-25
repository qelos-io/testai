import {
  AbortError,
  createSdkMcpServer,
  query,
  tool,
  type HookCallback,
  type Options,
  type SDKFilesPersistedEvent,
  type SDKMessage,
  type SDKResultSuccess,
} from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";

import {
  ANTHROPIC_API_KEY_ENV,
  ANTHROPIC_BASE_URL_ENV,
  applyThirdPartyAnthropicGatewayEnv,
  isThirdPartyAnthropicApiBaseUrl,
  resolveClaudeToken,
  resolveEffectiveClaudeModelForQuery,
  TESTAI_CLAUDE_TOKEN_ENV,
  TESTAI_HARNESS_QUERY_TIMEOUT_MS_ENV,
} from "./agents/claude-code.js";
import type { ClaudeCodeAgent } from "./agents/types.js";
import {
  buildBuiltinPreToolUseHook,
  type PreToolUseHookInputLike,
} from "./builtins/pretooluse-hook.js";
import {
  classifyPersistedFiles,
  snapshotFiles,
} from "./harness-fs-snapshot.js";
import {
  commitHarnessGitBaseline,
  mergeFileChangeReports,
  readHarnessGitFileChanges,
} from "./harness-git-worktree.js";
import { isTestaiManagedTempCwd } from "./materialize-claude-layout.js";
import type { McpServerStub } from "./mcp/types.js";
import type { FileChangeReport, QueryResult } from "./query-result.js";

function isFilesPersisted(msg: SDKMessage): msg is SDKFilesPersistedEvent {
  return (
    msg.type === "system" &&
    "subtype" in msg &&
    (msg as { subtype?: string }).subtype === "files_persisted"
  );
}

type SdkTraceSummary = {
  readonly type: string;
  readonly subtype?: string;
};

function summarizeSdkMessage(msg: SDKMessage): SdkTraceSummary {
  if (msg.type === "system" && "subtype" in msg) {
    return {
      type: msg.type,
      subtype: (msg as { subtype: string }).subtype,
    };
  }
  if (msg.type === "result") {
    return {
      type: msg.type,
      subtype: (msg as { subtype: string }).subtype,
    };
  }
  return { type: msg.type };
}

function encodeSdkTraceLine(msg: SDKMessage): string {
  return JSON.stringify(summarizeSdkMessage(msg));
}

function partitionSkills(skills: readonly unknown[] | undefined): {
  readonly promptPrefix: string;
  readonly sdkSkillNames: string[] | undefined;
} {
  if (!skills?.length) {
    return { promptPrefix: "", sdkSkillNames: undefined };
  }
  const allStrings = skills.every(
    (s) => typeof s === "string" && s.trim().length > 0,
  );
  if (allStrings) {
    return { promptPrefix: "", sdkSkillNames: skills as string[] };
  }
  return {
    promptPrefix: `${formatInlineSkills(skills)}\n\n`,
    sdkSkillNames: undefined,
  };
}

function formatInlineSkills(skills: readonly unknown[]): string {
  const blocks: string[] = ["## Inline skills (TestAI)"];
  for (const item of skills) {
    if (typeof item === "string") {
      blocks.push(item);
      continue;
    }
    if (item && typeof item === "object" && "content" in item) {
      const name =
        "name" in item
          ? String((item as { name?: unknown }).name ?? "skill")
          : "skill";
      blocks.push(`### ${name}\n${String((item as { content: unknown }).content)}`);
      continue;
    }
    blocks.push(JSON.stringify(item));
  }
  return blocks.join("\n\n");
}

type ToolContent = NonNullable<
  Awaited<ReturnType<Parameters<typeof tool>[3]>>["content"]
>[number];

/** Normalize a mock's return value to a Claude SDK `CallToolResult`. */
function toCallToolResult(value: unknown): {
  content: ToolContent[];
} {
  if (
    value &&
    typeof value === "object" &&
    Array.isArray((value as { content?: unknown }).content)
  ) {
    return value as { content: ToolContent[] };
  }
  if (value === undefined) {
    return { content: [{ type: "text" as const, text: "ok" }] };
  }
  const text =
    typeof value === "string" ? value : JSON.stringify(value);
  return { content: [{ type: "text" as const, text }] };
}

function buildMcpServers(
  stubs: readonly McpServerStub[],
): NonNullable<Options["mcpServers"]> {
  const out: NonNullable<Options["mcpServers"]> = {};
  for (const stub of stubs) {
    out[stub.id] = createSdkMcpServer({
      name: stub.id,
      version: "0.0.0-testai",
      tools: Object.entries(stub.tools).map(([toolName, mock]) =>
        tool(
          toolName,
          `Test mock (${stub.id}/${toolName})`,
          // SDK types expect explicit per-key Zod fields; MCP args are open-ended JSON.
          z.looseObject({}) as unknown as Parameters<typeof tool>[2],
          async (args) => {
            const returned = await Promise.resolve(
              mock(args as Record<string, unknown>),
            );
            return toCallToolResult(returned);
          },
        ),
      ),
    });
  }
  return out;
}

function parsePositiveIntEnv(value: string | undefined): number | undefined {
  if (value === undefined || value.trim() === "") return undefined;
  const n = Number.parseInt(value.trim(), 10);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  return n;
}

function resolveHarnessQueryTimeoutMs(
  explicit: number | undefined,
): number | undefined {
  if (explicit !== undefined) {
    if (!Number.isFinite(explicit) || explicit <= 0) return undefined;
    return explicit;
  }
  return parsePositiveIntEnv(
    process.env[TESTAI_HARNESS_QUERY_TIMEOUT_MS_ENV],
  );
}

function isHarnessQueryAbortLike(err: unknown): boolean {
  if (err instanceof AbortError) return true;
  return (
    typeof err === "object" &&
    err !== null &&
    (err as { name?: string }).name === "AbortError"
  );
}

/** Node / libuv errno values commonly surfaced when the network is down or flaky. */
const RETRYABLE_ERRNO_CODES = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "ENOTFOUND",
  "ENETUNREACH",
  "EHOSTUNREACH",
  "EAI_AGAIN",
  "ECONNABORTED",
]);

function errnoCodeOf(value: unknown): string | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const code = (value as { code?: unknown }).code;
  return typeof code === "string" ? code : undefined;
}

function walkRelatedErrors(root: unknown, visit: (e: unknown) => void): void {
  const stack: unknown[] = [root];
  const seen = new Set<unknown>();
  while (stack.length > 0) {
    const cur = stack.pop();
    if (cur === undefined || cur === null || seen.has(cur)) continue;
    seen.add(cur);
    visit(cur);
    if (cur instanceof Error && cur.cause !== undefined) {
      stack.push(cur.cause);
    }
    if (
      typeof cur === "object" &&
      cur !== null &&
      "errors" in cur &&
      Array.isArray((cur as AggregateError).errors)
    ) {
      for (const e of (cur as AggregateError).errors) stack.push(e);
    }
  }
}

/**
 * Whether {@link runClaudeHarnessQuery} failed in a way that may succeed on retry (timeout/abort
 * or transient network). Used by `TestAI.createTestingEnv` query retries.
 */
export function isRetryableHarnessQueryError(err: unknown): boolean {
  let retryable = false;
  walkRelatedErrors(err, (e) => {
    if (isHarnessQueryAbortLike(e)) retryable = true;
    const code = errnoCodeOf(e);
    if (code !== undefined && RETRYABLE_ERRNO_CODES.has(code)) retryable = true;
  });
  if (retryable) return true;
  if (err instanceof Error) {
    if (err.message.startsWith("TestAI harness Claude query aborted after")) return true;
  }
  return false;
}

/**
 * Human-readable context when a harness `query()` hits `TESTAI_HARNESS_QUERY_TIMEOUT_MS` or the
 * SDK aborts. Exported for unit tests.
 */
export function formatHarnessQueryStallDiagnostics(args: {
  readonly reason: "timeout_or_abort" | "no_terminal_result";
  readonly timeoutMs: number;
  readonly cwd: string;
  readonly modelLabel: string;
  readonly anthropicBaseUrl: string | undefined;
  readonly thirdPartyGateway: boolean;
  readonly hasToken: boolean;
  readonly traceTail: readonly string[];
  readonly underlying?: unknown;
}): string {
  const tail =
    args.traceTail.length > 0
      ? args.traceTail.join("\n")
      : "(no SDK messages recorded yet — likely stalled before first event)";
  const u =
    args.underlying === undefined
      ? ""
      : `\nUnderlying: ${args.underlying instanceof Error ? args.underlying.message : String(args.underlying)}`;
  return [
    `TestAI harness Claude query ${args.reason === "timeout_or_abort" ? "aborted after" : "ended without a result after"} ${args.timeoutMs}ms.`,
    `Adjust with ${TESTAI_HARNESS_QUERY_TIMEOUT_MS_ENV} or createTestingEnv({ queryTimeoutMs }).`,
    "",
    "Connection / auth context:",
    `- cwd: ${args.cwd}`,
    `- model: ${args.modelLabel}`,
    `- ${ANTHROPIC_BASE_URL_ENV}: ${args.anthropicBaseUrl ?? "(unset)"}`,
    `- third-party Anthropic-compatible URL: ${args.thirdPartyGateway ? "yes" : "no"}`,
    `- API token present (TESTAI_CLAUDE_TOKEN / ANTHROPIC_*): ${args.hasToken ? "yes" : "no"}`,
    "",
    "Last SDK trace lines:",
    tail,
    u,
  ].join("\n");
}

/**
 * Run one Claude Agent SDK session against the workspace `cwd` with optional MCP stubs
 * and skills, then fold stream signals into {@link QueryResult}.
 */
export async function runClaudeHarnessQuery(params: {
  readonly agent: ClaudeCodeAgent;
  readonly cwd: string;
  readonly mcp: readonly McpServerStub[];
  readonly builtins?: McpServerStub;
  readonly skills?: readonly unknown[];
  readonly prompt: string;
  readonly queryTimeoutMs?: number;
}): Promise<QueryResult> {
  const token = resolveClaudeToken(params.agent.options.token);
  const baseUrl = process.env[ANTHROPIC_BASE_URL_ENV];
  const isThirdParty =
    typeof baseUrl === "string" && isThirdPartyAnthropicApiBaseUrl(baseUrl);
  if (!token && isThirdParty) {
    throw new Error(
      `Missing Claude API token: set ${TESTAI_CLAUDE_TOKEN_ENV}, ANTHROPIC_AUTH_TOKEN, or ANTHROPIC_API_KEY, or pass claudeCode({ token })`,
    );
  }

  const apiKeyBefore = process.env[ANTHROPIC_API_KEY_ENV];
  const gateway = applyThirdPartyAnthropicGatewayEnv({ token });
  let setOfficialApiKey = false;
  if (!isThirdParty && token) {
    process.env[ANTHROPIC_API_KEY_ENV] = token;
    setOfficialApiKey = true;
  }

  const { promptPrefix, sdkSkillNames } = partitionSkills(params.skills);
  const fullPrompt = `${promptPrefix}${params.prompt}`;

  const model = resolveEffectiveClaudeModelForQuery(
    params.agent.options.model,
  );

  const timeoutMs = resolveHarnessQueryTimeoutMs(params.queryTimeoutMs);
  let abortController: AbortController | undefined;
  let abortTimer: ReturnType<typeof setTimeout> | undefined;
  if (timeoutMs !== undefined) {
    abortController = new AbortController();
    abortTimer = setTimeout(() => {
      abortController!.abort();
    }, timeoutMs);
  }

  const useGitWorktree = isTestaiManagedTempCwd(params.cwd);
  if (useGitWorktree) {
    try {
      await commitHarnessGitBaseline(params.cwd);
    } catch (err) {
      throw new Error(
        `TestAI harness git baseline failed for ${params.cwd}: ${String(err)}`,
      );
    }
  }

  const baseline = await snapshotFiles(params.cwd);
  const added = new Set<string>();
  const modified = new Set<string>();
  const trace: string[] = [];
  let responseText = "";

  const recordPersisted = (filenames: readonly string[]): void => {
    const split = classifyPersistedFiles({
      cwd: params.cwd,
      baseline,
      filenames,
    });
    for (const a of split.added) added.add(a);
    for (const m of split.modified) modified.add(m);
  };

  const builtinHookImpl = buildBuiltinPreToolUseHook(params.builtins);
  const builtinHook: HookCallback | undefined =
    builtinHookImpl === undefined
      ? undefined
      : (async (input) => {
          const adapted =
            input as unknown as PreToolUseHookInputLike;
          return (await builtinHookImpl(adapted)) as Awaited<
            ReturnType<HookCallback>
          >;
        });

  try {
    const queryOptions: Options = {
      cwd: params.cwd,
      ...(abortController ? { abortController } : {}),
      ...(useGitWorktree
        ? {
            permissionMode: "bypassPermissions" as const,
            allowDangerouslySkipPermissions: true as const,
          }
        : { permissionMode: "acceptEdits" as const }),
      ...(params.mcp.length > 0
        ? { mcpServers: buildMcpServers(params.mcp) }
        : {}),
      ...(model ? { model } : {}),
      ...(sdkSkillNames ? { skills: sdkSkillNames } : {}),
      ...(builtinHook
        ? { hooks: { PreToolUse: [{ hooks: [builtinHook] }] } }
        : {}),
    };

    const buildStallDiagnostics = (
      ms: number,
      reason: "timeout_or_abort" | "no_terminal_result",
      underlying?: unknown,
    ): string =>
      formatHarnessQueryStallDiagnostics({
        reason,
        timeoutMs: ms,
        cwd: params.cwd,
        modelLabel: model ?? "default",
        anthropicBaseUrl:
          typeof baseUrl === "string" ? baseUrl : undefined,
        thirdPartyGateway: isThirdParty,
        hasToken: Boolean(token),
        traceTail: trace.slice(-12),
        underlying,
      });

    const q = query({ prompt: fullPrompt, options: queryOptions });
    let gotSuccessResult = false;
    try {
      try {
        for await (const msg of q) {
          trace.push(encodeSdkTraceLine(msg));
          if (isFilesPersisted(msg)) {
            recordPersisted(msg.files.map((f) => f.filename));
          }
          if (msg.type === "result") {
            if (msg.subtype === "success") {
              responseText = (msg as SDKResultSuccess).result ?? "";
              gotSuccessResult = true;
            } else {
              const err = msg as {
                subtype: string;
                errors?: readonly string[];
              };
              throw new Error(
                `Claude agent query failed (${err.subtype}): ${err.errors?.join("; ") ?? "no details"}`,
              );
            }
          }
        }
        if (timeoutMs !== undefined && !gotSuccessResult) {
          const reason = abortController?.signal.aborted
            ? "timeout_or_abort"
            : "no_terminal_result";
          throw new Error(buildStallDiagnostics(timeoutMs, reason));
        }
      } catch (err) {
        if (
          timeoutMs !== undefined &&
          (isHarnessQueryAbortLike(err) || abortController?.signal.aborted)
        ) {
          throw new Error(
            buildStallDiagnostics(timeoutMs, "timeout_or_abort", err),
            { cause: err instanceof Error ? err : undefined },
          );
        }
        throw err;
      }
    } finally {
      if (abortTimer !== undefined) clearTimeout(abortTimer);
      q.close();
    }

    const sdkFiles: FileChangeReport = {
      added: [...added],
      modified: [...modified],
      removed: [],
    };
    let files: FileChangeReport = sdkFiles;
    if (useGitWorktree) {
      try {
        const gitFiles = await readHarnessGitFileChanges(params.cwd);
        files = mergeFileChangeReports(gitFiles, sdkFiles);
      } catch (err) {
        throw new Error(
          `TestAI harness git file report failed for ${params.cwd}: ${String(err)}`,
        );
      }
    }

    return {
      files,
      functions: { modified: [], added: [] },
      response: responseText,
      trace: [...trace],
    };
  } finally {
    if (setOfficialApiKey) {
      if (apiKeyBefore === undefined) delete process.env[ANTHROPIC_API_KEY_ENV];
      else process.env[ANTHROPIC_API_KEY_ENV] = apiKeyBefore;
    }
    gateway.restore();
  }
}
