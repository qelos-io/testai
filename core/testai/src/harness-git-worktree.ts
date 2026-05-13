import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolve } from "node:path";

import { toReportPath } from "./harness-fs-snapshot.js";
import type { FileChangeReport } from "./query-result.js";

const execFileAsync = promisify(execFile);

const GIT_IDENTITY = [
  "-c",
  "user.email=testai@local",
  "-c",
  "user.name=testai",
  "-c",
  "commit.gpgsign=false",
] as const;

async function git(
  cwd: string,
  args: readonly string[],
): Promise<{ stdout: string; stderr: string }> {
  return await execFileAsync("git", [...args], {
    cwd,
    encoding: "utf8",
    maxBuffer: 50 * 1024 * 1024,
  });
}

function dedupeSorted(paths: readonly string[]): string[] {
  return [...new Set(paths)].sort();
}

/**
 * Ensure `cwd` is a git repo with a commit that snapshots the current tree (Harness baseline).
 * Call once at the start of each harness query so post-run status reflects only this query's edits.
 */
export async function commitHarnessGitBaseline(cwd: string): Promise<void> {
  try {
    await git(cwd, ["rev-parse", "--git-dir"]);
  } catch {
    await git(cwd, ["init"]);
  }
  await git(cwd, [...GIT_IDENTITY, "add", "-A"]);
  await git(cwd, [
    ...GIT_IDENTITY,
    "commit",
    "-m",
    "testai-baseline",
    "--allow-empty",
  ]);
}

function parseNameStatusLine(line: string): {
  readonly status: string;
  readonly path: string;
} | null {
  const tab = line.indexOf("\t");
  if (tab < 0) return null;
  const status = line.slice(0, tab);
  const rest = line.slice(tab + 1);
  const parts = rest.split("\t");
  const path = parts[parts.length - 1];
  if (!path) return null;
  return { status, path };
}

/**
 * Classify working-tree changes since `HEAD`: untracked and unstaged/staged edits to tracked files.
 */
export async function readHarnessGitFileChanges(
  cwd: string,
): Promise<FileChangeReport> {
  const added: string[] = [];
  const modified: string[] = [];
  const removed: string[] = [];

  const { stdout: untrackedOut } = await git(cwd, [
    "ls-files",
    "--others",
    "--exclude-standard",
  ]);
  for (const line of untrackedOut.split("\n")) {
    const raw = line.trim();
    if (!raw) continue;
    added.push(toReportPath(cwd, resolve(cwd, raw)));
  }

  const { stdout: diffOut } = await git(cwd, ["diff", "--name-status", "HEAD"]);
  for (const line of diffOut.split("\n")) {
    const raw = line.trim();
    if (!raw) continue;
    const parsed = parseNameStatusLine(raw);
    if (!parsed) continue;
    const rep = toReportPath(cwd, resolve(cwd, parsed.path));
    const s = parsed.status;
    if (s.startsWith("A")) added.push(rep);
    else if (s.startsWith("M") || s.startsWith("T") || s.startsWith("R"))
      modified.push(rep);
    else if (s.startsWith("D")) removed.push(rep);
  }

  return {
    added: dedupeSorted(added),
    modified: dedupeSorted(modified),
    removed: dedupeSorted(removed),
  };
}

export function mergeFileChangeReports(
  a: FileChangeReport,
  b: FileChangeReport,
): FileChangeReport {
  return {
    added: dedupeSorted([...a.added, ...b.added]),
    modified: dedupeSorted([...a.modified, ...b.modified]),
    removed: dedupeSorted([...a.removed, ...b.removed]),
  };
}
