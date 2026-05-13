import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { fastapiProject } from "../src/index.js";

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("@testingai/pkg-fastapi", () => {
  it("materializes a preset project handle (temp cwd)", () => {
    const p = fastapiProject();
    assert.equal(p.kind, "fastapi");
    assert.match(p.cwd, /testai-fastapi-/);
  });

  it("ships a vendored stub fixture", () => {
    assert.ok(
      existsSync(join(pkgRoot, "stub", "pyproject.toml")),
      "expected stub/pyproject.toml",
    );
  });
});
