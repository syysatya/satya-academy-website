// Microsoft Excel course: content/excel, built with scripts/excel/build.py. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { loadPack } = await import("../cloudflare/course-packs.ts");
const at = (f) => new URL("../" + f, import.meta.url), packs = [1, 2, 3, 4, 5, 6].map((n) => JSON.parse(readFileSync(at(`content/excel/packs/unit-${n}.json`), "utf8"))), topics = packs.flatMap((p) => p.topics), sql = readFileSync(at("content/excel/course.sql"), "utf8");
const w = { katex: null, addEventListener() {} }; new Function("window", "document", "esc", readFileSync(at("public/markdown.js"), "utf8"))(w, { addEventListener() {}, head: { insertAdjacentHTML() {}, append() {} }, getElementById: () => null, createElement: () => ({}) }, (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"));

test("Units 1 to 5 are complete: every lesson has all its parts, a quiz with true/false, and valid answers", () => {
  assert.deepEqual(packs.map((p) => p.topics.length), [13, 15, 14, 13, 14, 1]); const seen = new Set(), spot = [0, 0, 0, 0];
  for (const t of topics.slice(0, 69)) {
    assert.ok(t.objectives.split("\n").length >= 2, t.lesson); assert.match(t.focus, /\*\*Before you start:\*\*/, t.lesson);
    if (!/ Exam and /.test(t.lesson)) for (const h of ["## Step by step", "## Where this is used", "## Guided practice", "## Independent practice", "## Common mistakes", "## Key takeaways", "## Homework", "/course-img/excel/"])
      if (!(h === "## Step by step" && /^(1\.10|3\.11) /.test(t.lesson))) assert.ok(t.focus.includes(h), `${t.lesson}: ${h}`);
    assert.ok(t.questions.length >= 8, t.lesson);
  }
  for (const t of topics) for (const q of t.questions) {
    assert.ok([2, 4].includes(q.choices.length) && new Set(q.choices).size === q.choices.length && q.choices[q.correctIndex] && q.explanation, q.stem);
    assert.ok(!seen.has(q.stem), q.stem); seen.add(q.stem); if (q.choices.length === 4) spot[q.correctIndex]++;
  }
  const n = spot.reduce((a, b) => a + b); assert.ok(spot.every((x) => x > n * .18 && x < n * .32), "answers are spread over A-D: " + spot);
});
test("every picture and workbook in the lessons exists and becomes a real link", () => {
  const all = topics.map((t) => t.focus).join("\n"), files = [...all.matchAll(/\((\/course-(?:img|files)\/[^)]+)\)/g)].map((m) => m[1]);
  assert.ok(files.length > 100); for (const f of files) assert.ok(existsSync(at("public" + f)), f);
  const html = topics.map((t) => w.lessonHtml(t.focus)).join(""); assert.ok(!html.includes("](/") && !/tex-pending/.test(html));
  assert.match(html, /<a href="\/course-files\/excel\/unit-1-practice\.xlsx" class="btn"/);
  assert.ok(!w.lessonHtml("[x](/course-files/../api/files/1.xlsx)").includes("<a "));
  assert.equal(readdirSync(at("public/course-files/excel")).filter((f) => !f.endsWith("-solution.xlsx") && !/^(unit-|sales-2026-)/.test(f)).length, 8);
});
test("the outline and the packs load once as a draft, and loading again changes nothing", async () => {
  const DB = makeD1(), one = (s) => Object.values(DB.raw.prepare(s).get())[0];
  for (let i = 0; i < 2; i++) {
    DB.raw.exec(sql); const id = one("SELECT id FROM courses WHERE title='Microsoft Excel – Beginner to Advanced' AND published=0"); for (const p of packs) { assert.equal(p.course, "Microsoft Excel – Beginner to Advanced"); await loadPack(DB, id, p); }
    assert.equal(one("SELECT COUNT(*) FROM courses"), 1); assert.equal(one("SELECT COUNT(*) FROM course_units WHERE description<>''"), 6); assert.equal(one("SELECT COUNT(*) FROM lessons"), 82);
    assert.equal(one("SELECT COUNT(*) FROM lessons WHERE content<>''"), 70); assert.equal(one("SELECT COUNT(*) FROM lesson_questions"), topics.flatMap((t) => t.questions).length); assert.equal(one("SELECT COUNT(*) FROM bank_skills WHERE lesson_id IS NOT NULL"), 82);
  }
  assert.equal(one("SELECT content FROM lessons WHERE title='1.1 Introduction to Microsoft Excel'"), topics[0].focus);
});
