import { isMockCallable } from "./mock-callable.js";
import type { McpToolMap } from "./types.js";

/** Reset every {@link MockCallable} currently in the tool map (including keys added at runtime). */
export function createResetAllHandler(tools: McpToolMap): () => void {
  return function resetAll(): void {
    for (const key of Object.keys(tools)) {
      const t = tools[key];
      if (isMockCallable(t)) t.reset();
    }
  };
}
