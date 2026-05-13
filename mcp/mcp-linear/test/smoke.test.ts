import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { linear } from "../src/index.js";

describe("@testingai/mcp-linear", () => {
  it("exposes catalogued tools as mocks", () => {
    linear.tools.list_issues({});
    linear.tools.list_issues.toBeCalled(1);
    assert.equal(linear.tools.list_issues.callCount, 1);
  });
});
