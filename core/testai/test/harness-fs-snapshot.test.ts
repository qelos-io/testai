import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";

import {
  classifyPersistedFiles,
  resolveFilename,
  snapshotFiles,
  toReportPath,
} from "../src/harness-fs-snapshot.js";

describe("harness-fs-snapshot", () => {
  it("snapshotFiles lists files recursively as absolute paths", async () => {
    const cwd = mkdtempSync(join(tmpdir(), "testai-snap-"));
    writeFileSync(join(cwd, "a.txt"), "a");
    await mkdir(join(cwd, "nested"));
    await writeFile(join(cwd, "nested", "b.css"), "b");
    const snap = await snapshotFiles(cwd);
    assert.equal(snap.has(resolve(cwd, "a.txt")), true);
    assert.equal(snap.has(resolve(cwd, "nested/b.css")), true);
    assert.equal(snap.size, 2);
  });

  it("snapshotFiles returns empty set for missing cwd", async () => {
    const snap = await snapshotFiles(join(tmpdir(), "definitely-not-real-xyz"));
    assert.equal(snap.size, 0);
  });

  it("resolveFilename handles absolute and relative inputs", () => {
    const cwd = "/tmp/proj";
    assert.equal(resolveFilename(cwd, "/tmp/proj/x.ts"), "/tmp/proj/x.ts");
    assert.equal(resolveFilename(cwd, "src/x.ts"), "/tmp/proj/src/x.ts");
  });

  it("toReportPath returns relative when inside cwd, absolute otherwise", () => {
    const cwd = "/tmp/proj";
    assert.equal(toReportPath(cwd, "/tmp/proj/src/x.ts"), "src/x.ts");
    assert.equal(toReportPath(cwd, "/other/y.ts"), "/other/y.ts");
  });

  it("classifyPersistedFiles splits added vs modified vs baseline", () => {
    const cwd = "/tmp/proj";
    const baseline = new Set([
      "/tmp/proj/existing.ts",
      "/tmp/proj/src/seen.ts",
    ]);
    const { added, modified } = classifyPersistedFiles({
      cwd,
      baseline,
      filenames: [
        "/tmp/proj/existing.ts",
        "/tmp/proj/new.ts",
        "src/seen.ts",
        "src/brand-new.css",
      ],
    });
    assert.deepEqual(modified.sort(), ["existing.ts", "src/seen.ts"].sort());
    assert.deepEqual(added.sort(), ["new.ts", "src/brand-new.css"].sort());
  });
});
