import { createPresetProject } from "@testingai/testai";

/**
 * Returns a handle for a **fresh** React preset. The fixture app is vendored under `stub/`
 * (Vite official `react-ts` template + Vitest); see `stub/STUB_PROVENANCE.md`.
 */
export function reactProject() {
  return createPresetProject({ kind: "react" });
}

export type {
  CreateProjectInput,
  CreateProjectOptions,
  TestProject,
} from "@testingai/testai";
