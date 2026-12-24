// AP Calculus AB and BC course packs (cloudflare/course-packs.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleCoursePacks } = await import("../cloudflare/course-packs.ts");
const { handleLearn } = await import("../cloudflare/learn.ts");
const units = Array.from({ length: 11 }, (_, u) => JSON.parse(readFileSync(new URL(`../content/ap-calculus/packs/unit-${u}.json`, import.meta.url), "utf8")));
const all = units.flatMap((u) => u.topics), ADM = "a".repeat(64);
const count = (k, topics) => topics.reduce((n, t) => n + t[k].length, 0), AB = all.filter((t) => !t.bc); // totals grow as units get more questions (scripts/ap-calculus/README.md)
function setup() {
  const DB = makeD1(), run = (sql, ...a) => DB.raw.prepare(sql).run(...a);
  run("INSERT INTO users (id,username,display_name,role,password_hash,password_salt) VALUES (1,'satya','satya','admin','x','y')");
  run("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,1,datetime('now','+1 day'))", createHash("sha256").update(ADM).digest("hex"));
  run("INSERT INTO courses (id,title,published) VALUES (2,'AP Calculus AB',1),(3,'AP Calculus BC',1)");
  const call = async (fn, path, body) => { const r = await fn(new Request("https://satyaacademy.org" + path, { method: body ? "POST" : "GET", headers: { Cookie: "sa_session=" + ADM }, body: body && JSON.stringify(body) }), { DB }); return r.json(); };
  return { run, call, one: (sql) => Object.values(DB.raw.prepare(sql).get())[0], all: (sql) => DB.raw.prepare(sql).all() };
}
const load = async (call, id) => { for (const p of (await call(handleCoursePacks, "/api/course-packs/" + id)).packs) await call(handleCoursePacks, "/api/course-packs/" + id, { pack: p.name }); };

test("the notes: every topic has a lesson and a quiz with four different choices; free response is worth 9 points", () => {
  assert.equal(all.length, 112); assert.equal(all.filter((t) => t.bc).length, 30);
  for (const t of all) {
    assert.ok(t.focus.length > 250 && t.questions.length >= 5, t.lesson);
    assert.equal((t.focus.match(/^:::[a-z]/gm) || []).length, (t.focus.match(/^:::$/gm) || []).length, "boxes close: " + t.lesson);
    for (const q of t.questions) { assert.equal(new Set(q.choices).size, 4, q.stem); assert.ok(q.explanation); }
    for (const q of t.frqs) assert.ok([4, 9].includes(q.rubric.reduce((s, r) => s + r.points, 0)), t.lesson); // short topic question, or exam length
  }
  assert.ok(units.slice(1).every((u) => u.topics.some((t) => t.frqs.length >= 1)));
});

test("AB: fills the empty topics already on the site, keeps Unit 1 and the teacher's text, adds no BC topics", async () => {
  const { run, call, one, all: rows } = setup();
  const old = units.slice(1, 9).flatMap((u) => u.topics.filter((t) => !t.bc).map((t) => ({ ...t, unit: u.name })));
  assert.equal(old.length, 81);
  old.forEach((t, i) => run("INSERT INTO lessons (id,course_id,position,title,unit_title,content,published) VALUES (?,2,?,?,?,?,1)", 100 + i, i + 1, t.lesson, t.unit, i < 16 ? t.focus : i === 20 ? "My own notes" : ""));
  all.slice(1, 17).forEach((t, i) => t.existing.forEach((e, k, _, q = t.questions[k]) => assert.equal(e.stem, q.stem)) || t.questions.slice(0, t.existing.length).forEach((q, k) => run("INSERT INTO lesson_questions (lesson_id,position,stem,choices,correct_index,explanation) VALUES (?,?,?,?,?,?)", 100 + i, k, q.stem, JSON.stringify(q.choices), q.correctIndex, q.explanation)));
  for (let i = 0; i < 2; i++) {
    await load(call, 2);
    assert.equal(one("SELECT COUNT(*) FROM lessons WHERE course_id=2"), 82);
    assert.equal(one("SELECT COUNT(*) FROM lesson_questions"), count("questions", AB));
    assert.equal(one("SELECT COUNT(*) FROM bank_questions WHERE type='frq'"), count("frqs", AB));
  }
  assert.equal(one("SELECT content FROM lessons WHERE id=100"), old[0].focus);
  const mine = one("SELECT content FROM lessons WHERE id=120"); assert.ok(mine.startsWith("My own notes\n\n") && mine.includes(old[20].focus));
  assert.equal(one("SELECT content FROM lessons WHERE id=130"), old[30].focus);
  assert.deepEqual(rows("SELECT title FROM lessons WHERE course_id=2 ORDER BY position LIMIT 2").map((r) => r.title.slice(0, 3)), ["0.1", "1.1"]);
  assert.ok((await call(handleCoursePacks, "/api/course-packs/2")).packs.every((p) => !p.newQuestions && !p.newFrqs));
});

test("BC: an empty course gets all 11 units in order, with quizzes and a 4-part free response", async () => {
  const { call, one } = setup();
  let r = await call(handleCoursePacks, "/api/course-packs/3"); assert.deepEqual([r.packs.length, r.packs.reduce((s, p) => s + p.newQuestions, 0), r.packs.reduce((s, p) => s + p.newFrqs, 0)], [11, count("questions", all), count("frqs", all)]);
  await load(call, 3);
  const d = await call(handleLearn, "/api/learn/courses/3");
  assert.deepEqual(d.lessons.map((l) => l.title), all.map((t) => t.lesson)); assert.deepEqual(d.units.map((u) => u.title), units.map((u) => u.name));
  const last = await call(handleLearn, "/api/learn/lessons/" + d.lessons.at(-1).id);
  assert.equal(last.questions.length, all.at(-1).questions.length); assert.equal(last.frqs[0].maxPoints, 9); assert.match(last.frqs[0].stem, /\*\*Part D\*\*/);
  assert.equal(one("SELECT COUNT(*) FROM lessons WHERE course_id=2"), 0);
});

test("topics whose question-bank skill already exists without a lesson: the skill is linked, everything loads and the banner clears", async () => {
  const { run, call, one } = setup();
  units[3].topics.filter((t) => !t.bc).forEach((t, i) => {
    run("INSERT INTO lessons (id,course_id,position,title,unit_title,content,published) VALUES (?,2,?,?,?,'',1)", 100 + i, i + 1, t.lesson, units[3].name);
    run("INSERT INTO bank_skills (id,course_id,title,position) VALUES (?,2,?,?)", 500 + i, t.lesson, i);
  });
  for (let i = 0; i < 2; i++) {
    await load(call, 2);
    assert.ok((await call(handleCoursePacks, "/api/course-packs/2")).packs.every((p) => !p.newQuestions && !p.newFrqs));
    assert.equal(one("SELECT lesson_id FROM bank_skills WHERE id=500"), 100);
    assert.equal(one("SELECT COUNT(*) FROM bank_skills WHERE course_id=2 AND (lesson_id IS NULL OR unit_id IS NULL)"), 0);
    assert.equal(one("SELECT COUNT(*) FROM bank_questions WHERE type='mcq'"), one("SELECT COUNT(*) FROM lesson_questions"));
    assert.equal(one("SELECT COUNT(*) FROM bank_questions WHERE type='frq'"), count("frqs", AB));
  }
});

test("finished units have at least 15 questions and a free response in every topic, with calculator questions, and the graphs exist", () => {
  const done = units.filter((u, i) => existsSync(new URL(`../scripts/ap-calculus/u${i}-more.md`, import.meta.url)));
  assert.ok(done.length >= 1);
  for (const t of done.flatMap((u) => u.topics)) {
    assert.ok(t.questions.length >= 15 && t.frqs.length === 1, t.lesson); assert.ok(t.questions.filter((q) => q.calculator).length >= 2, t.lesson);
    for (const s of [...t.questions, ...t.frqs].map((q) => q.stem)) for (const m of s.matchAll(/\]\((\/course-img\/[^)]+)\)/g)) assert.ok(readFileSync(new URL("../public" + m[1], import.meta.url)).length > 1000, m[1]);
  }
});
