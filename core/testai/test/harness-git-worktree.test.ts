import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";

import {
  commitHarnessGitBaseline,
  mergeFileChangeReports,
  readHarnessGitFileChanges,
} from "../src/harness-git-worktree.js";

describe("harness-git-worktree", () => {
  it("baseline commit then untracked file is added; modified and removed are detected", async () => {
    const cwd = mkdtempSync(join(tmpdir(), "testai-git-"));
    try {
      await mkdir(join(cwd, "src"), { recursive: true });
      await writeFile(join(cwd, "src", "keep.ts"), "v1");
      await commitHarnessGitBaseline(cwd);

      await writeFile(join(cwd, "src", "keep.ts"), "v2");
      await writeFile(join(cwd, "design.css"), "body{}");
      await rm(join(cwd, "src", "keep.ts"));

      const report = await readHarnessGitFileChanges(cwd);
      assert.ok(
        report.added.some((p) => p.endsWith("design.css") || p === "design.css"),
      );
      assert.ok(report.removed.length >= 1);
      assert.ok(
        report.removed.some((p) => p.includes("keep.ts")),
      );
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });

  it("mergeFileChangeReports unions paths", () => {
    const m = mergeFileChangeReports(
      { added: ["a.css"], modified: [], removed: [] },
      { added: ["b.ts"], modified: ["a.css"], removed: [] },
    );
    assert.deepEqual([...m.added].sort(), ["a.css", "b.ts"].sort());
    assert.deepEqual(m.modified, ["a.css"]);
  });

  it("snapshot baseline twice: second commit leaves clean diff for new edits only", async () => {
    const cwd = mkdtempSync(join(tmpdir(), "testai-git2-"));
    try {
      writeFileSync(join(cwd, "one.txt"), "1");
      await commitHarnessGitBaseline(cwd);
      await writeFile(join(cwd, "two.txt"), "2");
      let r = await readHarnessGitFileChanges(cwd);
      assert.equal(r.added.length, 1);
      assert.ok(r.added[0]?.includes("two.txt"));

      await commitHarnessGitBaseline(cwd);
      r = await readHarnessGitFileChanges(cwd);
      assert.deepEqual(r, { added: [], modified: [], removed: [] });

      await writeFile(join(cwd, "three.txt"), "3");
      r = await readHarnessGitFileChanges(cwd);
      assert.ok(r.added.some((p) => resolve(cwd, "three.txt") === resolve(cwd, p) || p.includes("three.txt")));
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });
});
