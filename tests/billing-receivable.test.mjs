// Archived students are never billed, and the Receivable tab (cloudflare/billing.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleBilling } = await import("../cloudflare/billing.ts");
const T = "a".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex"), IST = 330 * 60000;
const month = new Date(Date.now() + IST).toISOString().slice(0, 7), [y, mo] = month.split("-").map(Number);
const prev = new Date(Date.UTC(y, mo - 2, 1)).toISOString().slice(0, 7), start = Date.UTC(y, mo - 1, 1) - IST, iso = (ms) => new Date(ms).toISOString();

function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, active, password_hash, password_salt) VALUES (901,'adm','Admin','admin',1,'x','x'),(902,'a','Asha','student',1,'x','x'),(903,'b','Ravi','student',1,'x','x'),(904,'c','Old','student',0,'x','x'),(905,'d','Paid','student',1,'x','x'),(906,'e','Pack','student',1,'x','x'),(907,'test_x','Tst','student',1,'x','x');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(T)}', 901, '2099-01-01 00:00:00');
    INSERT INTO billing_students (user_id, billing_type, monthly_fee, prepaid) VALUES (902,'hourly',0,0),(903,'fixed',5000,0),(904,'fixed',9000,0),(905,'fixed',700,0),(906,'hourly',0,1),(907,'fixed',50,0);
    INSERT INTO invoices (id, user_id, month, currency, billing_type, total, status, adjustments) VALUES
      (1,902,'${month}','INR','hourly',1,'draft','[{"label":"Book","amount":100}]'),(2,904,'${month}','INR','fixed',9000,'draft','[]'),(3,905,'${month}','INR','fixed',700,'paid','[]'),
      (4,903,'${prev}','INR','fixed',4000,'sent','[]'),(5,904,'${prev}','INR','fixed',300,'sent','[]'),(6,902,'${prev}','INR','hourly',250,'draft','[]')`);
  for (const u of [902, 903, 904, 905, 906, 907]) {
    DB.raw.exec(`INSERT INTO calendar_sources (calendar_id, name) VALUES ('c${u}','Math'); INSERT INTO calendar_students (calendar_id, user_id) VALUES ('c${u}',${u}); INSERT INTO billing_rates (calendar_id, rate) VALUES ('c${u}', 6000)`);
    const add = (id, a, b) => DB.raw.prepare("INSERT INTO class_sessions (calendar_id, event_id, title, start_at, end_at) VALUES (?,?,'Math',?,?)").run("c" + u, id + u, iso(a), iso(b));
    add("done", start, start + 60000 * 0.6); add("next", Date.now() + 3600000, Date.now() + 7200000);
  }
  const call = async (path, body, cookie = `sa_session=${T}`) => { const r = await handleBilling(new Request("https://x.org" + path, { method: body ? "POST" : "GET", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }), { DB }); return { status: r.status, ...(await r.json()) }; };
  return { DB, call };
}

test("archived students: no new drafts, old drafts hidden and unsendable, sent invoices still owed", async () => {
  const { DB, call } = setup();
  await call("/api/admin/invoices/generate", { month });
  const r = await call("/api/admin/invoices?month=" + month);
  assert.deepEqual([r.invoices.some((i) => i.studentName === "Old"), r.archivedDrafts], [false, ["Old"]]);
  assert.ok(r.otherDues.some((d) => d.studentName === "Old"), "already sent: still owed");
  for (const status of ["sent", "paid"]) assert.equal((await call("/api/admin/invoices/2", { status })).status, 409);
  assert.equal((await call("/api/admin/invoices/5", { status: "paid" })).status, 200, "a sent one can still be marked paid");
  DB.raw.exec("DELETE FROM invoices WHERE id = 2"); await call("/api/admin/invoices/generate", { month });
  assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM invoices WHERE user_id = 904 AND month = ?").get(month).n, 0);
  DB.raw.exec("UPDATE users SET active = 1 WHERE id = 904"); await call("/api/admin/invoices/generate", { month });
  assert.ok((await call("/api/admin/invoices?month=" + month)).invoices.some((i) => i.studentName === "Old"), "switched on again: billed again");
});

test("receivable: worked out live up to now; packages, archived and test accounts out", async () => {
  const { DB, call } = setup();
  assert.equal((await call("/api/admin/receivables", undefined, "")).status, 401);
  const r = await call("/api/admin/receivables");
  assert.deepEqual(r.rows.map((x) => [x.name, x.month, x.status, x.amount, x.classes]), [
    ["Asha", month, "unsent", 160, 1], ["Old", prev, "sent", 300, null], ["Paid", month, "paid", 700, 0], ["Ravi", prev, "sent", 4000, null], ["Ravi", month, "unsent", 5000, 1]]);
  assert.deepEqual(r.drafts.map((x) => [x.name, x.amount]), [["Asha", 250]]);
  assert.equal(DB.raw.prepare("SELECT total FROM invoices WHERE id = 1").get().total, 1, "read only");
});
