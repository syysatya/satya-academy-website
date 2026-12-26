// Admin → KPIs (cloudflare/kpis.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleKpis } = await import("../cloudflare/kpis.ts");
const ADMIN = "a".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex"), O = "https://x.org";
const NOW = Date.parse("2026-12-20T00:00:00Z");
const call = async (DB, method, path, body, cookie = `sa_session=${ADMIN}`, origin = O) => {
  const r = await handleKpis(new Request(O + path, { method, headers: { Cookie: cookie, Origin: origin, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }), { DB }, NOW); return { status: r.status, ...(await r.json()) }; };
const get = async (DB, month) => { const d = await call(DB, "GET", "/api/admin/kpis?month=" + month); return { ...d, k: Object.fromEntries((d.kpis || []).map((k) => [k.id, k])) }; };

function setup() {
  const DB = makeD1();
  // November: Asha 4 classes (hourly, ₹1,000), Ravi 2 (fixed $100). December: Asha only. Priya is open 10:00-12:00 IST every day.
  const cls = [["A", "2026-11-02"], ["A", "2026-11-09"], ["A", "2026-11-16"], ["A", "2026-11-23"], ["R", "2026-11-03"], ["R", "2026-11-10"], ["A", "2026-12-07"], ["A", "2026-12-28"], ["T", "2026-11-04"]];
  const hours = JSON.stringify({ tz: "Asia/Kolkata", days: Array(7).fill([[600, 720]]) });
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (901,'adm','Admin','admin','x','x'),(902,'asha','Asha','student','x','x'),(903,'ravi','Ravi','student','x','x'),(904,'test_t','Test','student','x','x');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 901, '2099-01-01 00:00:00');
    INSERT INTO teachers (id, display_name, username, pay_per_class, created_at) VALUES (5,'Priya','priya',500,'2020-01-01 00:00:00');
    INSERT INTO teacher_availability (teacher_id, hours) VALUES (5, '${hours}');
    INSERT INTO calendar_sources (calendar_id, name, teacher_id) VALUES ('A','Asha',5),('R','Ravi',5),('T','Test',5);
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('A',902),('R',903),('T',904);
    INSERT INTO billing_rates (calendar_id, rate) VALUES ('A',1000);
    INSERT INTO billing_students (user_id, billing_type, currency, monthly_fee) VALUES (902,'hourly','INR',0),(903,'fixed','USD',100);
    INSERT INTO payments (token, user_id, currency, amount, paid_at) VALUES ('p1',902,'INR',10000,'2026-11-20 10:00:00');
    INSERT INTO trial_requests (parent_name,email,phone,student_name,grade,subject,curriculum,created_at,demo_at,converted_at,user_id) VALUES
      ('a','a','1','Asha','9','Math','','2026-11-01 10:00:00','2026-11-02T05:00:00.000Z','2026-11-03 10:00:00',902),
      ('b','b','1','Bo','9','Math','','2026-11-05 10:00:00','2026-11-06T05:00:00.000Z',NULL,NULL),
      ('c','c','1','Cy','9','Math','','2026-11-07 10:00:00',NULL,NULL,NULL),('d','d','1','Di','9','Math','','2026-11-08 10:00:00','2026-12-30T05:00:00.000Z',NULL,NULL),
      ('t','t','1','Test kid','9','Math','','2026-11-08 10:00:00',NULL,NULL,NULL);`);
  DB.raw.exec("UPDATE trial_requests SET teacher_id = 5 WHERE student_name = 'Asha'");
  cls.forEach(([c, d], i) => DB.raw.exec(`INSERT INTO class_sessions (calendar_id, event_id, title, start_at, end_at) VALUES ('${c}','e${i}','Math','${d}T04:30:00.000Z','${d}T05:30:00.000Z')`));
  return DB;
}

test("a finished month: every KPI from real records", async () => {
  const DB = setup();
  assert.equal((await call(DB, "POST", "/api/admin/kpis/costs", { month: "2026-11", marketing: "3000", usdInr: "90" })).status, 200);
  const { k } = await get(DB, "2026-11");
  assert.equal(k.leads.value, 4, "test lead left out");
  assert.equal(k.lead_demo.value, 50, "2 of 4; a demo still to come does not count");
  assert.equal(k.demo_paid.value, 50);
  assert.equal(k.cac.value, 3000);
  assert.equal(k.mrr.value, 4000 + 9000, "hourly classes plus $100 at 90");
  assert.equal(k.utilization.value, 10, "6 of 60 hours; the test student's class is not counted");
  assert.equal(k.margin.value, 65, "10,000 less pay for 6 classes and 1 converted demo");
  assert.equal(k.visitors.value, null);
  assert.equal(k.progress.value, null);
});
test("the running month: retention counts classes still to come, margin waits", async () => {
  const { k, running } = await get(setup(), "2026-12");
  assert.equal(running, true);
  assert.equal(k.retention.value, 50); assert.equal(k.mrr.value, 2000);
  assert.equal(k.margin.value, null); assert.equal(k.cac.value, null, "no spend entered is not zero spend");
});
test("visits: daily totals only, logged-in people and other sites left out", async () => {
  const DB = setup();
  await call(DB, "POST", "/api/visit", { monthNew: true }, ""); await call(DB, "POST", "/api/visit", { monthNew: false }, ""); await call(DB, "POST", "/api/visit", { monthNew: true });
  assert.equal((await call(DB, "POST", "/api/visit", { monthNew: true }, "", "https://evil.org")).status, 403);
  assert.deepEqual({ ...DB.raw.prepare("SELECT * FROM site_visits").get() }, { day: "2026-12-20", visitors: 2, month_new: 1 });
  assert.equal((await get(DB, "2026-12")).k.visitors.value, 1);
});
test("admin only, and costs are checked", async () => {
  const DB = setup();
  assert.equal((await call(DB, "GET", "/api/admin/kpis", null, "")).status, 403);
  assert.equal((await call(DB, "POST", "/api/admin/kpis/costs", { month: "2026-12", marketing: "-5" })).status, 400);
  assert.equal((await call(DB, "POST", "/api/admin/kpis/costs", { month: "2020-01", marketing: "5" })).status, 400);
});
