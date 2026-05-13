import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { TestAI } from "@testingai/testai";

import { nuxtProject } from "../src/index.js";

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("@testingai/pkg-nuxt", () => {
  it("materializes a preset project handle (temp cwd)", () => {
    const p = nuxtProject();
    assert.equal(p.kind, "nuxt");
    assert.match(p.cwd, /testai-nuxt-/);
  });

  it("plugs into TestAI.createTestingEnv", async () => {
    const env = await TestAI.createTestingEnv({ project: nuxtProject() });
    assert.equal(env.project.kind, "nuxt");
  });

  it("ships a vendored stub fixture", () => {
    assert.ok(
      existsSync(join(pkgRoot, "stub", "package.json")),
      "expected stub/package.json",
    );
  });
});
