/**
 * Call-tracking stub for an MCP tool: a callable that records every invocation
 * and lets the test set a custom implementation / return value.
 *
 * Returning `undefined` from a mock (no impl set) yields a generic `"ok"` MCP
 * response in the harness; returning a value forwards it to the agent as JSON
 * text (or pass-through when the value already has a `content[]` shape).
 */
/* eslint-disable @typescript-eslint/no-explicit-any --
 * `any[]` for TArgs is intentional: it lets concrete typed implementations
 * (e.g. `(p: { url: string }) => ...`) pass into `mockImplementation` without
 * contravariance friction. The call signature is the only place `any` leaks. */
export type MockCallable<TArgs extends any[] = any[], TReturn = unknown> = ((
  ...args: TArgs
) => TReturn) & {
  readonly callCount: number;
  readonly calls: ReadonlyArray<TArgs>;
  /**
   * `true` once `mockImplementation` or `mockReturnValue` has set behavior;
   * resets to `false` on `reset()`. Used by the harness to decide whether to
   * substitute a built-in tool call with the mock's return (vs. pass through).
   */
  readonly hasImplementation: boolean;
  toBeCalled(times: number): void;
  reset(): void;
  mockImplementation(
    fn: (...args: TArgs) => TReturn,
  ): MockCallable<TArgs, TReturn>;
  mockReturnValue(value: TReturn): MockCallable<TArgs, TReturn>;
};

/** Internal accessor used by the harness to invoke the underlying implementation. */
export const MOCK_INTERNAL_SYMBOL = Symbol.for("@testingai/testai/mcp/mock");

interface MockInternals {
  readonly name: string;
}

export function isMockCallable(value: unknown): value is MockCallable {
  return (
    typeof value === "function" &&
    (value as { [MOCK_INTERNAL_SYMBOL]?: MockInternals })[
      MOCK_INTERNAL_SYMBOL
    ] !== undefined
  );
}

export function createMockCallable<
  TArgs extends any[] = any[],
  TReturn = unknown,
>(name: string): MockCallable<TArgs, TReturn> {
  let count = 0;
  const calls: TArgs[] = [];
  let impl: ((...args: TArgs) => TReturn) | undefined;

  const fn = function mockTool(...args: TArgs): TReturn {
    count += 1;
    calls.push(args);
    if (impl === undefined) return undefined as TReturn;
    return impl(...args);
  } as MockCallable<TArgs, TReturn>;

  Object.defineProperty(fn, MOCK_INTERNAL_SYMBOL, {
    enumerable: false,
    configurable: false,
    writable: false,
    value: { name } satisfies MockInternals,
  });
  Object.defineProperty(fn, "callCount", {
    enumerable: true,
    configurable: true,
    get(): number {
      return count;
    },
  });
  Object.defineProperty(fn, "calls", {
    enumerable: true,
    configurable: true,
    get(): ReadonlyArray<TArgs> {
      return calls;
    },
  });
  Object.defineProperty(fn, "hasImplementation", {
    enumerable: true,
    configurable: true,
    get(): boolean {
      return impl !== undefined;
    },
  });
  Object.defineProperty(fn, "toBeCalled", {
    enumerable: true,
    configurable: true,
    value(times: number): void {
      if (count !== times) {
        throw new Error(
          `[testai] ${name}: expected ${String(times)} call(s), got ${String(count)}`,
        );
      }
    },
  });
  Object.defineProperty(fn, "reset", {
    enumerable: true,
    configurable: true,
    value(): void {
      count = 0;
      calls.length = 0;
      impl = undefined;
    },
  });
  Object.defineProperty(fn, "mockImplementation", {
    enumerable: true,
    configurable: true,
    value(nextImpl: (...args: TArgs) => TReturn): MockCallable<TArgs, TReturn> {
      impl = nextImpl;
      return fn;
    },
  });
  Object.defineProperty(fn, "mockReturnValue", {
    enumerable: true,
    configurable: true,
    value(value: TReturn): MockCallable<TArgs, TReturn> {
      impl = () => value;
      return fn;
    },
  });
  return fn;
}
/* eslint-enable @typescript-eslint/no-explicit-any */
