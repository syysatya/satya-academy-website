// Group class invoices: another student's class in the group calendar, and a missing monthly fee (cloudflare/billing.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleBilling } = await import("../cloudflare/billing.ts");
const T = "a".repeat(64), P = "d".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");

test("other people's classes are found and can be taken out; a ₹0 fee can't be sent", async () => {
  const DB = makeD1(), far = "2099-01-01 00:00:00";
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (901,'adm','Admin','admin','x','x'),(902,'a','Asha','student','x','x'),(903,'b','Ravi','student','x','x'),(904,'c','Solo','student','x','x');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(T)}', 901, '${far}');
    INSERT INTO parents (id, username, display_name, password_hash, password_salt) VALUES (1,'par','Parent','x','x');
    INSERT INTO parent_students (parent_id, user_id) VALUES (1, 902);
    INSERT INTO parent_sessions (token_hash, parent_id, expires_at) VALUES ('${sha(P)}', 1, '${far}');
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('g','Class 10'),('s','Solo Math');
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('g',902),('g',903),('s',904);
    INSERT INTO billing_students (user_id, billing_type, monthly_fee) VALUES (902,'fixed',0),(903,'fixed',5000),(904,'fixed',3000)`);
  const add = (cal, title, day, hour = 14) => DB.raw.prepare("INSERT INTO class_sessions (calendar_id, event_id, title, start_at, end_at) VALUES (?,?,?,?,?)").run(cal, cal + title + day, title, `2026-01-${day}T${hour}:00:00.000Z`, `2026-01-${day}T${hour + 1}:00:00.000Z`);
  for (const d of ["05", "06", "07", "08"]) add("g", "Class 10 Math Class", d);
  add("g", "Class 10 Math Class (make-up)", "09"); add("g", "Harikesh Math Class", "10"); add("g", "Algebra 1 Demo", "11");
  for (const d of ["05", "06", "07"]) add("s", "Solo Math", d); add("s", "Test revision", "08");
  const call = async (path, body, cookie = `sa_session=${T}`) => { const r = await handleBilling(new Request("https://x.org" + path, { method: body ? "POST" : "GET", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }), { DB }); return { status: r.status, ...(await r.json()) }; };
  const list = async () => { await call("/api/admin/invoices/generate", { month: "2026-01" }); return Object.fromEntries((await call("/api/admin/invoices?month=2026-01")).invoices.map((i) => [i.studentName, i])); };
  let d = await list();
  assert.deepEqual(d.Asha.oddClasses.map((o) => o.title), ["Harikesh Math Class", "Algebra 1 Demo"]);
  assert.deepEqual(d.Ravi.oddClasses, d.Asha.oddClasses);
  assert.deepEqual(d.Solo.oddClasses, [], "only group calendars are checked");
  assert.equal(d.Asha.lines.filter((l) => l.included).length, 7);

  for (const o of d.Asha.oddClasses) DB.raw.prepare("UPDATE class_sessions SET hidden = 1 WHERE id = ?").run(o.id); // what the button does
  d = await list();
  assert.deepEqual([d.Asha.lines.filter((l) => l.included).length, d.Asha.oddClasses.length, d.Ravi.total], [5, 0, 5000]);

  assert.equal((await call("/api/admin/invoices/" + d.Asha.id, { status: "sent" })).status, 409, "no fee set");
  DB.raw.exec("UPDATE billing_students SET monthly_fee = 5000 WHERE user_id = 902"); d = await list();
  assert.equal((await call("/api/admin/invoices/" + d.Asha.id, { status: "sent" })).status, 200);
  const seen = await call("/api/parent/invoices", undefined, `sa_parent=${P}`);
  assert.ok(seen.invoices.length === 1 && !JSON.stringify(seen).includes("oddClasses"), "parents never get other children's class titles");
});
