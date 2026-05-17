import { createPresetProject } from "@testingai/testai";

/**
 * Returns a handle for a **fresh** Go modules preset. The fixture app is vendored under `stub/`
 * (minimal `cmd/hello` module); see `stub/STUB_PROVENANCE.md`.
 */
export function golangProject() {
  return createPresetProject({ kind: "golang" });
}

export type {
  CreateProjectInput,
  CreateProjectOptions,
  TestProject,
} from "@testingai/testai";
