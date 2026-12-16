import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeSearch, readCatalogState } from "../workbench-catalog.js";

test("search normalizes Vietnamese case, accents and đ", () => {
  assert.equal(normalizeSearch(" ĐIỀU CHỈNH "), "dieu chinh");
});

test("catalog validates its schema, deduplicates known IDs and caps history", () => {
  const ids = new Set(["a", "b", "c", "d", "e", "f"]);
  assert.deepEqual(readCatalogState({ schemaVersion: 2 }, ids).recent, []);
  assert.deepEqual(readCatalogState({
    schemaVersion: 1, favorites: ["a", "a", "gone"], recent: ["gone", "b", "b", "c", "d", "e", "f", "a"]
  }, ids), { schemaVersion: 1, favorites: ["a"], recent: ["b", "c", "d", "e", "f"] });
});
