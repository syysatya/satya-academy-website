// Previous dues on invoices (cloudflare/billing.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleBilling } = await import("../cloudflare/billing.ts");
const ADMIN = "a".repeat(64), PAR = "d".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");

function setup() {
  const DB = makeD1(), far = "2099-01-01 00:00:00";
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (901,'adm','Admin','admin','x','x'),(902,'asha','Asha','student','x','x'),(903,'ravi','Ravi','student','x','x'),(904,'zed','Zed','student','x','x');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 901, '${far}');
    INSERT INTO parents (id, username, display_name, password_hash, password_salt) VALUES (1,'par','Parent','x','x');
    INSERT INTO parent_students (parent_id, user_id) VALUES (1, 902);
    INSERT INTO parent_sessions (token_hash, parent_id, expires_at) VALUES ('${sha(PAR)}', 1, '${far}');
    INSERT INTO invoices (id, user_id, month, currency, billing_type, total, status) VALUES
      (1,902,'2026-09','INR','fixed',1000,'paid'),(2,902,'2026-10','INR','fixed',2000,'sent'),(3,902,'2026-11','INR','fixed',3000.5,'sent'),
      (4,902,'2026-12','INR','fixed',7500,'sent'),(5,902,'2027-01','INR','fixed',9000,'sent'),
      (6,903,'2026-11','INR','fixed',4000,'draft'),(7,903,'2026-12','INR','fixed',4000,'draft'),(8,904,'2026-11','USD','hourly',50,'sent')`);
  const call = async (path, cookie, body) => {
    const res = await handleBilling(new Request("https://x.org" + path, { method: body ? "POST" : "GET", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }), { DB });
    return { status: res.status, ...(await res.json()) };
  };
  return { DB, admin: (p, b) => call(p, `sa_session=${ADMIN}`, b), parent: (p) => call(p, `sa_parent=${PAR}`) };
}

test("earlier sent invoices are previous dues; paid, draft and later months are not", async () => {
  const { DB, admin, parent } = setup();
  const r = await admin("/api/admin/invoices?month=2026-12");
  const asha = r.invoices.find((i) => i.userId === 902), ravi = r.invoices.find((i) => i.userId === 903);
  assert.deepEqual(asha.previousDues.map((d) => d.month), ["2026-10", "2026-11"]);
  assert.deepEqual([asha.total, asha.previousDue, asha.totalDue], [7500, 5000.5, 12500.5]);
  assert.deepEqual([ravi.previousDue, ravi.totalDue], [0, 4000], "a draft was never sent, so it is not a due");
  assert.deepEqual(r.otherDues.map((d) => [d.studentName, d.month, d.total]), [["Zed", "2026-11", 50]], "no invoice this month: still listed");

  assert.equal((await parent("/api/parent/invoices/4")).invoice.totalDue, 12500.5, "the parent sees the same amount");
  assert.equal((await parent("/api/parent/invoices/8")).status, 404, "another family's invoice stays private");

  await admin("/api/admin/invoices/2", { status: "paid" });
  await admin("/api/admin/invoices/3", { status: "paid" });
  const after = (await admin("/api/admin/invoices/4")).invoice;
  assert.deepEqual([after.previousDue, after.totalDue], [0, 7500], "cleared as soon as the old months are paid");
  assert.equal(DB.raw.prepare("SELECT total FROM invoices WHERE id = 4").get().total, 7500, "the saved total never includes dues");
});

test("a paid invoice only leaves the older dues to collect", async () => {
  const { admin } = setup();
  await admin("/api/admin/invoices/4", { status: "paid" });
  assert.equal((await admin("/api/admin/invoices/4")).invoice.totalDue, 5000.5);
});
