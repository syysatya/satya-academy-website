// "Copy from another course" (cloudflare/course-copy.ts) and shared notes files. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleCourseCopy, suggestUnit } = await import("../cloudflare/course-copy.ts");
const { handlePlatform } = await import("../cloudflare/platform.ts");
const ADM = "a".repeat(64), STU = "b".repeat(64), KEY = "uploads/11111111-1111-1111-1111-111111111111";
function setup() {
  const DB = makeD1(), run = (sql, ...a) => DB.raw.prepare(sql).run(...a), gone = [];
  [[1, "admin", ADM], [2, "student", STU]].forEach(([id, role, t]) => {
    run("INSERT INTO users (id,username,display_name,role,password_hash,password_salt) VALUES (?,?,?,?,'x','y')", id, "u" + id, "u" + id, role);
    run("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,datetime('now','+1 day'))", createHash("sha256").update(t).digest("hex"), id);
  });
  run("INSERT INTO courses (id,title) VALUES (3,'BC'),(23,'Honors')");
  run("INSERT INTO course_units (id,course_id,position,title) VALUES (31,3,1,'Unit 1: Limits'),(32,3,2,'Unit 2: Rates'),(231,23,1,'Unit 1 - Limits'),(232,23,2,'Unit 2 - Rates')");
  run("INSERT INTO bank_skills (id,course_id,unit_id,title) VALUES (900,23,231,'Use limit notation'),(901,23,231,'1.2 B')");
  [[10, "1.1 A", KEY], [11, "1.2 B", ""]].forEach(([id, t, k], i) => {
    run("INSERT INTO lessons (id,course_id,position,title,unit_title,content,file_key,file_name) VALUES (?,3,?,?,'Unit 1: Limits','text',?,'a.pdf')", id, i + 1, t, k);
    run("INSERT INTO bank_skills (id,course_id,unit_id,title,lesson_id) VALUES (?,3,31,?,?)", id, t, id);
    for (let q = 0; q < 3; q++) {
      run("INSERT INTO lesson_questions (id,lesson_id,position,stem,choices,correct_index) VALUES (?,?,?,?,'[\"a\",\"b\"]',1)", id * 10 + q, id, q, "**Low** · Q" + q);
      run("INSERT INTO bank_questions (skill_id,position,stem,difficulty,status,legacy_lesson_question_id) VALUES (?,?,?,'hard','live',?)", id, q, "Q" + q, id * 10 + q);
    }
    run("INSERT INTO bank_questions (skill_id,type,stem,rubric,status) VALUES (?,'frq','F','[1]','live')", id);
  });
  const env = { DB, FILES: { delete: async (k) => { gone.push(k); } } };
  const call = async (fn, path, body, who = ADM) => { const r = await fn(new Request("https://satyaacademy.org" + path, { method: body ? "POST" : "GET", headers: { Cookie: "sa_session=" + who, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }), env); return { status: r.status, ...(await r.json()) }; };
  return { run, gone, call, all: (sql) => DB.raw.prepare(sql).all().map((r) => ({ ...r })), one: (sql) => Object.values(DB.raw.prepare(sql).get())[0] };
}
const copy = { from: 3, unit: "Unit 1: Limits", to: "Unit 1 - Limits" };

test("units are matched by name, whatever comes before it", () => {
  const mine = ["Unit 1 - Limits and Continuity", "Unit 7 - Differential Equations", "Honors Extension - Advanced Integration Techniques", "Honors Extension - Parametric and Polar Calculus", "Honors Extension - Infinite Sequences and Series"];
  assert.equal(suggestUnit("Unit 1: Limits and Continuity", mine), mine[0]);
  assert.equal(suggestUnit("Unit 9: Parametric Equations, Polar Coordinates, and Vector-Valued Functions", mine), mine[3]);
  assert.equal(suggestUnit("Unit 10: Infinite Sequences and Series", mine), mine[4]);
  assert.equal(suggestUnit("Unit 0: The AP Calculus Exam", mine), "");
});
test("copies topics, notes, quizzes and bank questions; a second run adds nothing; the source is unchanged", async () => {
  const s = setup(), src = () => JSON.stringify([s.all("SELECT * FROM lessons WHERE course_id=3"), s.all("SELECT * FROM lesson_questions WHERE lesson_id<12"), s.all("SELECT * FROM bank_questions WHERE skill_id<12")]), before = src();
  const r = await s.call(handleCourseCopy, "/api/course-copy/23", copy);
  assert.deepEqual([r.topics, r.notes, r.questions], [2, 1, 6]);
  assert.deepEqual(s.all("SELECT title,unit_title u,file_key k,content c FROM lessons WHERE course_id=23 ORDER BY position"), [{ title: "1.1 A", u: "Unit 1 - Limits", k: KEY, c: "text" }, { title: "1.2 B", u: "Unit 1 - Limits", k: "", c: "text" }]);
  const bank = "FROM bank_questions b JOIN bank_skills k ON k.id=b.skill_id JOIN lessons l ON l.id=k.lesson_id WHERE l.course_id=23";
  assert.equal(s.one(`SELECT COUNT(*) ${bank}`), 8);
  assert.equal(s.one(`SELECT COUNT(*) ${bank} AND b.type='mcq' AND b.difficulty='hard' AND EXISTS (SELECT 1 FROM lesson_questions q WHERE q.id=b.legacy_lesson_question_id AND q.lesson_id=l.id)`), 6);
  assert.equal(s.one("SELECT lesson_id IS NOT NULL FROM bank_skills WHERE id=901"), 1, "a topic with the same name is linked");
  assert.equal(s.one("SELECT COUNT(*) FROM bank_skills WHERE id=900 AND lesson_id IS NULL"), 1, "the syllabus topics stay");
  const again = await s.call(handleCourseCopy, "/api/course-copy/23", copy);
  assert.deepEqual([again.topics, again.notes, again.questions], [0, 0, 0]);
  assert.equal(s.one(`SELECT COUNT(*) ${bank}`), 8);
  assert.equal(src(), before);
});
test("a later run brings new notes but keeps the teacher's own text", async () => {
  const s = setup(); await s.call(handleCourseCopy, "/api/course-copy/23", copy);
  s.run("UPDATE lessons SET content='mine' WHERE course_id=23"); s.run("UPDATE lessons SET file_key='uploads/2',file_name='n.pdf',content='new' WHERE id=11");
  assert.equal((await s.call(handleCourseCopy, "/api/course-copy/23", copy)).notes, 1);
  assert.deepEqual(s.all("SELECT content c,file_name f FROM lessons WHERE course_id=23 AND title='1.2 B'"), [{ c: "mine", f: "n.pdf" }]);
});
test("a shared PDF is deleted only with the last topic that uses it", async () => {
  const s = setup(); await s.call(handleCourseCopy, "/api/course-copy/23", copy);
  await s.call(handlePlatform, `/api/admin/lessons/${s.one("SELECT id FROM lessons WHERE course_id=23 AND title='1.1 A'")}/delete`, {});
  assert.deepEqual(s.gone, []);
  await s.call(handlePlatform, "/api/admin/lessons/10/delete", {});
  assert.deepEqual(s.gone, [KEY]);
});
test("admin only, and not from the same course", async () => {
  const s = setup();
  assert.equal((await s.call(handleCourseCopy, "/api/course-copy/23", copy, STU)).status, 404);
  assert.equal((await s.call(handleCourseCopy, "/api/course-copy/3", copy)).status, 400);
  assert.equal(s.one("SELECT COUNT(*) FROM lessons WHERE course_id=23"), 0);
});
