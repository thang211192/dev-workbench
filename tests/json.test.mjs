import assert from "node:assert/strict";
import { test } from "node:test";
import "../json-engine.js";

const { tokenize, format, indexValues } = globalThis.devWorkbenchJsonEngine;

test("format preserves duplicate keys, large integers and spaces inside strings", () => {
  const tokens = tokenize(' { "id": 9007199254740993, "id": "a b" } ');
  assert.equal(format(tokens, 0), '{"id":9007199254740993,"id":"a b"}');
  assert.equal(format(tokens, 4), '{\n    "id": 9007199254740993,\n    "id": "a b"\n}');
  assert.throws(() => tokenize('{"id":}'), SyntaxError);
});

test("tree indexes array positions, escaped JSON pointers and bounded token ranges", () => {
  const tokens = tokenize('{"a/b~":[true,{"v":null}]}');
  const { entries, limited } = indexValues(tokens);
  assert.deepEqual(entries.map(entry => entry.path), ["", "/a~1b~0", "/a~1b~0/0", "/a~1b~0/1", "/a~1b~0/1/v"]);
  assert.equal(format(tokens.slice(entries[1].start, entries[1].end), 0), '[true,{"v":null}]');
  assert.equal(limited, false);
  assert.equal(indexValues(tokens, 2).limited, true);
});
