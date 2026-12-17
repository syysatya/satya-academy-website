// Payments (cloudflare/payments.ts, payments-logic.ts, 0034_payments.sql). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash, createHmac } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handlePayments, studentBalance } = await import("../cloudflare/payments.ts");
const { balance, cleanLines, quoteTotal, receiptNumber, webhookSignatureOk, callbackSignatureOk } = await import("../cloudflare/payments-logic.ts");

const H = 3600000, D = 24 * H, T = (s) => Date.parse(s);
const ADMIN = "a".repeat(64), PAR = "d".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");
const iso = (ms) => new Date(ms).toISOString();

test("balance: oldest credit first, expiry, refunds and classes without credit", () => {
  const now = T("2026-12-20T00:00:00Z");
  const credits = [{ id: 1, classes: 5, createdMs: T("2026-11-01T00:00:00Z"), expiresMs: T("2026-12-01T00:00:00Z") }, { id: 2, classes: 12, createdMs: T("2026-11-20T00:00:00Z"), expiresMs: null }];
  const used = [T("2026-11-05T10:00:00Z"), T("2026-11-10T10:00:00Z"), T("2026-12-05T10:00:00Z")].map((ms) => ({ ms, hours: 1 }));
  const b = balance(credits, used, now);
  assert.deepEqual({ ...b, nextExpiry: undefined, packs: undefined }, { purchased: 17, used: 3, remaining: 11, expired: 3, unpaid: 0, nextExpiry: undefined, packs: undefined }, "the Dec class can't use the expired trial pack");
  assert.equal(b.packs.reduce((s, p) => s + p.left, 0), b.remaining + b.expired, "per-package classes left add up");
  assert.equal(balance([...credits, { id: 3, classes: -4, createdMs: now, expiresMs: null }], used, now).remaining, 7, "a refund cancels 4 unused, still-valid classes");
  assert.equal(balance([{ id: 1, classes: 1, createdMs: 0, expiresMs: null }], used, now).unpaid, 2);
});

test("quote lines, totals, receipt numbers, Razorpay signatures", async () => {
  assert.equal(cleanLines([]), null);
  const lines = cleanLines([{ label: "12 classes", qty: 1, rate: 14400, classes: 12, packageId: 2, validityDays: 90 }, { label: "Topic class", qty: 2, rate: 1200, classes: 1 }]);
  assert.equal(quoteTotal(lines, 400), 16400);
  assert.equal(receiptNumber(7, "2026-12-12T10:00:00Z"), "SA-R-2026-0007");
  const body = '{"event":"x"}', sig = createHmac("sha256", "whsec").update(body).digest("hex");
  assert.equal(await webhookSignatureOk(body, sig, "whsec"), true);
  assert.equal(await webhookSignatureOk(body, sig, "other"), false);
  assert.equal(await webhookSignatureOk(body, sig, ""), false, "no secret set: never trusted");
  const cb = createHmac("sha256", "keysec").update("plink_1|Q-1|paid|pay_1").digest("hex");
  assert.equal(await callbackSignatureOk({ linkId: "plink_1", referenceId: "Q-1", status: "paid", paymentId: "pay_1", signature: cb }, "keysec"), true);
});

function setup() {
  const DB = makeD1(), past = Date.now() - 3 * D;
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day'));
    INSERT INTO parents (id, username, display_name, password_hash, password_salt) VALUES (1, 'asha.mom', 'Priya', 'x', 'y');
    INSERT INTO parent_students (parent_id, user_id) VALUES (1, 2);
    INSERT INTO parent_sessions (token_hash, parent_id, expires_at) VALUES ('${sha(PAR)}', 1, datetime('now', '+1 day'));
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('calA', 'Asha Math');
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('calA', 2);`);
  return { DB, past };
}
const env = (DB, extra = {}) => ({ DB, ...extra });
async function call(DB, method, path, body, cookie, extra) {
  const init = { method, headers: cookie ? { Cookie: cookie } : {} };
  if (body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = typeof body === "string" ? body : JSON.stringify(body); }
  if (extra?.headers) Object.assign(init.headers, extra.headers);
  const res = await handlePayments(new Request("https://satyaacademy.org" + path, init), env(DB, extra?.env));
  const txt = await res.text();
  return { status: res.status, body: txt ? JSON.parse(txt) : null, location: res.headers.get("Location") };
}
const admin = `sa_session=${ADMIN}`, parent = `sa_parent=${PAR}`;

test("package quote → manual payment → receipt, class credits and balance; parent sees it; refund", async () => {
  const { DB, past } = setup();
  assert.equal((await call(DB, "POST", "/api/admin/payments/packages", { name: "12 classes", classes: 12, priceInr: 14400, priceUsd: 240, validityDays: 90 }, admin)).status, 200);
  const pk = (await call(DB, "GET", "/api/admin/payments", undefined, admin)).body.packages[0];
  const q = await call(DB, "POST", "/api/admin/payments/quotes", { userId: 2, currency: "INR", lines: [{ label: pk.name, qty: 1, rate: pk.priceInr, classes: pk.classes, packageId: pk.id, validityDays: 90 }], discount: 400 }, admin);
  assert.equal(q.status, 200);
  const tok = DB.raw.prepare("SELECT token FROM quotes WHERE id = ?").get(q.body.id).token;
  assert.equal((await call(DB, "GET", `/api/pay/${tok}`)).status, 404, "drafts are not visible");
  const sent = await call(DB, "POST", `/api/admin/payments/quotes/${q.body.id}/send`, {}, admin);
  assert.match(sent.body.link, /\/pay\?t=[a-f0-9]{40}$/);
  const pub = await call(DB, "GET", `/api/pay/${tok}`);
  assert.equal(pub.body.quote.total, 14000);
  assert.equal(pub.body.canPayOnline, false);
  assert.equal(pub.body.quote.userId, undefined, "no internal ids on the public page");
  assert.equal((await call(DB, "POST", `/api/pay/${tok}/start`, {})).status, 409, "no Razorpay keys yet");

  const rec = await call(DB, "POST", "/api/admin/payments/record", { quoteId: q.body.id, amount: 14000, currency: "INR", method: "upi", reference: "UPI 1234" }, admin);
  assert.equal(rec.status, 200);
  assert.match(rec.body.payment.receiptNo, /^SA-R-\d{4}-0001$/);
  assert.equal((await call(DB, "POST", "/api/admin/payments/record", { quoteId: q.body.id, amount: 1, method: "upi" }, admin)).status, 409, "can't pay twice");
  const receipt = await call(DB, "GET", `/api/receipt/${rec.body.payment.token}`);
  assert.equal(receipt.body.receipt.amount, 14000);

  // Two classes taken since the purchase (one completed, one future = not used yet).
  DB.raw.exec(`UPDATE billing_students SET prepaid_since = '${iso(past - D)}' WHERE user_id = 2;
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (1, 'calA', 'e1', 'Asha Math', '${iso(past)}', '${iso(past + H)}'),
      (2, 'calA', 'e2', 'Asha Math', '${iso(Date.now() + D)}', '${iso(Date.now() + D + H)}');`);
  let b = await studentBalance(DB, 2);
  assert.equal(b.prepaid, true);
  assert.deepEqual([b.purchased, b.used, b.remaining], [12, 1, 11]);
  const par = await call(DB, "GET", "/api/parent/payments", undefined, parent);
  assert.equal(par.body.balances[0].remaining, 11);
  assert.equal(par.body.receipts.length, 1);
  assert.equal((await call(DB, "GET", "/api/parent/payments")).status, 401);

  assert.equal((await call(DB, "POST", `/api/admin/payments/${rec.body.payment.id}/refund`, { amount: 99999, classes: 1 }, admin)).status, 400);
  assert.equal((await call(DB, "POST", `/api/admin/payments/${rec.body.payment.id}/refund`, { amount: 1100, classes: 1, note: "1 class unused" }, admin)).status, 200);
  b = await studentBalance(DB, 2);
  assert.equal(b.remaining, 10);
});

test("Razorpay: pay link for a lead, webhook records once, then linked to a student", async () => {
  const { DB } = setup();
  const keys = { RAZORPAY_KEY_ID: "rzp_test_x", RAZORPAY_KEY_SECRET: "keysec", RAZORPAY_WEBHOOK_SECRET: "whsec" };
  // The page sends userId: null (and no id / trialId) for someone new: must not become student 0.
  const q = await call(DB, "POST", "/api/admin/payments/quotes", { userId: null, leadName: "Ravi's dad", leadEmail: "r@example.com", currency: "USD", lines: [{ label: "Trial pack: 5 classes", qty: 1, rate: 75, classes: 5 }] }, admin);
  await call(DB, "POST", `/api/admin/payments/quotes/${q.body.id}/send`, {}, admin);
  const tok = DB.raw.prepare("SELECT token FROM quotes WHERE id = ?").get(q.body.id).token;
  const realFetch = globalThis.fetch; let sent;
  globalThis.fetch = async (u, init) => { sent = { u, body: JSON.parse(init.body), auth: init.headers.Authorization }; return new Response(JSON.stringify({ id: "plink_9", short_url: "https://rzp.io/i/abc" }), { status: 200 }); };
  try {
    const st = await call(DB, "POST", `/api/pay/${tok}/start`, {}, undefined, { env: keys });
    assert.equal(st.body.url, "https://rzp.io/i/abc");
    assert.equal(sent.body.amount, 7500); // 75.00 — no transaction charge on payments (only deducted from refunds)
    assert.equal(sent.body.currency, "USD");
    assert.equal(sent.body.reference_id, `Q-${q.body.id}`);
    assert.equal(sent.auth, "Basic " + Buffer.from("rzp_test_x:keysec").toString("base64"));
  } finally { globalThis.fetch = realFetch; }
  const ev = JSON.stringify({ event: "payment_link.paid", payload: { payment_link: { entity: { id: "plink_9", reference_id: `Q-${q.body.id}`, amount_paid: 7500, currency: "USD" } }, payment: { entity: { id: "pay_77", method: "card", amount: 7650 } } } });
  const sig = createHmac("sha256", "whsec").update(ev).digest("hex");
  assert.equal((await call(DB, "POST", "/api/payments/razorpay-webhook", ev, undefined, { env: keys, headers: { "X-Razorpay-Signature": "bad" } })).status, 401);
  assert.equal((await call(DB, "POST", "/api/payments/razorpay-webhook", ev, undefined, { env: keys, headers: { "X-Razorpay-Signature": sig } })).status, 200);
  assert.equal((await call(DB, "POST", "/api/payments/razorpay-webhook", ev, undefined, { env: keys, headers: { "X-Razorpay-Signature": sig } })).status, 200);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM payments").get().n, 1, "the same payment is recorded once");
  // The payer's return page: good signature -> back to the pay page (already recorded, nothing doubles).
  const cb = createHmac("sha256", "keysec").update(`plink_9|Q-${q.body.id}|paid|pay_77`).digest("hex");
  const ret = await call(DB, "GET", `/api/pay/${tok}/return?razorpay_payment_id=pay_77&razorpay_payment_link_id=plink_9&razorpay_payment_link_reference_id=Q-${q.body.id}&razorpay_payment_link_status=paid&razorpay_signature=${cb}`, undefined, undefined, { env: keys });
  assert.equal(ret.status, 302);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM payments").get().n, 1);
  assert.equal((await call(DB, "GET", `/api/pay/${tok}`)).body.quote.status, "paid");
  assert.equal((await studentBalance(DB, 2)).purchased, 0, "no student yet");
  assert.equal((await call(DB, "POST", `/api/admin/payments/quotes/${q.body.id}/link`, { userId: 2 }, admin)).status, 200);
  assert.equal((await studentBalance(DB, 2)).purchased, 5);
  await call(DB, "POST", `/api/admin/payments/quotes/${q.body.id}/link`, { userId: 2 }, admin);
  assert.equal((await studentBalance(DB, 2)).purchased, 5, "credits are added once");
});

test("USD transaction charge is its own line, recomputed on edit; INR has none", async () => {
  const { withFee, isTrialPackage } = await import("../cloudflare/payments-logic.ts");
  const base = [{ label: "12 classes", qty: 1, rate: 204, amount: 204 }];
  const usd = withFee(base, "USD", 4, 2);
  assert.equal(usd.length, 2); assert.equal(usd[1].label, "Transaction charge (2%)"); assert.equal(usd[1].amount, 4);
  assert.equal(withFee(usd, "USD", 0, 2).length, 2, "old charge line replaced, not doubled");
  assert.equal(withFee(usd, "INR", 0, 2).length, 1);
  assert.ok(isTrialPackage({ name: "Trial pack: 5 classes" })); assert.ok(!isTrialPackage({ name: "12 classes" }));
});
