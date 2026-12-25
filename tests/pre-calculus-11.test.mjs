// Pre-Calculus 11 (BC): content/pre-calculus-11, written with scripts/pre-calculus-11/build.py. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { loadPack } = await import("../cloudflare/course-packs.ts");
const file = (f) => new URL("../" + f, import.meta.url), packs = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => JSON.parse(readFileSync(file(`content/pre-calculus-11/packs/unit-${n}.json`), "utf8"))), topics = packs.flatMap((p) => p.topics);

test("9 chapters and 65 lessons; quizzes of 8, practice tests of 15 plus 2 written; every picture exists", () => {
  assert.deepEqual(packs.map((p) => p.topics.length), [8, 5, 8, 7, 6, 10, 10, 5, 6]);
  assert.deepEqual(topics.map((t) => t.position), topics.map((_, i) => i));
  const seen = new Set(), at = [0, 0, 0, 0];
  for (const p of packs) assert.match(p.topics.at(-1).lesson, /Practice Test$/);
  for (const t of topics) {
    const exam = t.lesson.endsWith("Practice Test"); assert.equal(t.questions.length, exam ? 15 : 8, t.lesson); assert.equal(t.frqs.length, exam ? 2 : 0);
    for (const q of t.questions) { assert.equal(new Set(q.choices).size, 4); assert.ok(q.choices[q.correctIndex] && q.explanation); assert.ok(!seen.has(q.stem), q.stem); seen.add(q.stem); at[q.correctIndex]++; }
    for (const q of t.frqs) assert.equal(q.rubric.length, 4);
  }
  assert.ok(at.every((n) => n > 583 * .2 && n < 583 * .3), "right answers are spread over A-D: " + at);
  for (const [, url] of JSON.stringify(topics).matchAll(/\((\/course-img\/[^)]+)\)/g)) assert.ok(existsSync(file("public" + url)), url);
});

test("the course file and the packs load once, in order, and repeating changes nothing", async () => {
  const DB = makeD1(), one = (s) => Object.values(DB.raw.prepare(s).get())[0], sql = readFileSync(file("content/pre-calculus-11/course.sql"), "utf8");
  for (let i = 0; i < 2; i++) {
    DB.raw.exec(sql); const id = one("SELECT id FROM courses WHERE title='Pre-Calculus 11' AND published=0");
    for (const p of packs) await loadPack(DB, id, p);
    assert.equal(one("SELECT COUNT(*) FROM courses"), 1); assert.equal(one("SELECT COUNT(*) FROM course_units WHERE description<>''"), 9); assert.equal(one("SELECT COUNT(*) FROM course_units"), 9);
    assert.equal(one("SELECT COUNT(*) FROM lessons l JOIN course_units u ON u.title=l.unit_title"), 65);
    assert.equal(one("SELECT COUNT(*) FROM lesson_questions"), 583); assert.equal(one("SELECT COUNT(*) FROM bank_questions WHERE type='mcq'"), 583); assert.equal(one("SELECT COUNT(*) FROM bank_questions WHERE type='frq'"), 18);
    assert.equal(one("SELECT COUNT(*) FROM bank_skills s JOIN lessons l ON l.id=s.lesson_id"), 65);
    assert.equal(one("SELECT COUNT(*) FROM lessons WHERE LENGTH(content)-LENGTH(REPLACE(content,'## In this lesson',''))<>17"), 0);
  }
  assert.equal(one("SELECT group_concat(position) FROM (SELECT position FROM course_units ORDER BY position)"), packs.map((p) => p.topics[0].position).join());
});
