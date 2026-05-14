import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { datadog } from "@testingai/mcp-datadog";
import {
  ANTHROPIC_API_KEY_ENV,
  ANTHROPIC_AUTH_TOKEN_ENV,
  ANTHROPIC_BASE_URL_ENV,
  CLAUDE_MODEL_ENV,
  claudeCode,
  TESTAI_CLAUDE_TOKEN_ENV,
} from "../src/agents/index.js";
import { createProject, WORKSPACE_PROJECT_KIND } from "../src/projects/index.js";
import { TestAI } from "../src/testing-env.js";

describe("TestAI public surface", () => {
  it("createTestingEnv defaults agent to claudeCode", async () => {
    const backupModel = process.env[CLAUDE_MODEL_ENV];
    delete process.env[CLAUDE_MODEL_ENV];
    try {
      const env = await TestAI.createTestingEnv({
        project: createProject(process.cwd()),
      });
      assert.equal(env.agent.kind, "claude-code");
      assert.equal(env.agent.options.model, "auto");
    } finally {
      if (backupModel !== undefined) process.env[CLAUDE_MODEL_ENV] = backupModel;
      else delete process.env[CLAUDE_MODEL_ENV];
    }
  });

  it("claudeCode picks up CLAUDE_MODEL when model option is omitted", async () => {
    const backupModel = process.env[CLAUDE_MODEL_ENV];
    process.env[CLAUDE_MODEL_ENV] = "openrouter/free";
    try {
      const env = await TestAI.createTestingEnv({
        project: createProject(process.cwd()),
      });
      assert.equal(env.agent.options.model, "openrouter/free");
    } finally {
      if (backupModel !== undefined) process.env[CLAUDE_MODEL_ENV] = backupModel;
      else delete process.env[CLAUDE_MODEL_ENV];
    }
  });

  it("respects explicit claudeCode options", async () => {
    const env = await TestAI.createTestingEnv({
      agent: claudeCode({ model: "opus" }),
      project: createProject(process.cwd()),
    });
    assert.equal(env.agent.options.model, "opus");
  });

  it("createProject(string) targets an existing workspace", () => {
    const p = createProject("./my-demo-project");
    assert.equal(p.cwd, "./my-demo-project");
    assert.equal(p.kind, WORKSPACE_PROJECT_KIND);
  });

  it("project.query returns structured placeholder", async () => {
    const env = await TestAI.createTestingEnv({
      project: createProject(process.cwd()),
    });
    const result = await env.project.query("do something");
    assert.deepEqual(result.files.added, []);
    assert.deepEqual(result.functions.modified, []);
  });

  it("TestingEnv.query throws for third-party gateway without API token", async () => {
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
      const env = await TestAI.createTestingEnv({
        project: createProject(process.cwd()),
        agent: claudeCode({ token: "" }),
      });
      await assert.rejects(
        async () => {
          await env.query("hello");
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
    }
  });

  it("createTestingEnv rejects invalid queryMaxAttempts", async () => {
    await assert.rejects(
      TestAI.createTestingEnv({
        project: createProject(process.cwd()),
        queryMaxAttempts: 0,
      }),
      /queryMaxAttempts must be a positive integer/,
    );
    await assert.rejects(
      TestAI.createTestingEnv({
        project: createProject(process.cwd()),
        queryMaxAttempts: 1.5,
      }),
      /queryMaxAttempts must be a positive integer/,
    );
  });

  it("MCP tool stubs track calls for assertions", async () => {
    const logs = datadog.tools.search_datadog_logs;
    logs("a");
    logs("b");
    logs.toBeCalled(2);
    assert.throws(() => logs.toBeCalled(1), /expected 1 call/);
  });
});
