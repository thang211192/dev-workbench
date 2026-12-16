import assert from "node:assert/strict";
import test from "node:test";
import { describeResult } from "../live-js-editor.js";

const copy = { noValue: "none", truncated: "…cut" };

test("describeResult formats snippet values", () => {
  assert.equal(describeResult(undefined, copy), "none");
  assert.equal(describeResult(null, copy), "null");
  assert.equal(describeResult("vi", copy), '"vi"');
  assert.equal(describeResult({ a: [1] }, copy), '{\n  "a": [\n    1\n  ]\n}');
  const long = describeResult("x".repeat(5000), copy);
  assert.equal(long.length, 4000 + "…cut".length);
  assert.ok(long.endsWith("…cut"));
});
