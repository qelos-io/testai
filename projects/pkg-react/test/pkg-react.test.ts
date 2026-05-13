import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { reactProject } from "../src/index.js";

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("@testingai/pkg-react", () => {
  it("materializes a preset project handle (temp cwd)", () => {
    const p = reactProject();
    assert.equal(p.kind, "react");
    assert.match(p.cwd, /testai-react-/);
  });

  it("ships a vendored stub fixture", () => {
    assert.ok(
      existsSync(join(pkgRoot, "stub", "package.json")),
      "expected stub/package.json",
    );
  });
});
