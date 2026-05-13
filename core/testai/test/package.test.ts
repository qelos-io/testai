import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("@testingai/testai package", () => {
  it("loads the entry module", async () => {
    const mod = await import("../src/index.js");
    assert.ok(mod !== undefined);
  });
});
