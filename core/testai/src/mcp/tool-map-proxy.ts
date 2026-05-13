import { createMockCallable, isMockCallable } from "./mock-callable.js";
import type { MockCallable } from "./mock-callable.js";
import type { McpToolMap } from "./types.js";

/**
 * Wrap a tool record so that:
 * - Reads always return a {@link MockCallable} (so `.toBeCalled`, `.calls` etc. stay typed).
 * - Writing a plain function updates the **existing** mock's implementation in place
 *   (preserves identity and call history). Writing a `MockCallable` swaps the slot.
 * - Writing a new key creates a fresh mock and binds the value as its implementation
 *   (or stores the MockCallable directly).
 */
export function createToolMapProxy(
  stubId: string,
  initial: Record<string, MockCallable>,
): McpToolMap {
  const slot: Record<string, MockCallable> = { ...initial };

  return new Proxy(slot, {
    set(target, prop, value) {
      if (typeof prop !== "string") {
        return Reflect.set(target, prop, value);
      }
      if (isMockCallable(value)) {
        target[prop] = value as MockCallable;
        return true;
      }
      if (typeof value === "function") {
        const existing = target[prop];
        const mock =
          existing ?? createMockCallable(`${stubId}.${prop}`);
        mock.mockImplementation(value as (...args: unknown[]) => unknown);
        target[prop] = mock;
        return true;
      }
      throw new TypeError(
        `[testai] ${stubId}.${prop}: tool value must be a function or MockCallable, got ${typeof value}`,
      );
    },
    deleteProperty(target, prop) {
      return Reflect.deleteProperty(target, prop);
    },
  });
}
