import { createPresetProject } from "@testingai/testai";

/**
 * Returns a handle for a **fresh** Nuxt preset; the bundled fixture lives in `stub/`
 * (vendored [nuxt/starter](https://github.com/nuxt/starter) `v3` branch + Vitest).
 */
export function nuxtProject() {
  return createPresetProject({ kind: "nuxt" });
}

export type {
  CreateProjectInput,
  CreateProjectOptions,
  TestProject,
} from "@testingai/testai";
