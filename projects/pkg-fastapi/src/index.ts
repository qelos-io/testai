import { createPresetProject } from "@testingai/testai";

/**
 * Returns a handle for a **fresh** FastAPI preset; the bundled fixture lives in `stub/`
 * (vendored [cecilialee/boilerplate-fastapi-pytest-poetry-docker](https://github.com/cecilialee/boilerplate-fastapi-pytest-poetry-docker) + Pytest).
 */
export function fastapiProject() {
  return createPresetProject({ kind: "fastapi" });
}

export type {
  CreateProjectInput,
  CreateProjectOptions,
  TestProject,
} from "@testingai/testai";
