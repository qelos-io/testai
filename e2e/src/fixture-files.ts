import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Minimal on-disk hints so a live model can infer the stack from package.json. */
export function writeNextLikeFixture(cwd: string): void {
  writeFileSync(
    join(cwd, "package.json"),
    JSON.stringify(
      {
        name: "e2e-next-fixture",
        private: true,
        dependencies: { next: "^14.0.0", react: "^18.0.0" },
      },
      null,
      2,
    ),
  );
  writeFileSync(
    join(cwd, "next.config.mjs"),
    "/** @type {import('next').NextConfig} */\nconst nextConfig = {};\nexport default nextConfig;\n",
  );
}

export function writeNuxtLikeFixture(cwd: string): void {
  mkdirSync(join(cwd, "app"), { recursive: true });
  writeFileSync(
    join(cwd, "package.json"),
    JSON.stringify(
      {
        name: "e2e-nuxt-fixture",
        private: true,
        dependencies: { nuxt: "^3.0.0" },
      },
      null,
      2,
    ),
  );
  writeFileSync(join(cwd, "nuxt.config.ts"), "export default {}\n");
}
