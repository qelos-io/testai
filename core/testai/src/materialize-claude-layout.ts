import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

import type { Agent } from "./agents/types.js";

/**
 * True when `cwd` is a preset-style temp root created by {@link createPresetProject}
 * (`testai-{kind}-*` under the OS temp directory).
 */
export function isTestaiManagedTempCwd(cwd: string): boolean {
  const r = resolve(cwd);
  const t = resolve(tmpdir());
  return r.startsWith(t) && basename(r).startsWith("testai-");
}

function sanitizeSegment(raw: string, fallback: string): string {
  const s = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return s.length > 0 ? s : fallback;
}

function isProbablySkillName(s: string): boolean {
  return /^[a-zA-Z][-a-zA-Z0-9]{0,63}$/.test(s.trim());
}

function isSkillObject(
  value: unknown,
): value is { name: string; content: string } {
  if (!value || typeof value !== "object") return false;
  const o = value as { name?: unknown; content?: unknown };
  return typeof o.name === "string" && typeof o.content === "string";
}

function isSubagentFixture(
  value: unknown,
): value is { name: string; content: string } {
  if (!value || typeof value !== "object") return false;
  if ("kind" in value) return false;
  const o = value as { name?: unknown; content?: unknown };
  return typeof o.name === "string" && typeof o.content === "string";
}

function isHarnessAgent(value: unknown): value is Agent {
  return (
    !!value &&
    typeof value === "object" &&
    (value as { kind?: unknown }).kind === "claude-code"
  );
}

function commandSlug(content: string, index: number): string {
  const first = content.split("\n", 1)[0]?.trim() ?? "";
  const fromLine = sanitizeSegment(first, "");
  if (fromLine.length > 0) return fromLine;
  return `command-${String(index)}`;
}

function skillFrontmatter(name: string): string {
  const safeName = name.replace(/"/g, '\\"');
  return `---\nname: ${safeName}\ndescription: Materialized by @testingai/testai for tests.\n---\n\n`;
}

/**
 * Writes Claude Code project layout under the given `cwd`:
 * - `.claude/skills/<name>/SKILL.md` from `{ name, content }` or long string skills
 * - `.claude/agents/<name>.md` from `{ name, content }` entries (not harness {@link Agent} values)
 * - `.claude/commands/<slug>.md` from each commands string
 *
 * Returns {@link skills} normalized to mostly string skill ids for the Agent SDK
 * (so {@link partitionSkills} can enable them without duplicating bodies in the prompt).
 */
export async function materializeClaudeProjectLayout(params: {
  readonly cwd: string;
  readonly skills?: readonly unknown[];
  readonly agents?: readonly unknown[];
  readonly commands?: readonly string[];
}): Promise<{ readonly skills?: readonly unknown[] }> {
  const { cwd } = params;
  const claude = join(cwd, ".claude");

  if (params.commands?.length) {
    const dir = join(claude, "commands");
    await mkdir(dir, { recursive: true });
    for (let i = 0; i < params.commands.length; i += 1) {
      const body = params.commands[i];
      if (typeof body !== "string") continue;
      const slug = commandSlug(body, i);
      await writeFile(join(dir, `${slug}.md`), body, "utf8");
    }
  }

  if (params.agents?.length) {
    const dir = join(claude, "agents");
    await mkdir(dir, { recursive: true });
    for (const entry of params.agents) {
      if (isHarnessAgent(entry)) continue;
      if (!isSubagentFixture(entry)) continue;
      const file = `${sanitizeSegment(entry.name, "agent")}.md`;
      await writeFile(join(dir, file), entry.content, "utf8");
    }
  }

  const outSkills: unknown[] = [];
  if (params.skills?.length) {
    const dir = join(claude, "skills");
    await mkdir(dir, { recursive: true });
    for (let i = 0; i < params.skills.length; i += 1) {
      const s = params.skills[i];
      if (isSkillObject(s)) {
        const slug = sanitizeSegment(s.name, `skill-${String(i)}`);
        const skillDir = join(dir, slug);
        await mkdir(skillDir, { recursive: true });
        const md = `${skillFrontmatter(slug)}${s.content}`;
        await writeFile(join(skillDir, "SKILL.md"), md, "utf8");
        outSkills.push(slug);
        continue;
      }
      if (typeof s === "string") {
        const t = s.trim();
        if (isProbablySkillName(t)) {
          outSkills.push(t);
          continue;
        }
        const slug = `testai-skill-${String(i)}`;
        const skillDir = join(dir, slug);
        await mkdir(skillDir, { recursive: true });
        const md = `${skillFrontmatter(slug)}${s}`;
        await writeFile(join(skillDir, "SKILL.md"), md, "utf8");
        outSkills.push(slug);
        continue;
      }
      outSkills.push(s);
    }
  }

  return { skills: outSkills.length ? outSkills : undefined };
}
