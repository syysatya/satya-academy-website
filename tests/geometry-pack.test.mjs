// High School Geometry unit packs: built from the lesson files, load once, and never duplicate lessons already in the course.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync } from "node:fs";
import { makeD1 } from "./helpers/d1.mjs";
import { build } from "../scripts/high-school-geometry/build-pack.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { loadPack, quizStem } = await import("../cloudflare/course-packs.ts");
const packs = build();

test("the packs in Git match the lesson files (run scripts/high-school-geometry/build-pack.mjs)", () =>
  packs.forEach((p, i) => assert.deepEqual(JSON.parse(readFileSync(`content/high-school-geometry/packs/unit-${i + 1}.json`, "utf8")), JSON.parse(JSON.stringify(p)))));

test("loading adds every lesson and quiz once, and keeps lessons that are already there", async () => {
  const DB = makeD1(), run = (s, ...a) => DB.raw.prepare(s).run(...a), one = (s) => Object.values(DB.raw.prepare(s).get())[0], p = packs[0], t = p.topics[0];
  run("INSERT INTO courses (id,title,published) VALUES (16,'High School Geometry',1)"); run("INSERT INTO course_units (course_id,position,title) VALUES (16,1,?)", p.name);
  run("INSERT INTO lessons (id,course_id,position,title,unit_title,content,published) VALUES (245,16,1,?,?,?,1)", t.lesson, p.name, t.focus);
  t.questions.forEach((q, i) => run("INSERT INTO lesson_questions (lesson_id,position,stem,choices,correct_index,explanation) VALUES (245,?,?,?,?,?)", i + 1, quizStem(q), JSON.stringify(q.choices), q.correctIndex, q.explanation));
  run("INSERT INTO bank_skills (id,course_id,unit_id,title) VALUES (675,16,NULL,'Parallel Lines and Transversals')"); // a topic from the course outline
  for (let i = 0; i < 2; i++) for (const x of packs) await loadPack(DB, 16, x);
  const n = packs.flatMap((x) => x.topics).length;
  assert.equal(one("SELECT COUNT(*) FROM lessons"), n); assert.equal(one("SELECT COUNT(*) FROM lesson_questions"), 15 * n); assert.equal(one("SELECT COUNT(*) FROM bank_questions"), 15 * n);
  assert.equal(one("SELECT COUNT(DISTINCT lesson_id) FROM lesson_questions"), n); assert.equal(one("SELECT COUNT(*) FROM course_units"), packs.length);
  assert.equal(one("SELECT title FROM bank_skills WHERE id=675"), "2.1 Parallel Lines and Transversals"); assert.equal(one("SELECT COUNT(*) FROM bank_skills"), n);
  assert.equal(one("SELECT content FROM lessons WHERE id=245"), t.focus);
  assert.match(one("SELECT stem FROM lesson_questions WHERE lesson_id<>245 LIMIT 1"), /^\*\*(Low|Medium|High)\*\* · /);
});
