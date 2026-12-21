// Sheets attached to lessons: bulk import, the 80% first-try rule, locking, redo and the teacher's unlock. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleLearnSheets } = await import("../cloudflare/learn-sheets.ts");
const { handleLearn } = await import("../cloudflare/learn.ts");
const sha = (s) => createHash("sha256").update(s).digest("hex");

async function setup() {
  const DB = makeD1(), T = "a".repeat(64), S = "b".repeat(64);
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'admin', 'Admin', 'admin', 'x', 'y'), (2, 'stu', 'Student', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(T)}', 1, datetime('now', '+1 day')), ('${sha(S)}', 2, datetime('now', '+1 day'));
    INSERT INTO courses (id, title, published) VALUES (7, 'AP Precalculus', 1);
    INSERT INTO enrollments (user_id, course_id) VALUES (2, 7);
    INSERT INTO lessons (id, course_id, position, title, unit_title) VALUES (71, 7, 1, '1.1 Change in Tandem', 'Unit 1'), (72, 7, 2, '1.2 Rates of Change', 'Unit 1'), (73, 7, 3, '1.3 Rates in Polynomials', 'Unit 1');
    INSERT INTO sheet_live (user_id, lesson_id, teacher_id, expires_at) VALUES (2, 71, 1, datetime('now', '+2 hours')), (2, 72, 1, datetime('now', '+2 hours')), (2, 73, 1, datetime('now', '+2 hours'));`);
  const env = { DB, LEARN_SHEETS: "on" };
  const req = (path, cookie, body, method) => new Request("https://x" + path, { method: method || (body ? "POST" : "GET"), headers: { Cookie: `sa_session=${cookie}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  return { DB, T, S, sheets: (p, c, b, m) => handleLearnSheets(req(p, c, b, m), env), learn: (p, c, b) => handleLearn(req(p, c, b), env) };
}
const FIVE = "A [[ans: 1]] [[ans: 2]] [[ans: 3]] [[ans: 4]] [[ans: 5]]";

test("bulk import creates, attaches, updates and reports problems", async () => {
  const { T, sheets } = await setup();
  const text = `=== 1.1 Notes | notes | AP Precalculus | 1.1 ===\n${FIVE}\n=== 1.1 Practice | practice | AP Precalculus | 1.1 Change in Tandem ===\n${FIVE}\n=== 1.1 Homework | hw | AP Precalculus | 1.1 ===\n${FIVE}\n=== Loose | notes | AP Precalculus | 9.9 ===\n${FIVE}\n=== Bad | notes | | ===\nno blanks\n=== Odd | quiz | | ===\n${FIVE}`;
  const r = await (await sheets("/api/teach/lsheets/bulk", T, { text })).json();
  assert.deepEqual(r.results.map((x) => x.status), ["created", "created", "created", "created", "skipped", "skipped"]);
  assert.match(r.results[3].message, /no lesson matches/);
  const again = await (await sheets("/api/teach/lsheets/bulk", T, { text })).json();
  assert.deepEqual(again.results.slice(0, 4).map((x) => x.status), ["updated", "updated", "updated", "updated"]);
  const list = await (await sheets("/api/teach/lsheets", T)).json();
  assert.equal(list.sheets.length, 4); assert.equal(list.sheets.filter((x) => x.lessonId === 71).length, 3);
  const idx = await (await sheets("/api/teach/lesson-index", T)).json();
  assert.equal(idx.courses[0].lessons.length, 3);
});

test("80% first-try completes the lesson and opens the next; locked until then; redo; teacher unlock", async () => {
  const { DB, T, S, sheets, learn } = await setup();
  const r = await (await sheets("/api/teach/lsheets/bulk", T, { text: `=== 1.1 Notes | notes | AP Precalculus | 1.1 ===\n${FIVE}\n=== 1.1 HW | homework | AP Precalculus | 1.1 ===\nB [[ans: 9]]\n=== 1.2 P | practice | AP Precalculus | 1.2 ===\nC [[ans: 1]]` })).json();
  assert.equal(r.results.length, 3);
  const mine = (await (await sheets("/api/teach/lsheets", T)).json()).sheets, notes = mine.find((x) => x.kind === "notes"), hw = mine.find((x) => x.kind === "homework");
  DB.raw.exec(`INSERT INTO sheet_assignments (sheet_id, user_id, teacher_id) VALUES (${hw.id}, 2, 1)`);
  const course = await (await learn("/api/learn/courses/7", S)).json();
  assert.deepEqual(course.lessons.map((l) => l.locked), [false, true, true]);
  assert.equal((await learn("/api/learn/lessons/72", S)).status, 403);
  const check = async (tok, id, v) => (await (await sheets(`/api/lsheet/${tok}/check`, S, { blankId: id, value: v })).json());
  // 4 of 5 right first time (80%), one wrong first
  for (const [i, v] of [["b1", "1"], ["b2", "2"], ["b3", "3"], ["b4", "4"], ["b5", "x"]]) await check(notes.token, i, v);
  let last = await check(notes.token, "b5", "5");
  assert.equal(last.lessonScore.percent, 80); assert.equal(last.lessonScore.complete, true);
  assert.equal((await learn("/api/learn/lessons/72", S)).status, 200);
  assert.deepEqual((await (await learn("/api/learn/courses/7", S)).json()).lessons.map((l) => l.locked), [false, false, true]);
  const les = await (await learn("/api/learn/lessons/71", S)).json();
  assert.equal(les.sheets.length, 2); assert.equal(les.sheetScore.complete, true);
  assert.ok(!JSON.stringify(les).includes('"answers"'));
  // homework does not count toward the lesson
  const h = await check(hw.token, "b1", "9"); assert.equal(h.lessonScore.total, 5);
  // teacher opens lesson 3 for this student
  assert.equal((await sheets("/api/teach/lessons/73/unlock", T, { userId: 2 })).status, 200);
  assert.equal((await learn("/api/learn/lessons/73", S)).status, 200);
  await sheets("/api/teach/lessons/73/unlock", T, { userId: 2, unlocked: false });
  assert.equal((await learn("/api/learn/lessons/73", S)).status, 403);
});

test("a student under 80% can redo; below-80 does not unlock", async () => {
  const { T, S, sheets, learn } = await setup();
  await sheets("/api/teach/lsheets/bulk", T, { text: `=== N | notes | AP Precalculus | 1.1 ===\n${FIVE}` });
  const tok = (await (await sheets("/api/teach/lsheets", T)).json()).sheets[0].token;
  const check = async (id, v) => (await sheets(`/api/lsheet/${tok}/check`, S, { blankId: id, value: v })).json();
  for (const id of ["b1", "b2", "b3"]) { await check(id, "wrong"); await check(id, String(id.slice(1))); }
  await check("b4", "4"); const end = await check("b5", "5");
  assert.equal(end.lessonScore.percent, 40); assert.equal(end.lessonScore.complete, false);
  assert.equal((await learn("/api/learn/lessons/72", S)).status, 403);
  assert.equal((await learn("/api/learn/lessons/71/sheets/redo", S, {})).status, 200);
  const again = await (await sheets(`/api/lsheet/${tok}`, S)).json();
  assert.deepEqual(again.done, {}); assert.equal(again.score.solved, 0);
  assert.equal((await learn("/api/learn/lessons/71/sheets/redo", S, {})).status, 400); // nothing left to redo
});
