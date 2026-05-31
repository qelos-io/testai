import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { browserbase } from "../src/index.js";

describe("@testingai/mcp-browserbase", () => {
  it("exposes catalogued tools as mocks", () => {
    browserbase.tools.navigate({ url: "https://example.com" });
    browserbase.tools.navigate.toBeCalled(1);
    assert.equal(browserbase.tools.navigate.callCount, 1);
  });
});
