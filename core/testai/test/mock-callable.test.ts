import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createMcp } from "../src/mcp/create-mcp.js";
import {
  createMockCallable,
  isMockCallable,
} from "../src/mcp/mock-callable.js";
import { defineMcpStub } from "../src/mcp/stub-factory.js";

describe("MockCallable", () => {
  it("tracks callCount, calls, and supports toBeCalled / reset", () => {
    const fn = createMockCallable("demo.t");
    fn("a");
    fn(1, 2);
    assert.equal(fn.callCount, 2);
    assert.deepEqual(fn.calls, [["a"], [1, 2]]);
    fn.toBeCalled(2);
    fn.reset();
    assert.equal(fn.callCount, 0);
    assert.deepEqual(fn.calls, []);
  });

  it("mockImplementation runs the impl and forwards return", () => {
    const fn = createMockCallable<[a: number, b: number], number>("demo.add");
    fn.mockImplementation((a, b) => a + b);
    assert.equal(fn(2, 3), 5);
    assert.equal(fn.callCount, 1);
  });

  it("mockReturnValue forces a fixed return for every call", () => {
    const fn = createMockCallable<[], string>("demo.const");
    fn.mockReturnValue("hi");
    assert.equal(fn(), "hi");
    assert.equal(fn(), "hi");
    assert.equal(fn.callCount, 2);
  });

  it("reset clears the implementation as well", () => {
    const fn = createMockCallable("demo.reset");
    fn.mockReturnValue(42);
    assert.equal(fn(), 42);
    fn.reset();
    assert.equal(fn(), undefined);
  });

  it("isMockCallable identifies created mocks", () => {
    assert.equal(isMockCallable(createMockCallable("x")), true);
    assert.equal(
      isMockCallable(() => undefined),
      false,
    );
    assert.equal(isMockCallable(undefined), false);
  });
});

describe("McpToolMap proxy (defineMcpStub / createMcp)", () => {
  it("seeds named tools as MockCallables", () => {
    const stub = defineMcpStub("demo", ["foo", "bar"]);
    assert.ok(isMockCallable(stub.tools.foo));
    assert.ok(isMockCallable(stub.tools.bar));
  });

  it("direct function assignment wraps into the existing mock (preserves identity)", () => {
    const stub = defineMcpStub("demo", ["search"]);
    const before = stub.tools.search;
    let calls = 0;
    (stub.tools as Record<string, unknown>).search = (q: string) => {
      calls += 1;
      return { ok: true, q };
    };
    const after = stub.tools.search;
    assert.equal(after, before, "mock identity should survive assignment");
    const result = stub.tools.search("hello") as { ok: boolean; q: string };
    assert.equal(result.ok, true);
    assert.equal(result.q, "hello");
    assert.equal(calls, 1);
    after.toBeCalled(1);
  });

  it("assigning a MockCallable swaps the slot", () => {
    const stub = defineMcpStub("demo", ["a"]);
    const fresh = createMockCallable("demo.a").mockReturnValue("v");
    stub.tools.a = fresh;
    assert.equal(stub.tools.a, fresh);
    assert.equal(stub.tools.a(), "v");
  });

  it("rejects non-function, non-mock values", () => {
    const stub = defineMcpStub("demo", ["x"]);
    assert.throws(
      () => {
        (stub.tools as Record<string, unknown>).x = 42;
      },
      /tool value must be a function or MockCallable/,
    );
  });

  it("createMcp also supports the Proxy semantics", () => {
    const stub = createMcp({ id: "custom" });
    assert.ok(isMockCallable(stub.tools.default_tool));
    (stub.tools as Record<string, unknown>).default_tool = () => "hi";
    assert.equal(stub.tools.default_tool(), "hi");
    stub.tools.default_tool.toBeCalled(1);
  });

  it("resetAll() clears every seeded tool (defineMcpStub)", () => {
    const stub = defineMcpStub("demo", ["foo", "bar"]);
    stub.tools.foo.mockReturnValue(1);
    stub.tools.bar("x");
    stub.resetAll();
    assert.equal(stub.tools.bar.callCount, 0);
    assert.equal(stub.tools.foo(), undefined);
    stub.tools.foo.toBeCalled(1);
    stub.tools.bar.toBeCalled(0);
  });

  it("resetAll() applies to tools added on the Proxy at runtime", () => {
    const stub = defineMcpStub("demo", ["a"]);
    (stub.tools as Record<string, unknown>).b = () => 1;
    stub.tools.b();
    stub.resetAll();
    stub.tools.b.toBeCalled(0);
  });

  it("createMcp exposes resetAll", () => {
    const a = createMockCallable("x.a");
    const stub = createMcp({ id: "x", tools: { a } });
    stub.tools.a();
    stub.resetAll();
    stub.tools.a.toBeCalled(0);
    assert.equal(stub.tools.a(), undefined);
  });
});
