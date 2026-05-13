import { readdir } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";

function isUnderDotGit(cwd: string, abs: string): boolean {
  const dotGit = resolve(cwd, ".git");
  return abs === dotGit || abs.startsWith(dotGit + sep);
}

/** Recursively list files (absolute paths) under `cwd`. Returns empty on error. */
export async function snapshotFiles(cwd: string): Promise<Set<string>> {
  const out = new Set<string>();
  try {
    const entries = await readdir(cwd, {
      recursive: true,
      withFileTypes: true,
    });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const dir =
        typeof entry.parentPath === "string"
          ? entry.parentPath
          : (entry as unknown as { path?: string }).path ?? cwd;
      const abs = resolve(dir, entry.name);
      if (isUnderDotGit(cwd, abs)) continue;
      out.add(abs);
    }
  } catch {
    /* empty / missing cwd is fine */
  }
  return out;
}

/** Absolute path of a filename emitted in an SDK files_persisted event. */
export function resolveFilename(cwd: string, filename: string): string {
  return isAbsolute(filename) ? resolve(filename) : resolve(cwd, filename);
}

/** Report a file as a path relative to `cwd` when possible, else absolute. */
export function toReportPath(cwd: string, absolute: string): string {
  const rel = relative(cwd, absolute);
  return rel.length > 0 && !rel.startsWith("..") ? rel : absolute;
}

/**
 * Split filenames from an SDK `files_persisted` payload into added vs modified,
 * using a pre-query baseline snapshot from {@link snapshotFiles}.
 */
export function classifyPersistedFiles(params: {
  readonly cwd: string;
  readonly baseline: ReadonlySet<string>;
  readonly filenames: readonly string[];
}): { readonly added: string[]; readonly modified: string[] } {
  const added: string[] = [];
  const modified: string[] = [];
  for (const f of params.filenames) {
    const abs = resolveFilename(params.cwd, f);
    const rep = toReportPath(params.cwd, abs);
    if (params.baseline.has(abs)) modified.push(rep);
    else added.push(rep);
  }
  return { added, modified };
}
