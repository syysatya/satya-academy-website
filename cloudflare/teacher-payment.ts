// Where a hired teacher wants to be paid (UPI only). The site never sends money: the admin scans a QR code in Payroll and pays
// from their own UPI app. Only the teacher and the admin can read these details; they are never on a payslip.
//   GET  /api/teach/payment                       the teacher's own details
//   POST /api/teach/payment                       {upi, upi2, name} or {remove: true}   a change must be verified again
//   GET  /api/admin/teacher-payment               every teacher's details (admin)
//   POST /api/admin/teacher-payment/<id>/verify   {upi}   the UPI ID the admin checked; refused if it has changed since (admin)
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher } from "./teachers";
import { teacherAlert } from "./notify";

type Row = Record<string, unknown>;
// name@bank. No dot after the @, so an e-mail address is refused.
export const validUpi = (v: string) => /^[a-z0-9][a-z0-9._-]{1,99}@[a-z][a-z0-9]{1,49}$/.test(v);
const clean = (v: unknown) => text(v, 160).toLowerCase().replace(/\s+/g, "");
const shape = (r: Row) => ({ upi: r.upi, name: r.name, verified: !!r.verified_at, previous: r.previous, updatedAt: r.updated_at });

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
      const m = p.match(/^\/api\/admin\/teacher-payment\/(\d+)\/verify$/);
      if (!m || method !== "POST") return fail("Not found.", 404);
      const b = await readJson(request);
      const r = await db.prepare("UPDATE teacher_payment SET verified_at = datetime('now'), previous = '' WHERE teacher_id = ? AND upi = ? AND name = ?").bind(Number(m[1]), clean(b.upi), text(b.name, 80)).run();
      return r.meta.changes ? json({ ok: true }) : fail("The teacher has just changed these details. Check them again.", 409, "changed");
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
      if (cur) await teacherAlert(env, `Payment details removed: ${t.display_name}`, [`${t.display_name} removed their UPI ID. Ask them how they want to be paid before the next payment.`]);
      return json({ ok: true });
    }
    const upi = clean(b.upi), name = text(b.name, 80);
    if (!validUpi(upi)) return fail("Enter a UPI ID like name@okaxis. It is not an e-mail address or a phone number alone.");
    if (upi !== clean(b.upi2)) return fail("The two UPI IDs are not the same. Type them again.");
    if (!name) return fail("Enter the name on the account, as your UPI app shows it.");
    if (cur && cur.upi === upi && cur.name === name) return json({ ok: true, same: true });
    await db.prepare(`INSERT INTO teacher_payment (teacher_id, upi, name) VALUES (?1, ?2, ?3) ON CONFLICT (teacher_id) DO UPDATE SET
        previous = CASE WHEN verified_at IS NOT NULL THEN upi ELSE previous END, upi = ?2, name = ?3, verified_at = NULL, updated_at = datetime('now')`).bind(t.id, upi, name).run();
    // The UPI ID itself stays out of the e-mail.
    await teacherAlert(env, `Payment details ${cur ? "CHANGED" : "added"}: ${t.display_name}`, [
      cur ? `${t.display_name}'s payment details were changed. Call them on a number you already have before you pay.` : `${t.display_name} added a UPI ID.`,
      "Check it in Admin → Payroll: send ₹1, ask if it arrived, then press Mark as verified."]);
    return json({ ok: true });
  } catch (error) {
    console.error("Teacher payment error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
