// The master worksheet library: locks by learning plan, the teacher's choice, homework dates, and approval. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleLearnSheets } = await import("../cloudflare/learn-sheets.ts");
const { handleWorksheetLibrary } = await import("../cloudflare/worksheet-library.ts");
const { planLessons } = await import("../cloudflare/sheet-state.ts");
const sha = (s) => createHash("sha256").update(s).digest("hex");
const A = "a".repeat(64), H = "d".repeat(64), S = "b".repeat(64), R = "c".repeat(64);
// Admin (teacher 1), Hina (teacher 9) who teaches Asha (2) but not Ravi (3). Asha's plan puts Unit 2 before Unit 1 and leaves out Unit 3.
async function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1,'admin','Admin','admin','x','y'),(2,'asha','Asha','student','x','y'),(3,'ravi','Ravi','student','x','y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(A)}',1,datetime('now','+1 day')),('${sha(S)}',2,datetime('now','+1 day')),('${sha(R)}',3,datetime('now','+1 day'));
    INSERT INTO teachers (id, display_name, username, password_hash, password_salt) VALUES (9,'Hina','hina','x','y');
    INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha(H)}',9,datetime('now','+1 day'));
    INSERT INTO calendar_sources (calendar_id, name, teacher_id) VALUES ('c1','Asha class',9); INSERT INTO calendar_students (calendar_id, user_id) VALUES ('c1',2);
    INSERT INTO courses (id, title, published) VALUES (8,'Algebra 2',1); INSERT INTO lessons (id, course_id, position, title) VALUES (88,8,1,'1.1 Z');
    INSERT INTO courses (id, title, published, grade) VALUES (7,'AP Precalculus',1,'Grades 10–12 · AP');
    INSERT INTO course_units (id, course_id, position, title) VALUES (901,7,1,'Unit 1'),(902,7,2,'Unit 2'),(903,7,3,'Unit 3');
    INSERT INTO lessons (id, course_id, position, title, unit_title) VALUES (71,7,1,'1.1 A','Unit 1'),(72,7,2,'1.2 B','Unit 1'),(81,7,3,'2.1 C','Unit 2'),(82,7,4,'2.2 D (no worksheets)','Unit 2'),(91,7,5,'3.1 E','Unit 3');
    INSERT INTO student_plans (user_id, course_id, units) VALUES (2,7,'[{"unitId":902,"include":true},{"unitId":901,"include":true},{"unitId":903,"include":false}]');
    UPDATE calendar_sources SET course_id = 7;`);
  const env = { DB, LEARN_SHEETS: "on" };
  const call = async (path, c, body, method) => { const req = () => new Request("https://x" + path, { method: method || (body ? "POST" : "GET"), headers: { Cookie: c === H ? "sa_teacher=" + c : "sa_session=" + c, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const r = (await handleWorksheetLibrary(req(), env)) || (await handleLearnSheets(req(), env)); return { status: r.status, ...(await r.json()) }; };
  const mk = (c, title, kind, lessonId) => call("/api/teach/lsheets", c, { title, kind, lessonId, source: "[[ans: 1]] [[ans: 2]] [[show: x]]" });
  return { DB, call, mk };
}
const byTitle = (r) => Object.fromEntries(r.items.map((x) => [x.title, x.access]));

test("plan order: chosen units in the plan's own order, left-out units are gone, lessons linked by skill count too", () => {
  const cu = [{ id: 1, title: "Unit 1" }, { id: 2, title: "Unit 2" }], ls = [{ id: 10, unit: "unit 1 " }, { id: 11, unit: "Other" }, { id: 20, unit: "Unit 2" }];
  assert.deepEqual(planLessons([{ unitId: 2 }, { unitId: 1, include: true }], cu, ls, [{ unitId: 1, lessonId: 11 }]), [20, 10, 11]);
  assert.deepEqual(planLessons([{ unitId: 2, include: false }, { unitId: 99 }], cu, ls, []), []);
});
test("locks follow the student's plan, one worksheet at a time; the teacher's choice wins; a locked link is not sent", async () => {
  const { call, mk } = await setup(); const t = {};
  for (const [n, k, l] of [["A", "notes", 71], ["B", "practice", 72], ["C", "notes", 81], ["C2", "practice", 81], ["HW", "homework", 81], ["E", "notes", 91]]) t[n] = await mk(A, n, k, l);
  let r = await call("/api/student/worksheets", S);
  assert.deepEqual(r.items.map((x) => x.title), ["C", "C2", "HW", "A", "B"]); // Unit 2 first; 3.1 is not in the plan
  assert.deepEqual(byTitle(r), { C: "open", C2: "locked", HW: "not_given", A: "locked", B: "locked" }); assert.equal(r.items[1].after, "C");
  assert.ok(r.items.every((x) => (x.access === "open") === !!x.token)); assert.equal((await call("/api/lsheet/" + t.A.token, S)).code, "locked"); assert.equal((await call("/api/lsheet/" + t.E.token, S)).code, "locked");
  const solve = async (n) => { for (const [b, v] of [["b1", "1"], ["b2", "2"]]) assert.equal((await call(`/api/lsheet/${t[n].token}/check`, S, { blankId: b, value: v })).correct, true); };
  await solve("C"); r = byTitle(await call("/api/student/worksheets", S)); assert.deepEqual([r.C2, r.A], ["open", "locked"]); await solve("C2"); // homework that is not given holds nobody up
  assert.deepEqual(byTitle(await call("/api/student/worksheets", S)), { C: "open", C2: "open", HW: "not_given", A: "open", B: "locked" }); // 2.2 has no worksheets, so it holds nobody up
  // the teacher unlocks B early, locks A, then leaves both to the plan again
  assert.equal((await call("/api/teach/wslib/access", H, { sheetIds: [t.B.id], userIds: [2], open: true })).status, 200); await call("/api/teach/wslib/access", H, { sheetIds: [t.A.id], userIds: [2], open: false });
  r = byTitle(await call("/api/student/worksheets", S)); assert.deepEqual([r.A, r.B], ["locked", "open"]); assert.equal((await call("/api/lsheet/" + t.B.token, S)).status, 200);
  await call("/api/teach/wslib/access", H, { sheetIds: [t.A.id, t.B.id], userIds: [2], open: null }); r = byTitle(await call("/api/student/worksheets", S)); assert.deepEqual([r.A, r.B], ["open", "locked"]);
  assert.equal((await call("/api/teach/wslib/access", H, { sheetIds: [t.B.id], userIds: [3], open: true })).status, 403); assert.equal((await call("/api/teach/wslib/access", S, { sheetIds: [t.B.id], userIds: [2], open: true })).status, 401);
  assert.equal((await call("/api/teach/wslib/student/3", H)).status, 403); assert.equal((await call("/api/teach/wslib/student/2", H)).items.length, 5);
  assert.deepEqual((await call("/api/student/worksheets", R)).items, []); // no plan, nothing given
});
test("homework: the course's teacher gives it; late homework stays open and is marked late", async () => {
  const { call, mk } = await setup(), hw = await mk(A, "HW", "homework", 81), P = "/api/lsheet/" + hw.token, give = (due) => call(`/api/teach/lsheets/${hw.id}/assign`, H, { userIds: [2], due });
  assert.equal((await call(P, S)).code, "not_assigned"); assert.equal((await give("2999-01-01")).status, 200); assert.equal((await call(P, S)).status, 200);
  await call(P + "/check", S, { blankId: "b1", value: "1" }); await give("2000-01-01");
  const x = (await call("/api/student/worksheets", S)).items[0]; assert.deepEqual([x.access, x.late, x.due, !!x.token], ["open", true, "2000-01-01", true]);
  assert.equal((await call(P + "/check", S, { blankId: "b2", value: "2" })).correct, true); assert.equal((await call("/api/student/worksheets", S)).items[0].late, false);
  assert.equal((await call(`/api/teach/lsheets/${hw.id}/assign`, H, { userIds: [3], due: "" })).status, 403);
});
test("an allowed teacher's worksheet waits for the admin; changing an approved one keeps the old text for students until approved", async () => {
  const { call, mk } = await setup(); assert.equal((await call("/api/teach/wslib/teacher", A, { id: 9, add: true })).status, 200);
  const w = await mk(H, "New", "notes", 81), P = "/api/lsheet/" + w.token;
  assert.equal(w.waiting, true); assert.equal((await call(P, S)).code, "not_ready"); assert.equal((await call("/api/student/worksheets", S)).items.length, 0); assert.equal((await call(P, H)).owner, true);
  assert.equal((await call(`/api/teach/wslib/${w.id}/review`, H, { approve: true })).status, 403);
  await call(`/api/teach/wslib/${w.id}/review`, A, { approve: false, note: "Fix 2" }); assert.deepEqual((await call("/api/teach/wslib", H)).sheets.map((s) => [s.status, s.note]), [["changes", "Fix 2"]]);
  await call(`/api/teach/wslib/${w.id}/review`, A, { approve: true }); assert.equal((await call(P, S)).status, 200);
  const e = await call("/api/teach/lsheets", H, { id: w.id, title: "New 2", kind: "notes", lessonId: 81, source: "[[ans: 9]]" }); assert.equal(e.waiting, true);
  assert.equal((await call(P, S)).title, "New"); assert.equal((await call(P + "?draft=1", A)).title, "New 2"); assert.equal((await call(P + "?draft=1", S)).title, "New");
  await call(`/api/teach/wslib/${w.id}/review`, A, { approve: true }); const st = (await call("/api/student/worksheets", S)).items[0]; assert.deepEqual([st.title, st.total], ["New 2", 1]);
  // another teacher's approved worksheet can be used but not changed
  const a = await mk(A, "Admin's", "practice", 81); assert.equal(a.waiting, false); const v = await call("/api/lsheet/" + a.token, H); assert.deepEqual([v.owner, v.canEdit], [true, false]);
  assert.equal((await call("/api/teach/lsheets", H, { id: a.id, title: "X", kind: "notes", lessonId: 81, source: "[[ans: 9]]" })).status, 404); assert.equal((await call("/api/teach/lsheets/" + a.id, H, null, "DELETE")).status, 404);
});
test("a teacher's own copy is saved, and is only theirs", async () => {
  const { call, mk } = await setup(), a = await mk(A, "W", "notes", 81), P = "/api/lsheet/" + a.token;
  await call(P + "/check", H, { blankId: "b1", value: "1", student: -9 }); assert.equal((await call(P + "?s=-9", H)).done.b1, "1");
  assert.equal((await call(P + "?s=-9", A)).status, 403); assert.equal((await call(P + "?s=-1", H)).status, 403); assert.equal((await call(P, S)).done.b1, undefined);
});
test("shelves: the admin sets a course's curriculum and grade; the library is off with the switch", async () => {
  const { call } = await setup(); assert.equal((await call("/api/teach/wslib/course", H, { id: 7, curriculum: "X" })).status, 403);
  await call("/api/teach/wslib/course", A, { id: 7, curriculum: "AP (College Board)", grade: "Grades 10–12" }); assert.deepEqual((await call("/api/teach/wslib", H)).courses.map((c) => [c.curriculum, c.grade]), [["AP (College Board)", "Grades 10–12"]]);
  const off = await handleWorksheetLibrary(new Request("https://x/api/student/worksheets", { headers: { Cookie: "sa_session=" + S } }), { DB: (await setup()).DB }); assert.equal((await off.json()).off, true);
});
test("security: a teacher sees, opens and gives only worksheets of the courses they teach", async () => {
  const { DB, call, mk } = await setup(), mine = await mk(A, "Mine", "notes", 81), other = await mk(A, "Other", "notes", 88), ohw = await mk(A, "Other HW", "homework", 88), loose = await mk(A, "Loose", "notes", 0);
  let lib = await call("/api/teach/wslib", H); assert.deepEqual(lib.sheets.map((s) => s.title), ["Mine"]); assert.deepEqual(lib.courses.map((c) => c.id), [7]); assert.equal(lib.teachers, undefined);
  assert.equal((await call("/api/lsheet/" + mine.token, H)).key.b1, "1");
  for (const x of [other, loose]) for (const p of ["", "/students", "?s=2"]) { const r = await call("/api/lsheet/" + x.token + p, H); assert.deepEqual([r.status, r.code, r.key, r.md], [403, "not_your_course", undefined, undefined]); }
  assert.equal((await call("/api/teach/wslib/access", H, { sheetIds: [mine.id, other.id], userIds: [2], open: true })).status, 403);
  assert.equal((await call(`/api/teach/lsheets/${ohw.id}/assign`, H, { userIds: [2] })).status, 404); assert.equal((await call("/api/teach/lessons/88/unlock", H, { userId: 2 })).status, 403);
  await call("/api/teach/wslib/access", A, { sheetIds: [other.id], userIds: [2], open: true }); // the student's other course stays with its own teacher
  assert.deepEqual((await call("/api/teach/wslib/student/2", H)).items.map((x) => x.title), ["Mine"]); assert.equal((await call("/api/teach/wslib/student/2", A)).items.length, 2);
  DB.raw.exec("UPDATE calendar_sources SET course_id = NULL"); lib = await call("/api/teach/wslib", H); assert.deepEqual([lib.sheets.length, lib.courses.length], [0, 0]); assert.equal((await call("/api/lsheet/" + mine.token, H)).status, 403);
});
test("security: only the admin, or a teacher the admin allows, can add worksheets", async () => {
  const { call, mk } = await setup(), a = await mk(A, "W", "notes", 81);
  assert.equal((await mk(H, "X", "notes", 81)).code, "cannot_add"); assert.equal((await call("/api/teach/lsheets/bulk", H, { text: "=== X | notes | AP Precalculus | 2.1 ===\n[[ans: 1]]" })).status, 403); assert.equal((await call("/api/teach/lsheets/" + a.id, H, null, "DELETE")).status, 403);
  assert.equal((await call("/api/teach/wslib/teacher", H, { id: 9, add: true })).status, 403); await call("/api/teach/wslib/teacher", A, { id: 9, add: true });
  assert.deepEqual((await call("/api/teach/wslib", A)).teachers, [{ id: 9, name: "Hina", courses: "AP Precalculus", canAdd: true }]);
  assert.equal((await mk(H, "Wrong course", "notes", 88)).status, 403); assert.deepEqual((await call("/api/teach/lesson-index", H)).courses.map((c) => c.id), [7]);
  const w = await mk(H, "Ok", "notes", 81); assert.equal(w.waiting, true); await call(`/api/teach/wslib/${w.id}/review`, A, { approve: true });
  assert.equal((await call("/api/teach/lsheets/" + w.id, H, null, "DELETE")).status, 403); // in use: only the admin deletes it
  await call("/api/teach/wslib/teacher", A, { id: 9, add: false }); assert.equal((await mk(H, "Y", "notes", 81)).status, 403); assert.equal((await call("/api/lsheet/" + w.token, H)).canEdit, false);
});
