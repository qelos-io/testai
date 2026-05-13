import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { datadog } from "../src/index.js";

describe("@testingai/mcp-datadog", () => {
  it("exposes catalogued tools as mocks", () => {
    datadog.tools.search_datadog_logs("q");
    datadog.tools.search_datadog_logs.toBeCalled(1);
    assert.equal(datadog.tools.search_datadog_logs.callCount, 1);
  });
});
