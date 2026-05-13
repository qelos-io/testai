import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import {
  ANTHROPIC_API_KEY_ENV,
  ANTHROPIC_AUTH_TOKEN_ENV,
  ANTHROPIC_BASE_URL_ENV,
  claudeCode,
  TESTAI_CLAUDE_TOKEN_ENV,
} from "../src/agents/index.js";
import {
  isTestaiManagedTempCwd,
  materializeClaudeProjectLayout,
} from "../src/materialize-claude-layout.js";
import { createProject, createPresetProject } from "../src/projects/index.js";
import { TestAI } from "../src/testing-env.js";

describe("materializeClaudeProjectLayout", () => {
  it("writes .claude skills, agents, and commands", async () => {
    const cwd = mkdtempSync(join(tmpdir(), "testai-layout-"));
    const { skills } = await materializeClaudeProjectLayout({
      cwd,
      skills: [{ name: "demo-skill", content: "# Body\n" }],
      agents: [{ name: "demo-agent", content: "## Agent prompt" }],
      commands: ["# Title\nRun checks"],
    });
    assert.deepEqual(skills, ["demo-skill"]);
    assert.match(
      readFileSync(join(cwd, ".claude/skills/demo-skill/SKILL.md"), "utf8"),
      /Body/,
    );
    assert.equal(
      readFileSync(join(cwd, ".claude/agents/demo-agent.md"), "utf8"),
      "## Agent prompt",
    );
    assert.match(
      readFileSync(join(cwd, ".claude/commands/title.md"), "utf8"),
      /Run checks/,
    );
  });

  it("isTestaiManagedTempCwd matches preset roots", () => {
    const cwd = mkdtempSync(join(tmpdir(), "testai-nuxt-"));
    assert.equal(isTestaiManagedTempCwd(cwd), true);
    const other = mkdtempSync(join(tmpdir(), "other-"));
    assert.equal(isTestaiManagedTempCwd(other), false);
  });
});

describe("TestAI.createTestingEnv layout", () => {
  it("auto-materializes skills on preset temp cwd", async () => {
    const project = createPresetProject({ kind: "nuxt" });
    assert.ok(isTestaiManagedTempCwd(project.cwd));
    const env = await TestAI.createTestingEnv({
      project,
      skills: [{ name: "figma-to-css", content: "use figma" }],
    });
    try {
      const md = readFileSync(
        join(project.cwd, ".claude/skills/figma-to-css/SKILL.md"),
        "utf8",
      );
      assert.match(md, /use figma/);
    } finally {
      await env.dispose();
    }
  });

  it("throws when layout is needed but cwd is not materializable", async () => {
    const cwd = mkdtempSync(join(tmpdir(), "other-proj-"));
    await assert.rejects(
      async () => {
        await TestAI.createTestingEnv({
          project: createProject({ cwd }),
          skills: [{ name: "x", content: "y" }],
        });
      },
      /materializeLayout/,
    );
  });

  it("materializes on arbitrary cwd when materializeLayout is true", async () => {
    const cwd = mkdtempSync(join(tmpdir(), "other-opt-"));
    const env = await TestAI.createTestingEnv({
      project: createProject({ cwd }),
      materializeLayout: true,
      commands: ["# my-cmd\nhello"],
    });
    try {
      assert.match(
        readFileSync(join(cwd, ".claude/commands/my-cmd.md"), "utf8"),
        /hello/,
      );
    } finally {
      await env.dispose();
    }
  });

  it("TestingEnv.query still rejects for third-party gateway without token after materialize", async () => {
    const project = createPresetProject({ kind: "react" });
    const env = await TestAI.createTestingEnv({
      project,
      skills: [{ name: "s", content: "c" }],
      agent: claudeCode({ token: "" }),
    });
    const backup = {
      testai: process.env[TESTAI_CLAUDE_TOKEN_ENV],
      authToken: process.env[ANTHROPIC_AUTH_TOKEN_ENV],
      apiKey: process.env[ANTHROPIC_API_KEY_ENV],
      baseUrl: process.env[ANTHROPIC_BASE_URL_ENV],
    };
    delete process.env[TESTAI_CLAUDE_TOKEN_ENV];
    delete process.env[ANTHROPIC_AUTH_TOKEN_ENV];
    delete process.env[ANTHROPIC_API_KEY_ENV];
    process.env[ANTHROPIC_BASE_URL_ENV] = "https://openrouter.ai/api";
    try {
      await assert.rejects(
        async () => {
          await env.query("hi");
        },
        /Missing Claude API token/,
      );
    } finally {
      if (backup.testai !== undefined)
        process.env[TESTAI_CLAUDE_TOKEN_ENV] = backup.testai;
      if (backup.authToken !== undefined)
        process.env[ANTHROPIC_AUTH_TOKEN_ENV] = backup.authToken;
      if (backup.apiKey !== undefined)
        process.env[ANTHROPIC_API_KEY_ENV] = backup.apiKey;
      if (backup.baseUrl === undefined) delete process.env[ANTHROPIC_BASE_URL_ENV];
      else process.env[ANTHROPIC_BASE_URL_ENV] = backup.baseUrl;
      await env.dispose();
    }
  });
});
