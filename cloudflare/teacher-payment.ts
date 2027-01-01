// Where a hired teacher wants to be paid: UPI, or a bank account for those without UPI. The site never sends money: the admin
// pays from their own UPI or bank app. Only the teacher and the admin can read these details; they are never on a payslip.
// A bank account number is sent to the browser as its last 4 digits, except when the admin presses Show.
//   GET  /api/teach/payment                       the teacher's own details
//   POST /api/teach/payment                       {method: "upi", upi, upi2, name} | {method: "bank", account, account2, ifsc, bank, name} | {remove: true}
//   GET  /api/admin/teacher-payment               every teacher's details (admin)
//   POST /api/admin/teacher-payment/<id>/account  {rev}   the full account number (admin)
//   POST /api/admin/teacher-payment/<id>/verify   {rev}   refused if the details have changed since the admin saw them (admin)
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher } from "./teachers";
import { teacherAlert } from "./notify";

type Row = Record<string, unknown>;
// name@bank. No dot after the @, so an e-mail address is refused.
export const validUpi = (v: string) => /^[a-z0-9][a-z0-9._-]{1,99}@[a-z][a-z0-9]{1,49}$/.test(v);
const clean = (v: unknown) => text(v, 160).toLowerCase().replace(/\s+/g, "");
export const validIfsc = (v: string) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v);
const last4 = (v: unknown) => String(v || "").slice(-4);
const label = (r: Row) => r.method === "bank" ? `bank account ending ${last4(r.account)}` : String(r.upi);
const shape = (r: Row) => ({ method: r.method, upi: r.upi, last4: last4(r.account), ifsc: r.ifsc, bank: r.bank, rev: r.rev, name: r.name, verified: !!r.verified_at, previous: r.previous, updatedAt: r.updated_at });

export async function handleTeacherPayment(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method, db = env.DB;
  const mine = p === "/api/teach/payment";
  if (!mine && !p.startsWith("/api/admin/teacher-payment")) return null;
  if (method !== "GET") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  try {
    if (!mine) {
      const u = await currentUser(request, env);
      if (!u || u.role !== "admin") return fail("Admins only.", 403);
      if (method === "GET" && p === "/api/admin/teacher-payment")
        return json({ details: (await db.prepare("SELECT * FROM teacher_payment").all<Row>()).results.map((r) => ({ teacherId: r.teacher_id, ...shape(r) })) });
      const m = p.match(/^\/api\/admin\/teacher-payment\/(\d+)\/(verify|account)$/);
      if (!m || method !== "POST") return fail("Not found.", 404);
      const b = await readJson(request), rev = typeof b.rev === "string" ? b.rev : null, CHANGED = "The payment details have changed. Check them again.";
      if (rev === null) return fail("Refresh the page and try again.", 409, "changed");
      if (m[2] === "account") {
        const row = await db.prepare("SELECT account FROM teacher_payment WHERE teacher_id = ? AND rev = ? AND method = 'bank'").bind(Number(m[1]), rev).first<Row>();
        return row ? json({ account: row.account }) : fail(CHANGED, 409, "changed");
      }
      const r = await db.prepare("UPDATE teacher_payment SET verified_at = datetime('now'), previous = '' WHERE teacher_id = ? AND rev = ?").bind(Number(m[1]), rev).run();
      return r.meta.changes ? json({ ok: true }) : fail(CHANGED, 409, "changed");
    }
    const t = await currentTeacher(request, env);
    if (!t) return fail("Please log in.", 401, "login_required");
    if (t.isAdmin) return fail("Payment details are for hired teachers.", 403);
    const cur = await db.prepare("SELECT * FROM teacher_payment WHERE teacher_id = ?").bind(t.id).first<Row>();
    if (method === "GET") return json({ details: cur ? shape(cur) : null, currency: t.pay_currency });
    if (method !== "POST") return fail("Not found.", 404);
    const b = await readJson(request);
    if (b.remove === true) {
      await db.prepare("DELETE FROM teacher_payment WHERE teacher_id = ?").bind(t.id).run();
      if (cur) await teacherAlert(env, `Payment details removed: ${t.display_name}`, [`${t.display_name} removed their payment details. Ask them how they want to be paid before the next payment.`]);
      return json({ ok: true });
    }
    const bank = b.method === "bank", name = text(b.name, 80), digits = (v: unknown) => text(v, 60).replace(/[\s-]+/g, "");
    const next = { method: bank ? "bank" : "upi", upi: bank ? "" : clean(b.upi), account: bank ? digits(b.account) : "", ifsc: bank ? text(b.ifsc, 20).toUpperCase().replace(/\s+/g, "") : "", bank: bank ? text(b.bank, 80) : "", name };
    if (bank) {
      if (!/^\d{9,18}$/.test(next.account)) return fail("Enter the bank account number: 9 to 18 digits. It is not your card number.");
      if (next.account !== digits(b.account2)) return fail("The two account numbers are not the same. Type them again.");
      if (!validIfsc(next.ifsc)) return fail("Enter the 11-character IFSC code, for example SBIN0001234. The fifth character is a zero.");
      if (!next.bank) return fail("Enter the bank's name.");
    } else {
      if (!validUpi(next.upi)) return fail("Enter a UPI ID like name@okaxis. It is not an e-mail address or a phone number alone.");
      if (next.upi !== clean(b.upi2)) return fail("The two UPI IDs are not the same. Type them again.");
    }
    if (!name) return fail(bank ? "Enter the account holder's name, as in your passbook." : "Enter the name on the account, as your UPI app shows it.");
    if (cur && (Object.keys(next) as (keyof typeof next)[]).every((k) => cur[k] === next[k])) return json({ ok: true, same: true });
    await db.prepare(`INSERT INTO teacher_payment (teacher_id, method, upi, account, ifsc, bank, name, rev) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8) ON CONFLICT (teacher_id) DO UPDATE SET
        previous = CASE WHEN verified_at IS NOT NULL THEN ?9 ELSE previous END, method = ?2, upi = ?3, account = ?4, ifsc = ?5, bank = ?6, name = ?7, rev = ?8, verified_at = NULL, updated_at = datetime('now')`)
      .bind(t.id, next.method, next.upi, next.account, next.ifsc, next.bank, next.name, crypto.randomUUID(), cur ? label(cur) : "").run();
    // The details themselves stay out of the e-mail.
    await teacherAlert(env, `Payment details ${cur ? "CHANGED" : "added"}: ${t.display_name}`, [
      cur ? `${t.display_name}'s payment details were changed. Call them on a number you already have before you pay.` : `${t.display_name} added ${bank ? "a bank account" : "a UPI ID"}.`,
      "Check it in Admin → Payroll: send ₹1, ask if it arrived, then press Mark as verified."]);
    return json({ ok: true });
  } catch (error) {
    console.error("Teacher payment error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
