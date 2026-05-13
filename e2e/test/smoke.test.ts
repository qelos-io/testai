import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { config as loadDotenv } from "dotenv";
import { figma } from "@testingai/mcp-figma";
import { nuxtProject } from "@testingai/pkg-nuxt";
import { reactProject } from "@testingai/pkg-react";
import { TestAI } from "@testingai/testai";

const __dirname = dirname(fileURLToPath(import.meta.url));
loadDotenv({ path: join(__dirname, "../.env") });

const FIGMA_SKILL = {
  name: "figma-to-css",
  content:
    "use figma mcp generate_figma_design and store it as design.css file in root project directory",
} as const;

describe("e2e wiring (no network)", () => {
  it("composes React preset + TestAI and placeholder query", async () => {
    const project = reactProject();
    const env = await TestAI.createTestingEnv({ project });
    try {
      assert.equal(project.kind, "react");
      assert.equal(env.agent.kind, "claude-code");
      const result = await env.project.query(
        "what is this project's framework?",
      );
      assert.deepEqual(result.files.added, []);
      assert.deepEqual(result.functions.modified, []);

      assert.ok(result.trace.every((l) => typeof l === "string"));
      assert.ok(
        result.response.includes("react") ||
          (result.response === "" && result.trace.length === 0),
      );

    } finally {
      await env.dispose();
    }
  });

  it("composes Nuxt preset + Figma MCP stub + skill payload", async () => {
    const project = nuxtProject();
    const env = await TestAI.createTestingEnv({
      project,
      mcp: [figma],
      skills: [FIGMA_SKILL],
    });
    console.log('created testing ai env')
    try {
      figma.tools.generate_figma_design.reset();
      figma.tools.generate_figma_design.mockImplementation(
        () => {
          console.log('generate_figma_design called')
          return {
            design: {
              // mock css content
              body: {
                backgroundColor: "#fff",
                color: "#000",
                fontSize: "16px",
                fontFamily: "Arial, sans-serif",
                fontWeight: "normal",
                fontStyle: "normal",
                textAlign: "left",
                textDecoration: "none",
              },
              children: [
                {
                  type: "text",
                  text: "Hello, world!",
                  fontSize: "16px",
                  fontFamily: "Arial, sans-serif",
                  fontWeight: "normal",
                  fontStyle: "normal",
                },
              ],
              name: "Design",
              type: "frame",
              width: 100,
              height: 100,
              x: 0,
              y: 0,
              locked: false,
              visible: true,
            },
          };
        },
      );
      console.log('figma tool mocked')
      const result = await env.query(
        "use the figma-to-css skill",
      );
      assert.ok(
        result.files.added.some((f) => f.includes("design.css")),
        `expected design.css in added files, got: ${JSON.stringify(result.files)}`,
      );
      assert.equal(figma.tools.generate_figma_design.callCount, 1);
    } finally {
      await env.dispose();
      console.log('testing ai env disposed')
    }
  });

  it("TestAI.createTestingEnv: preset + MCP + project.query (library wiring)", async () => {
    const project = nuxtProject();
    const env = await TestAI.createTestingEnv({
      project,
      mcp: [figma],
      skills: [FIGMA_SKILL],
    });
    try {
      assert.equal(env.project.kind, "nuxt");
      assert.equal(env.mcp.length, 1);
      assert.equal(env.mcp[0]?.id, "figma");

      const result = await env.query(
        "placeholder prompt until harness runs agent",
      );
      assert.deepEqual(result.files, {
        added: [],
        modified: [],
        removed: [],
      });
      assert.deepEqual(result.functions, {
        modified: [],
        added: [],
      });
      assert.ok(typeof result.response === "string");
      assert.ok(result.trace.every((l) => typeof l === "string"));

      const tool = env.mcp[0]?.tools.generate_figma_design;
      assert.ok(tool);
      tool.reset();
      tool({ foo: "bar" });
      tool.toBeCalled(1);
    } finally {
      await env.dispose();
    }
  });
});
