import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { figma } from "../src/index.js";

describe("@testingai/mcp-figma", () => {
  it("exposes catalogued tools as mocks", () => {
    figma.tools.get_design_context("url");
    figma.tools.get_design_context.toBeCalled(1);
    assert.equal(figma.tools.get_design_context.callCount, 1);
  });
});
