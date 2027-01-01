// Teachers' UPI details (cloudflare/teacher-payment.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleTeacherPayment, validUpi } = await import("../cloudflare/teacher-payment.ts");
const sha = (s) => createHash("sha256").update(s).digest("hex"), A = "a".repeat(64), P = "b".repeat(64), Q = "c".repeat(64), K = "d".repeat(64);
const admin = `sa_session=${A}`, priya = `sa_teacher=${P}`, hina = `sa_teacher=${Q}`, kid = `sa_session=${K}`;
function setup() {
  const DB = makeD1(), mails = [];
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1,'satya','Satya','admin','x','y'),(2,'asha','Asha','student','x','y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(A)}',1,datetime('now','+1 day')),('${sha(K)}',2,datetime('now','+1 day'));
    INSERT INTO teachers (id, display_name, user_id, username) VALUES (1,'Satya',1,NULL),(5,'Priya',NULL,'priya'),(6,'Hina',NULL,'hina');
    INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha(P)}',5,datetime('now','+1 day')),('${sha(Q)}',6,datetime('now','+1 day'));`);
  const env = { DB, EMAIL: { send: async (m) => { mails.push(m); } } };
  const call = async (path, body, cookie, headers = {}) => { const r = await handleTeacherPayment(new Request("https://s.org" + path, { method: body ? "POST" : "GET", headers: { Cookie: cookie, "Content-Type": "application/json", ...headers }, body: body && JSON.stringify(body) }), env); return { status: r.status, body: await r.json() }; };
  return { call, mails };
}
const T = "/api/teach/payment", AD = "/api/admin/teacher-payment", two = (u, name = "Priya K") => ({ upi: u, upi2: u, name });

test("UPI IDs: real ones pass; e-mails, numbers and links do not", () => {
  for (const v of ["priya@okaxis", "98765.43210-1@ybl", "a_b@upi"]) assert.ok(validUpi(v), v);
  for (const v of ["priya@gmail.com", "9876543210", "@ybl", "a@", "a b@ybl", "x@ybl&am=1", "upi://pay?pa=x@ybl"]) assert.ok(!validUpi(v), v);
});
test("save, verify, change: a changed UPI ID must be checked again", async () => {
  const { call, mails } = setup();
  assert.equal((await call(T, undefined, priya)).body.details, null);
  assert.equal((await call(T, { upi: "priya@ybl", upi2: "prya@ybl", name: "P" }, priya)).status, 400);
  assert.equal((await call(T, two("priya@gmail.com"), priya)).status, 400);
  assert.equal((await call(T, two("Priya@YBL "), priya)).status, 200);
  let d = (await call(AD, undefined, admin)).body.details[0]; assert.deepEqual([d.teacherId, d.upi, d.name, d.verified, d.previous], [5, "priya@ybl", "Priya K", false, ""]);
  for (const bad of [{ rev: "x" }, {}]) assert.equal((await call(AD + "/5/verify", bad, admin)).status, 409, "not what the admin saw");
  assert.equal((await call(AD + "/5/verify", { rev: d.rev }, admin)).status, 200);
  await call(T, two("priya@ybl"), priya); assert.equal((await call(T, undefined, priya)).body.details.verified, true, "saving the same details keeps the tick");
  await call(T, two("new@okaxis"), priya); await call(T, two("newer@okaxis"), priya);
  d = (await call(AD, undefined, admin)).body.details[0]; assert.deepEqual([d.upi, d.verified, d.previous], ["newer@okaxis", false, "priya@ybl"]);
  assert.equal(mails.length, 3); assert.match(mails[1].subject, /CHANGED/); assert.ok(!mails.some((m) => /@(ybl|okaxis)/.test(m.text + m.subject)), "no UPI ID in e-mails");
  await call(T, { remove: true }, priya); assert.equal((await call(AD, undefined, admin)).body.details.length, 0);
});
test("only the teacher and the admin can see or change the details", async () => {
  const { call } = setup(); await call(T, two("priya@ybl"), priya);
  assert.equal((await call(T, undefined, hina)).body.details, null);
  for (const c of [priya, kid, ""]) { assert.equal((await call(AD, undefined, c)).status, 403); assert.equal((await call(AD + "/5/verify", { rev: "" }, c)).status, 403); }
  assert.equal((await call(T, undefined, "")).status, 401); assert.equal((await call(T, undefined, kid)).status, 401);
  assert.equal((await call(T, two("me@ybl"), admin)).status, 403);
  assert.equal((await call(T, two("bad@ybl"), priya, { Origin: "https://evil.org" })).status, 403);
});
test("bank account: checked, shown as 4 digits, full number only for the admin, wiped on a switch to UPI", async () => {
  const { call, mails } = setup(), ok = { method: "bank", account: "1234 5678 9012", account2: "123456789012", ifsc: "sbin0001234", bank: "State Bank of India", name: "Priya K" };
  for (const bad of [{ account: "12345678", account2: "12345678" }, { account2: "123456789013" }, { ifsc: "SBIN1001234" }, { ifsc: "SBIN000123" }, { bank: "" }, { name: "" }, { account: "12345678901a", account2: "12345678901a" }])
    assert.equal((await call(T, { ...ok, ...bad }, priya)).status, 400, JSON.stringify(bad));
  assert.equal((await call(T, ok, priya)).status, 200);
  const seen = [await call(T, undefined, priya), await call(AD, undefined, admin)]; for (const r of seen) assert.ok(!JSON.stringify(r.body).includes("123456789012"));
  const d = seen[1].body.details[0]; assert.deepEqual([d.method, d.last4, d.ifsc, d.verified], ["bank", "9012", "SBIN0001234", false]);
  assert.equal((await call(AD + "/5/account", { rev: d.rev }, admin)).body.account, "123456789012");
  assert.equal((await call(AD + "/5/account", { rev: "old" }, admin)).status, 409);
  for (const c of [priya, hina, kid, ""]) assert.equal((await call(AD + "/5/account", { rev: d.rev }, c)).status, 403);
  await call(AD + "/5/verify", { rev: d.rev }, admin);
  await call(T, ok, priya); assert.equal((await call(T, undefined, priya)).body.details.verified, true);
  await call(T, two("priya@ybl"), priya);
  const n = (await call(AD, undefined, admin)).body.details[0]; assert.deepEqual([n.method, n.upi, n.last4, n.ifsc, n.verified, n.previous], ["upi", "priya@ybl", "", "", false, "bank account ending 9012"]);
  assert.equal((await call(AD + "/5/verify", { rev: d.rev }, admin)).status, 409); assert.equal((await call(AD + "/5/account", { rev: n.rev }, admin)).status, 409);
  assert.ok(!mails.some((m) => /9012|SBIN/.test(m.text + m.subject)), "no bank details in e-mails");
});
