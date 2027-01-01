// Calculus II lessons: activity, chapter progress, content status, and the answer button in worksheets (cloudflare/lesson-activity.ts, learn-sheets.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleLessonActivity } = await import("../cloudflare/lesson-activity.ts");
const { handleLearnSheets } = await import("../cloudflare/learn-sheets.ts");
const { handleCoursePacks } = await import("../cloudflare/course-packs.ts");
const { handleLearn } = await import("../cloudflare/learn.ts");
const { revealAfter, parseSheet } = await import("../cloudflare/sheet-check.ts");
const sha = (s) => createHash("sha256").update(s).digest("hex"), T = "a".repeat(64), A = "b".repeat(64);
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id,username,display_name,role,password_hash,password_salt) VALUES (1,'admin','Admin','admin','x','y'),(2,'stu','Student','student','x','y'),(3,'out','Other','student','x','y');
    INSERT INTO sessions (token_hash,user_id,expires_at) VALUES ('${sha(T)}',1,datetime('now','+1 day')),('${sha(A)}',2,datetime('now','+1 day')),('${sha("c".repeat(64))}',3,datetime('now','+1 day'));
    INSERT INTO courses (id,title,published) VALUES (19,'Calculus II',1),(20,'AP Calculus BC',1);
    INSERT INTO enrollments (course_id,user_id) VALUES (19,2),(20,2);
    INSERT INTO lessons (id,course_id,position,title,unit_title,published) VALUES (1,19,1,'5.5 The Substitution Rule','Review',1),(2,19,2,'11.3 Integral Test','Series',1),(3,19,3,'11.5 Alternating Series','Series',1),(4,19,4,'7.1 Integration by Parts','Parts',1),(5,20,1,'11.5 Something','X',1),(6,19,5,'7.2 Trigonometric Integrals','Parts',0);`);
  const env = { DB, LEARN_SHEETS: "on" };
  const go = async (h, path, who, body) => { const r = await h(new Request("https://x" + path, { method: body ? "POST" : "GET", headers: { Cookie: who ? `sa_session=${who}` : "", "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }), env); return { status: r.status, d: await r.json() }; };
  return { DB, act: (...a) => go(handleLessonActivity, ...a), sheet: (...a) => go(handleLearnSheets, ...a), packs: (...a) => go(handleCoursePacks, ...a), learn: (...a) => go(handleLearn, ...a) };
}
test("activity: opening is only a start, use is saved once, and it never finishes a lesson", async () => {
  const { act, DB } = setup(), p = "/api/activity/lessons/3";
  let r = (await act(p, A)).d; assert.equal(r.section, "11.5"); assert.equal(r.chapter, "Infinite Sequences and Series"); assert.deepEqual(r.activity, {});
  await act(p, A, { kind: "tool" }); r = (await act(p, A)).d; assert.equal(r.activity.tool.done, false);
  await act(p, A, { kind: "tool", done: true }); await act(p, A, { kind: "tool" }); r = (await act(p, A)).d; assert.equal(r.activity.tool.done, true);
  await act(p, A, { kind: "worksheet", seconds: 60 }); await act(p, A, { kind: "worksheet", seconds: 99999 }); assert.equal((await act(p, A)).d.activity.worksheet.seconds, 150);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM lesson_progress").get().n, 0);
  assert.equal((await act(p, A, { kind: "hack" })).status, 400); assert.equal((await act(p, "", { kind: "tool" })).status, 401); assert.equal((await act(p, "c".repeat(64))).status, 404);
  assert.equal((await act(p, T, { kind: "tool" })).d.saved, false);
  assert.equal((await act("/api/activity/lessons/2", A)).d.section, "11.3"); assert.equal((await act("/api/activity/lessons/1", A)).d.section, ""); assert.equal((await act("/api/activity/lessons/5", A)).d.section, "");
});
test("chapter progress and topics to revise", async () => {
  const { act, DB } = setup(); DB.raw.exec("INSERT INTO lesson_progress (user_id,lesson_id) VALUES (2,3); INSERT INTO lesson_quiz_results (user_id,lesson_id,attempts,best_score,last_score) VALUES (2,3,1,90,90),(2,4,2,55,50)");
  const r = (await act("/api/activity/courses/19", A)).d; assert.equal(r.chapters.length, 5); assert.deepEqual(r.chapters.at(-1), { no: 11, title: "Infinite Sequences and Series", total: 2, done: 1 }); assert.deepEqual(r.revise.map((x) => x.id), [4]);
  assert.deepEqual((await act("/api/activity/courses/20", A)).d.chapters, []);
});
test("content status: admin only, 36 sections, and nothing shows as published that is not there", async () => {
  const { act, DB } = setup(), p = "/api/studio/19"; assert.equal((await act(p, A)).status, 404); assert.equal((await act("/api/studio/20", T)).status, 404);
  const of = (r, no) => r.d.sections.find((s) => s.no === no); let r = await act(p, T);
  assert.equal(r.d.sections.length, 36); assert.equal(of(r, "11.5").items.quiz.status, "Pending"); assert.equal(of(r, "11.5").items.script.status, "Draft"); assert.equal(of(r, "11.5").items.tool.status, "Published"); assert.equal(of(r, "8.1").lessonId, null); assert.equal(of(r, "11.3").sameTitle, false);
  r = await act(p, T, { lessonId: 3, item: "quiz", status: "Published" }); assert.equal(of(r, "11.5").items.quiz.status, "Pending");
  r = await act(p, T, { lessonId: 3, item: "video", status: "Processing" }); assert.equal(of(r, "11.5").items.video.status, "Processing");
  DB.raw.exec("UPDATE lessons SET video_url='https://youtu.be/abcdefghijk',content='x\n:::example A\n:::' WHERE id IN (3,6)"); r = await act(p, T); assert.equal(of(r, "11.5").items.video.status, "Published"); assert.equal(of(r, "11.5").items.examples.status, "Published"); assert.equal(of(r, "7.2").items.content.status, "Draft");
  r = await act(p, T, { lessonId: 3, item: "script", status: "Approved" }); assert.equal(of(r, "11.5").items.script.status, "Approved"); r = await act(p, T, { lessonId: 3, item: "script", status: "" }); assert.equal(of(r, "11.5").items.script.status, "Draft");
  assert.equal((await act(p, T, { lessonId: 5, item: "quiz", status: "Draft" })).status, 404); assert.equal((await act(p, T, { lessonId: 3, item: "quiz", status: "Perfect" })).status, 400);
  assert.equal((await act(p + "/script/11.5", T)).status, 200); assert.equal((await act(p + "/script/11.5", A)).status, 404); assert.equal((await act(p + "/script/7.1", T)).status, 404);
});
test("worksheets: the answer only after three wrong tries, never on homework, and it does not solve the question", async () => {
  assert.equal(revealAfter("a", "AP Precalculus"), 0); assert.equal(revealAfter("a", "Calculus II"), 3); assert.equal(revealAfter("@answers: off\n", "Calculus II"), 0); assert.equal(revealAfter("x\n@answers: 2\n", "AP Precalculus"), 2); assert.ok(!parseSheet("@answers: 2\nHi [[ans: 1]]").md.includes("@answers"));
  const { sheet, DB } = setup(); DB.raw.exec(`INSERT INTO lesson_sheets (id,token,teacher_id,title,source,kind,lesson_id) VALUES (1,'${"1".repeat(24)}',1,'P','Q [[ans: 7]]','practice',3),(2,'${"2".repeat(24)}',1,'H','Q [[ans: 7]]','homework',3); INSERT INTO sheet_access (user_id,sheet_id,open,teacher_id) VALUES (2,1,1,1),(2,2,1,1); INSERT INTO sheet_assignments (sheet_id,user_id,teacher_id) VALUES (2,2,1)`);
  const P = "/api/lsheet/" + "1".repeat(24), H = "/api/lsheet/" + "2".repeat(24), b = { blankId: "b1" };
  assert.equal((await sheet(P, A)).d.revealAfter, 3); assert.equal((await sheet(H, A)).d.revealAfter, 0);
  for (let i = 0; i < 3; i++) { const r = await sheet(P + "/reveal", A, b); assert.equal(r.status, 403); assert.ok(!JSON.stringify(r.d).includes("7")); await sheet(P + "/check", A, { ...b, value: "8" }); await sheet(H + "/check", A, { ...b, value: "8" }); }
  const r = await sheet(P + "/reveal", A, b); assert.equal(r.d.answer, "7"); assert.equal((await sheet(P, A)).d.score.solved, 0); assert.equal((await sheet(H + "/reveal", A, b)).status, 403);
  assert.equal((await sheet(P + "/check", A, { ...b, value: "7" })).d.score.solved, 1); assert.equal(DB.raw.prepare("SELECT first_try FROM lesson_sheet_progress WHERE sheet_id=1").get().first_try, 0);
});
test("the 11.5 pack fills the lesson once and keeps what is there", async () => {
  const { packs, learn, DB } = setup(); DB.raw.exec("UPDATE lessons SET content='My own words' WHERE id=3; INSERT INTO lesson_progress (user_id,lesson_id) VALUES (2,3)");
  assert.equal((await packs("/api/course-packs/19", T, {})).status, 200); await packs("/api/course-packs/19", T, {});
  const l = DB.raw.prepare("SELECT content,objectives FROM lessons WHERE id=3").get(); assert.ok(l.content.startsWith("My own words")); assert.equal(l.content.split("## A series that changes sign").length, 2);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM lesson_questions WHERE lesson_id=3").get().n, 12); assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM lesson_sheets WHERE lesson_id=3 AND kind='homework'").get().n, 1); assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM lesson_progress").get().n, 1);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM courses WHERE title='Calculus II'").get().n, 1); const q = JSON.stringify((await learn("/api/learn/lessons/3", A)).d); assert.ok(!q.includes("correctIndex"));
});
