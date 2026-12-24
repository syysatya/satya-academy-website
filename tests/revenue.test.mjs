// Revenue analytics (cloudflare/revenue.ts) and one payment for several invoices (cloudflare/payments.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash, createHmac } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleRevenue } = await import("../cloudflare/revenue.ts");
const { handlePayments } = await import("../cloudflare/payments.ts");
const ADMIN = "a".repeat(64), PAR = "d".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");
const NOW = Date.parse("2026-12-24T12:00:00Z");
const keys = { RAZORPAY_KEY_ID: "k", RAZORPAY_KEY_SECRET: "s", RAZORPAY_WEBHOOK_SECRET: "whsec" };

function setup() {
  const DB = makeD1(), far = "2099-01-01 00:00:00";
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (901,'adm','Admin','admin','x','x'),(902,'asha','Asha','student','x','x'),(903,'ravi','Ravi','student','x','x'),(904,'zed','Zed','student','x','x'),(905,'test_kid','Test','student','x','x');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 901, '${far}');
    INSERT INTO parents (id, username, display_name, password_hash, password_salt) VALUES (1,'par','Parent','x','x');
    INSERT INTO parent_students (parent_id, user_id) VALUES (1, 902), (1, 903);
    INSERT INTO parent_sessions (token_hash, parent_id, expires_at) VALUES ('${sha(PAR)}', 1, '${far}');
    INSERT INTO invoices (id, user_id, month, currency, billing_type, total, status, paid_at) VALUES
      (1,902,'2026-10','INR','fixed',2000,'sent',NULL),(2,902,'2026-11','INR','fixed',3000.5,'sent',NULL),(3,903,'2026-11','INR','fixed',4000,'sent',NULL),
      (4,904,'2026-11','INR','fixed',9999,'sent',NULL),(5,902,'2026-12','INR','fixed',500,'draft',NULL),(6,904,'2026-09','INR','fixed',1000,'paid','2026-09-30 19:00:00'),
      (7,904,'2026-08','INR','fixed',700,'paid','2026-11-05 10:00:00'),(8,905,'2026-11','INR','fixed',1,'sent',NULL)`);
  return DB;
}
const pay = (DB, method, path, body, headers = {}) => handlePayments(new Request("https://staging.test" + path, { method, headers: { "Content-Type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) }), { DB, ...keys });
const revenue = async (DB, cookie = `sa_session=${ADMIN}`) => { const r = await handleRevenue(new Request("https://x.org/api/admin/revenue?months=6", { headers: { Cookie: cookie } }), { DB }, NOW); return { status: r.status, ...(await r.json()) }; };
const event = (reference_id, amount) => { const ev = JSON.stringify({ event: "payment_link.paid", payload: { payment_link: { entity: { id: "pl", reference_id, amount_paid: amount, currency: "INR" } }, payment: { entity: { id: "pay_1", method: "upi", amount } } } });
  return [ev, { "X-Razorpay-Signature": createHmac("sha256", "whsec").update(ev).digest("hex") }]; };

test("pay all: one link for the parent's own unpaid invoices; every invoice is paid once with its own receipt", async () => {
  const DB = setup(), real = globalThis.fetch, sent = [];
  globalThis.fetch = async (u, i) => { sent.push(JSON.parse(i.body)); return new Response(JSON.stringify({ id: "pl", short_url: "https://rzp.io/x" })); };
  try {
    assert.equal((await pay(DB, "POST", "/api/parent/invoices/pay-all", { currency: "INR" })).status, 401);
    const c = { Cookie: `sa_parent=${PAR}` };
    assert.equal((await pay(DB, "POST", "/api/parent/invoices/pay-all", { currency: "INR" }, c)).status, 200);
    assert.equal((await pay(DB, "POST", "/api/parent/invoices/pay-all", { currency: "USD" }, c)).status, 409, "nothing to pay in USD");
    await pay(DB, "POST", "/api/parent/invoices/1/pay", {}, c);
  } finally { globalThis.fetch = real; }
  assert.equal(sent[0].amount, 900050, "2000 + 3000.50 + 4000: both children, no drafts, no other family");
  assert.match(sent[0].reference_id, /^I-1\.2\.3-[a-z0-9]+$/); assert.ok(sent[0].reference_id.length <= 40);
  assert.equal(sent[0].callback_url, "https://staging.test/parent"); assert.ok(sent[0].expire_by);
  assert.match(sent[1].reference_id, /^I-1-[a-z0-9]+$/); assert.equal(sent[1].amount, 200000);

  const [ev, h] = event(sent[0].reference_id, 900050);
  for (let i = 0; i < 2; i++) assert.equal((await pay(DB, "POST", "/api/payments/razorpay-webhook", ev, h)).status, 200);
  assert.deepEqual(DB.raw.prepare("SELECT invoice_id AS i, amount AS a FROM payments ORDER BY id").all().map((r) => [r.i, r.a]), [[1, 2000], [2, 3000.5], [3, 4000]]);
  assert.deepEqual(DB.raw.prepare("SELECT id FROM invoices WHERE status = 'sent' ORDER BY id").all().map((r) => r.id), [4, 8], "others stay unpaid");
});

test("single invoice links still settle, in the new and the old reference form", async () => {
  for (const ref of ["I-2-mabc12", "I-2"]) {
    const DB = setup(), [ev, h] = event(ref, 300050);
    await pay(DB, "POST", "/api/payments/razorpay-webhook", ev, h);
    assert.deepEqual({ ...DB.raw.prepare("SELECT invoice_id, amount, gateway_payment_id AS g FROM payments").get() }, { invoice_id: 2, amount: 3000.5, g: "pay_1" });
  }
});

test("revenue: invoices in the month they bill for, packages in the India month paid, refunds off, nothing twice, currencies apart, test accounts out", async () => {
  const DB = setup();
  DB.raw.exec(`INSERT INTO quotes (id, token, user_id, currency, total, status) VALUES (1,'q1',903,'INR',14400,'paid');
    UPDATE invoices SET status = 'paid', paid_at = '2026-12-02 10:00:00' WHERE id = 1;
    INSERT INTO payments (token, quote_id, invoice_id, user_id, currency, amount, method, refunded_amount, paid_at) VALUES
      ('a',1,NULL,903,'INR',14400,'razorpay',400,'2026-11-30T20:00:00.000Z'),
      ('b',NULL,1,902,'INR',2000,'upi',0,'2026-12-02T10:00:00.000Z'),
      ('c',NULL,NULL,902,'USD',75,'paypal',0,'2026-11-10T10:00:00.000Z'),
      ('d',NULL,NULL,905,'INR',5000,'upi',0,'2026-12-02T10:00:00.000Z'),
      ('e',NULL,NULL,902,'INR',8000,'upi',0,'2026-01-02T10:00:00.000Z')`);
  assert.equal((await revenue(DB, "")).status, 403);
  const d = await revenue(DB), inr = d.currencies[0], usd = d.currencies[1];
  const by = Object.fromEntries(inr.months.map((m) => [m.month, m]));
  assert.deepEqual(Object.keys(by), ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]);
  assert.deepEqual([by["2026-12"].packages, by["2026-12"].invoices, inr.thisMonth], [14000, 0, 14000], "30 Nov 20:00 UTC is 1 Dec in India");
  assert.deepEqual(["2026-08", "2026-09", "2026-10", "2026-11"].map((k) => by[k].invoices), [700, 1000, 2000, 0], "invoice month, not the day paid or marked paid");
  assert.equal(inr.total, 17700);
  assert.deepEqual(inr.students.map((s) => [s.name, s.amount]), [["Ravi", 14000], ["Asha", 2000], ["Zed", 1700]]);
  assert.equal(inr.methods.reduce((s, m) => s + m.amount, 0), inr.total);
  assert.deepEqual([inr.unpaidTotal, inr.unpaid.length], [16999.5, 3]);
  assert.deepEqual([usd.currency, usd.total, usd.unpaidTotal], ["USD", 75, 0]);
});

test("revenue: an old invoice paid now stays out of the window; one billed ahead counts this month", async () => {
  const DB = setup();
  DB.raw.exec(`INSERT INTO invoices (id, user_id, month, currency, billing_type, total, status, paid_at) VALUES
    (20,904,'2026-02','INR','fixed',5000,'paid','2026-12-20 10:00:00'),(21,904,'2027-01','INR','fixed',300,'paid','2026-12-20 10:00:00')`);
  const inr = (await revenue(DB)).currencies[0];
  assert.deepEqual([inr.total, inr.thisMonth], [2000, 300]);
});
