import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { golangProject } from "../src/index.js";

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const STUB_LAYOUT = [
  "go.mod",
  "cmd/hello/main.go",
  "cmd/hello/main_test.go",
] as const;

describe("@testingai/pkg-golang", () => {
  it("materializes a preset project handle (temp cwd)", () => {
    const p = golangProject();
    assert.equal(p.kind, "golang");
    assert.match(p.cwd, /testai-golang-/);
  });

  it("ships a vendored stub fixture with expected layout", () => {
    for (const rel of STUB_LAYOUT) {
      assert.ok(
        existsSync(join(pkgRoot, "stub", rel)),
        `expected stub/${rel}`,
      );
    }
  });
});
