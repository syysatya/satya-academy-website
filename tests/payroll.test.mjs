// Teacher pay (cloudflare/pay.ts) and payroll (cloudflare/payroll.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handlePayroll } = await import("../cloudflare/payroll.ts");
const { handleTeachers } = await import("../cloudflare/teachers.ts");
const { handleReports } = await import("../cloudflare/reports.ts");
const { noShowCheck, monthRange } = await import("../cloudflare/pay.ts");
const { recordJoin, recordLeave } = await import("../cloudflare/attendance.ts");

const sha = (s) => createHash("sha256").update(s).digest("hex"), A = "a".repeat(64), P = "b".repeat(64), Q = "c".repeat(64);
const admin = `sa_session=${A}`, priya = `sa_teacher=${P}`, hina = `sa_teacher=${Q}`;
const ist = new Date(Date.now() + 330 * 60000), prev = (n) => new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth() - n, 1)).toISOString().slice(0, 7);
const M = prev(1), OLD = prev(2), T = (month, day, min = 0) => new Date(Date.parse(`${month}-${String(day).padStart(2, "0")}T10:00:00Z`) + min * 60000).toISOString();
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1,'satya','Satya','admin','x','y'),(2,'asha','Asha','student','x','y'),(3,'test_kid','Test kid','student','x','y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(A)}', 1, datetime('now','+1 day'));
    INSERT INTO teachers (id, display_name, user_id, username, pay_per_class) VALUES (1,'Satya',1,NULL,1000),(5,'Priya',NULL,'priya',650),(6,'Hina',NULL,'hina',500);
    UPDATE teachers SET created_at = '2020-01-01 00:00:00';
    INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha(P)}',5,datetime('now','+1 day')),('${sha(Q)}',6,datetime('now','+1 day'));
    INSERT INTO calendar_sources (calendar_id, name, teacher_id) VALUES ('cA','Asha SAT',5),('cT','Try',5),('cS','Mine',NULL),('cP','Private',NULL);
    INSERT INTO calendar_students VALUES ('cA',2),('cT',3),('cS',2);`);
  const add = (id, cal, month, day, title = "SAT") => DB.raw.prepare("INSERT INTO class_sessions (id,calendar_id,event_id,title,start_at,end_at) VALUES (?,?,?,?,?,?)").run(id, cal, "e" + id, title, T(month, day), T(month, day, 60));
  const mark = (id, m = "no_show") => DB.raw.prepare("INSERT OR REPLACE INTO class_attendance (session_id,user_id,mark) VALUES (?,2,?)").run(id, m);
  const call = async (path, body, cookie = admin) => { const fn = path.includes("earnings") ? handleTeachers : path.includes("reports") ? handleReports : handlePayroll;
    const r = await fn(new Request("https://s.org" + path, { method: body ? "POST" : "GET", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }), { DB }); return { status: r.status, body: await r.json() }; };
  const slip = async (month = M, id = 5) => (await call("/api/admin/payroll?month=" + month)).body.payslips.find((p) => p.teacherId === id);
  const approve = async (month = M) => call("/api/admin/payroll/approve", { teacherId: 5, month, total: (await slip(month)).total });
  return { DB, add, mark, call, slip, approve };
}
const board = async (DB, id, day, inMin, outMin) => { const s = Date.parse(T(M, day)); await recordJoin({ DB }, id, -5, true, s + inMin * 60000); if (outMin != null) await recordLeave(DB, id, -5, s + outMin * 60000); };

test("₹100 only when on time, waited 15 minutes and the student never came", () => {
  const s = T(M, 3), at = (m) => T(M, 3, m);
  assert.equal(noShowCheck(s, at(-5), at(15), false), "");
  assert.match(noShowCheck(s, at(-5), at(14), false), /left after 14 min/);
  assert.match(noShowCheck(s, at(4), at(30), false), /4 min late/);
  assert.match(noShowCheck(s, at(-5), at(20), true), /did open/);
  assert.match(noShowCheck(s, null, null, false), /not seen/);
  assert.match(noShowCheck(s, at(0), null, false), /did not record/);
  assert.match(noShowCheck(s, at(-20), at(-10), false), /after 0 min/);
});

test("earnings, reports and payroll agree; own, test and demo classes stay out", async () => {
  const { DB, add, mark, call, slip } = setup();
  add(1, "cA", M, 2); add(2, "cA", M, 3); mark(2); await board(DB, 2, 3, -3, 16); add(3, "cA", M, 4); mark(3, "cancelled"); add(4, "cA", M, 5, "Demo – SAT");
  add(5, "cT", M, 6); add(6, "cS", M, 7); add(7, "cP", M, 8);
  DB.raw.exec(`INSERT INTO trial_requests (id,parent_name,email,phone,student_name,grade,curriculum,subject,teacher_id,demo_at,converted_at) VALUES (9,'P','p@x.co','1','Aarav','11','US','SAT',5,'${T(OLD, 20)}','${M}-10 08:00:00')`);
  const p = await slip(); assert.equal(p.total, 650 + 100 + 650); assert.deepEqual([p.classes, p.noShows, p.toCheck, p.lines.length], [2, 1, 0, 4]);
  assert.equal((await call("/api/teach/earnings?month=" + M, undefined, priya)).body.total, 1400);
  const pay = (await call("/api/admin/reports?month=" + M)).body.payouts; assert.equal(pay.find((x) => x.name === "Priya").amount, 1400); assert.equal(pay.find((x) => x.name === "Satya").amount, 1000);
  assert.deepEqual((await call("/api/admin/payroll?month=" + M)).body.payslips.map((x) => x.name), ["Priya"]);
});

test("an unclear no-show must be decided; extras, TDS, approve, pay, undo", async () => {
  const { DB, add, mark, call, slip, approve } = setup(), url = "/api/admin/payroll/";
  add(1, "cA", M, 2); add(2, "cA", M, 3); mark(2); await board(DB, 2, 3, 5, 40);
  assert.equal((await slip()).toCheck, 1); assert.equal((await approve()).status, 400);
  assert.equal((await call(url + "save", { teacherId: 5, month: M, decisions: { 2: true }, adjustments: [{ label: "Bonus", amount: "350" }, { label: "Advance", amount: -100 }], tdsRate: 10, note: "Thanks" })).status, 200);
  const p = await slip(); assert.deepEqual([p.gross, p.tds, p.total, p.toCheck], [1000, 100, 900, 0]);
  assert.equal((await call("/api/teach/payslips", undefined, priya)).body.payslips.length, 0, "a draft is not shown to the teacher");
  assert.equal((await call(url + "approve", { teacherId: 5, month: M, total: 1 })).status, 409);
  assert.equal((await approve()).status, 200); assert.equal((await approve()).status, 409);
  DB.raw.exec("UPDATE teachers SET pay_per_class = 9999 WHERE id = 5"); assert.equal((await slip()).total, 900, "locked");
  assert.equal((await call(url + "save", { teacherId: 5, month: M })).status, 409);
  const id = (await slip()).id;
  assert.equal((await call("/api/teach/payslips/" + id, undefined, priya)).body.payslip.total, 900);
  assert.equal((await call("/api/teach/payslips/" + id, undefined, hina)).status, 404, "another teacher's payslip");
  assert.equal((await call("/api/admin/payroll", undefined, priya)).status, 403);
  assert.equal((await call(url + "paid", { id, paidOn: "", method: "UPI" })).status, 400);
  assert.equal((await call(url + "paid", { id, paidOn: M + "-28", method: "UPI", ref: "123" })).status, 200);
  assert.equal((await call(url + "reopen", { id })).status, 409, "a paid payslip can't be reopened directly");
  assert.equal((await call(url + "unpaid", { id })).status, 200); assert.equal((await call(url + "reopen", { id })).status, 200);
  assert.equal((await slip()).status, "draft"); assert.equal((await slip()).adjustments.length, 2, "extras are kept");
});

test("a month can't be approved before it ends", async () => {
  const { DB, call } = setup(), now = monthRange("").month;
  DB.raw.exec("INSERT INTO teacher_payrolls (teacher_id, month, adjustments) VALUES (5, '" + now + "', '[{\"label\":\"x\",\"amount\":5}]')");
  assert.match((await call("/api/admin/payroll/approve", { teacherId: 5, month: now, total: 5 })).body.error, /after it ends/);
});

test("corrections after a month is locked are paid once, in the next month", async () => {
  const { DB, add, mark, slip, approve } = setup();
  add(1, "cA", OLD, 2); add(2, "cA", OLD, 3); mark(2); DB.raw.exec(`INSERT INTO class_joins VALUES (2,-5,1,'${T(OLD, 3)}','${T(OLD, 3, 20)}')`);
  assert.equal((await slip(OLD)).total, 750); assert.equal((await approve(OLD)).status, 200);
  add(3, "cA", M, 2); assert.equal((await slip()).total, 650);
  add(4, "cA", OLD, 9); DB.raw.exec("DELETE FROM class_attendance WHERE session_id = 2"); // a class added late; the no-show was really taught
  const p = await slip(); assert.equal(p.total, 650 + 650 + 550); assert.deepEqual(p.lines.filter((l) => l.from).map((l) => l.key), ["2", "4"]);
  assert.equal((await approve()).status, 200);
  DB.raw.exec("UPDATE teacher_payrolls SET status = 'draft', lines = '[]' WHERE month = '" + OLD + "'");
  assert.equal((await slip(OLD)).total, 750, "class 1 and the ₹100 already due; the rest is on the later payslip");
  DB.raw.exec("UPDATE calendar_sources SET teacher_id = 6 WHERE calendar_id = 'cA'"); assert.equal(await slip(M, 6), undefined, "a class paid to one teacher is not paid again to another");
});

test("classes from before the teacher's account was added wait for the admin's choice", async () => {
  const { DB, add, call, slip, approve } = setup();
  DB.raw.exec(`UPDATE teachers SET created_at = '${M}-10 19:44:01' WHERE id = 5`); // 11th, India time
  add(1, "cA", M, 9); add(2, "cA", M, 10); add(3, "cA", M, 11);
  assert.deepEqual([(await slip()).toCheck, (await slip()).total], [2, 650]); assert.equal((await approve()).status, 400);
  await call("/api/admin/payroll/save", { teacherId: 5, month: M, decisions: { 1: false, 2: true } });
  const p = await slip(); assert.deepEqual([p.toCheck, p.total, p.classes], [0, 1300, 2]);
  assert.equal((await call("/api/teach/earnings?month=" + M, undefined, priya)).body.total, 1300);
});

test("Don't pay on a no-show does not carry over when the class is changed to Present", async () => {
  const { add, mark, call, slip, approve } = setup();
  add(1, "cA", M, 2); mark(1); // the teacher was not on the class board (e.g. it was held on Google Meet)
  await call("/api/admin/payroll/save", { teacherId: 5, month: M, decisions: { 1: false } });
  assert.equal((await slip()).total, 0);
  mark(1, "present");
  const p = await slip(); assert.deepEqual([p.total, p.classes, p.lines[0].kind, p.lines[0].decided], [650, 1, "class", undefined]);
  assert.equal((await call("/api/teach/earnings?month=" + M, undefined, priya)).body.total, 650);
  assert.equal((await approve()).status, 200);
});
