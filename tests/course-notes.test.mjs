// File names of notes PDFs -> chapter and topic name (public/course-notes.js). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const module = { exports: {} };
new Function("module", readFileSync(new URL("../public/course-notes.js", import.meta.url), "utf8"))(module);
const { parseNoteName, unitForChapter } = module.exports;

test("chapter and topic name from the file name", () => {
  const p = (f) => { const r = parseNoteName(f); return [r.chapter, r.title]; };
  assert.deepEqual(p("C06-02 Exercise 6.1.pdf"), [6, "Exercise 6.1"]);
  assert.deepEqual(p("C06-02_Exercise_6.1.PDF"), [6, "Exercise 6.1"]);
  assert.deepEqual(p("12.3 Volume.pdf"), [12, "12.3 Volume"]);
  assert.deepEqual(p("Chapter 6 - Triangles.pdf"), [6, "Chapter 6 - Triangles"]);
  assert.deepEqual(p("Exercise 14.1.pdf"), [14, "Exercise 14.1"]);
  assert.deepEqual(p("2026 plan.pdf"), [0, "2026 plan"]);
});
test("the matching unit", () => {
  const u = ["Chapter 1: Real Numbers", "Unit 10 - Circles", "3. Lines", "Revision"].map((title) => ({ title }));
  assert.deepEqual([1, 10, 3, 4, 0].map((n) => unitForChapter(u, n)), [0, 1, 2, -1, -1]);
});
