import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { slack } from "../src/index.js";

describe("@testingai/mcp-slack", () => {
  it("exposes catalogued tools as mocks", () => {
    slack.tools.slack_send_message({ text: "hi" });
    slack.tools.slack_send_message.toBeCalled(1);
    assert.equal(slack.tools.slack_send_message.callCount, 1);
  });
});
