#!/usr/bin/env node
/**
 * Publish non-private workspace packages under core/, mcp/, and projects/ whose
 * local package.json "version" differs from the registry "latest" (npm view).
 * Never-published packages are always included. @testingai/testai is published first.
 *
 * Environment:
 *   DRY_RUN=1              — npm publish --dry-run only
 *   SKIP_BUILD=1           — skip root `npm run build` before publishing
 *   NPM_PUBLISH_FLAGS      — extra args (default: "--access public" for scoped names)
 *   PUBLISH_ALL=1          — publish every candidate; ignore version vs registry check
 */

import { execFileSync, execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const roots = ["core", "mcp", "projects"];

function loadPackageJson(dir) {
  const path = join(dir, "package.json");
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

function discoverPublishable() {
  /** @type {{ dir: string; name: string; version: string }[]} */
  const out = [];
  for (const top of roots) {
    const base = join(root, top);
    if (!existsSync(base) || !statSync(base).isDirectory()) continue;
    for (const entry of readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = join(base, entry.name);
      const pkg = loadPackageJson(dir);
      if (!pkg || pkg.private === true || !pkg.name) continue;
      if (typeof pkg.version !== "string" || !pkg.version.trim()) {
        console.warn(`Skipping ${dir}: missing or invalid "version" in package.json`);
        continue;
      }
      out.push({ dir, name: pkg.name, version: pkg.version.trim() });
    }
  }
  return out;
}

/** @returns {string | null} null = not published / not in registry */
function getRegistryLatestVersion(packageName) {
  try {
    const buf = execFileSync("npm", ["view", packageName, "version"], {
      encoding: "utf8",
      cwd: root,
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 1024 * 1024,
    });
    const v = buf.trim();
    return v || null;
  } catch (/** @type {any} */ e) {
    const stderr = String(e.stderr ?? "");
    if (/404|E404|no such package|not found|404 Not Found/i.test(stderr)) {
      return null;
    }
    throw new Error(
      `Failed to resolve registry version for ${packageName}: ${stderr || e.message}`,
    );
  }
}

/**
 * @param {{ dir: string; name: string; version: string }[]} candidates
 * @param {boolean} skipCheck
 */
function selectToPublish(candidates, skipCheck) {
  if (skipCheck) {
    console.log("PUBLISH_ALL=1 — publishing every candidate (no registry version compare).\n");
    return candidates;
  }

  console.log("Comparing local version to npm registry (latest tag)…\n");

  /** @type {{ dir: string; name: string; version: string }[]} */
  const toPublish = [];

  for (const p of candidates) {
    let registry;
    try {
      registry = getRegistryLatestVersion(p.name);
    } catch (err) {
      console.error(err instanceof Error ? err.message : err);
      process.exit(1);
    }

    if (registry === null) {
      console.log(`${p.name}: not found on registry (local ${p.version}) → publish`);
      toPublish.push(p);
      continue;
    }

    if (registry === p.version) {
      console.log(`${p.name}: registry latest ${registry} matches local → skip`);
      continue;
    }

    console.log(`${p.name}: registry latest ${registry}, local ${p.version} → publish`);
    toPublish.push(p);
  }

  return toPublish;
}

function publishOrder(packages) {
  const core = packages.filter((p) => p.name === "@testingai/testai");
  const rest = packages
    .filter((p) => p.name !== "@testingai/testai")
    .sort((a, b) => a.name.localeCompare(b.name));
  return [...core, ...rest];
}

function main() {
  const candidates = publishOrder(discoverPublishable());
  if (candidates.length === 0) {
    console.error("No publishable packages found under core/, mcp/, projects/.");
    process.exit(1);
  }

  const skipVersionCheck = process.env.PUBLISH_ALL === "1";
  const packages = publishOrder(selectToPublish(candidates, skipVersionCheck));

  if (packages.length === 0) {
    console.log("\nNothing to publish — every package version matches registry latest.");
    process.exit(0);
  }

  console.log("\nPackages to publish (in order):");
  for (const p of packages) console.log(`  ${p.name}@${p.version}  (${p.dir})`);

  if (!process.env.SKIP_BUILD) {
    console.log("\nRunning npm run build at repo root…");
    execSync("npm run build", { cwd: root, stdio: "inherit", env: process.env });
  }

  const dry = process.env.DRY_RUN === "1";
  const extra =
    process.env.NPM_PUBLISH_FLAGS?.trim() ||
    (packages.some((p) => p.name.startsWith("@")) ? "--access public" : "");

  const publishArgs = ["npm", "publish", ...(extra ? extra.split(/\s+/) : [])];
  if (dry) publishArgs.push("--dry-run");

  for (const { dir, name } of packages) {
    console.log(`\nPublishing ${name}…`);
    execSync(publishArgs.join(" "), { cwd: dir, stdio: "inherit", env: process.env });
  }

  console.log(dry ? "\nDry run finished." : "\nDone.");
}

main();
