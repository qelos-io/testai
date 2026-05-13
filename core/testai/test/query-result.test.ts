import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { emptyQueryResult } from "../src/query-result.js";

describe("QueryResult", () => {
  it("emptyQueryResult exposes empty response and string[] trace", () => {
    const r = emptyQueryResult();
    assert.equal(r.response, "");
    assert.ok(Array.isArray(r.trace));
    assert.ok(r.trace.every((x) => typeof x === "string"));
    assert.deepEqual(r.trace, []);
  });
});
