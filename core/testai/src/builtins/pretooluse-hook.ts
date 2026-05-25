import type { McpServerStub } from "../mcp/types.js";
import { isMockCallable } from "../mcp/mock-callable.js";

/** Inputs the hook reads from the SDK PreToolUse event. Kept minimal so the function is testable without the SDK shape. */
export interface PreToolUseHookInputLike {
  readonly hook_event_name?: string;
  readonly tool_name: string;
  readonly tool_input: unknown;
}

/** Subset of the SDK `SyncHookJSONOutput` shape this hook returns. */
export type PreToolUseHookDecision =
  | { readonly continue: true }
  | {
      readonly hookSpecificOutput: {
        readonly hookEventName: "PreToolUse";
        readonly permissionDecision: "deny";
        readonly permissionDecisionReason: string;
      };
    };

/**
 * Serialize a mocked tool's return value into a string the SDK can deliver to
 * the model via `permissionDecisionReason`. Strings pass through; everything
 * else is JSON-encoded; `undefined` becomes `"ok"` to mirror the MCP stub
 * default response shape.
 */
export function serializeMockReturn(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === undefined) return "ok";
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

/**
 * Build a Claude Agent SDK PreToolUse hook that intercepts built-in tool calls
 * listed in `builtins.tools`. Behavior per invocation:
 *
 *  - **Unknown tool name** — returns `{ continue: true }` (pass through).
 *  - **Known tool, no implementation set** — records the call on the mock, then
 *    returns `{ continue: true }` so the real tool runs.
 *  - **Known tool, implementation set** — records the call, captures the mock
 *    return, and returns a `permissionDecision: 'deny'` with the serialized
 *    return as `permissionDecisionReason` — the SDK delivers that string to
 *    the model as the tool_result content.
 *
 * Returns `undefined` when no built-ins stub is supplied, so callers can spread
 * it into SDK options without an empty hook entry.
 */
export function buildBuiltinPreToolUseHook(
  builtins: McpServerStub | undefined,
): ((input: PreToolUseHookInputLike) => Promise<PreToolUseHookDecision>) | undefined {
  if (!builtins) return undefined;
  return async function preToolUseBuiltinHook(input) {
    if (
      input.hook_event_name !== undefined &&
      input.hook_event_name !== "PreToolUse"
    ) {
      return { continue: true };
    }
    const slot = builtins.tools[input.tool_name];
    if (!isMockCallable(slot)) {
      return { continue: true };
    }
    const args =
      input.tool_input && typeof input.tool_input === "object"
        ? (input.tool_input as Record<string, unknown>)
        : {};
    const mocked = slot.hasImplementation;
    const returned = slot(args);
    if (!mocked) {
      return { continue: true };
    }
    return {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: serializeMockReturn(returned),
      },
    };
  };
}
