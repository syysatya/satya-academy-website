// Teacher payroll, one month at a time (India time). Only hired teachers: the admin's own classes are left out.
//   GET  /api/admin/payroll?month=YYYY-MM         every teacher's draft, approved or paid payslip
//   POST /api/admin/payroll/save                  {teacherId, month, adjustments, note, tdsRate, decisions}   (drafts only)
//   POST /api/admin/payroll/approve               {teacherId, month, total}   locks the amounts; total = what the admin saw
//   POST /api/admin/payroll/reopen                {id}   an approved, unpaid payslip back to draft
//   POST /api/admin/payroll/paid                  {id, paidOn, method, ref}   records a payment made outside the site
//   POST /api/admin/payroll/unpaid                {id}   undo a payment recorded by mistake
//   GET  /api/admin/payslips/<id>, /api/teach/payslips, /api/teach/payslips/<id>
// No money is sent and no bank details are stored.
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text } from "./platform";
import { currentTeacher } from "./teachers";
import { payrollEmail } from "./notify";
import { getSetting } from "./classes";
import { monthRange, paidClasses, payLines, payTeachers, r2, sum, type PayLine, type PayTeacher } from "./pay";

type Row = Record<string, unknown>;
interface Extra { label: string; amount: number }
const METHODS = ["UPI", "Bank transfer", "Cash", "Other"];
const parse = <T>(v: unknown, d: T): T => { try { return (JSON.parse(String(v)) as T) ?? d; } catch { return d; } };

export function totals(lines: PayLine[], extras: Extra[], tdsRate: number) {
  const gross = r2(sum(lines.map((l) => l.amount)) + sum(extras.map((x) => x.amount))), tds = r2(Math.max(0, gross) * tdsRate / 100);
  return { gross, tds, total: r2(gross - tds) };
}
const slip = (r: Row) => ({ id: r.id, teacherId: r.teacher_id, name: r.name, email: r.email || "", phone: r.phone || "", month: r.month, status: r.status, currency: r.currency, lines: parse<PayLine[]>(r.lines, []), adjustments: parse<Extra[]>(r.adjustments, []),
  note: r.note, tdsRate: r.tds_rate, gross: r.gross, tds: r.tds, total: r.total, approvedAt: r.approved_at, paidOn: r.paid_on, method: r.paid_method, ref: r.paid_ref });
const SLIP = "SELECT p.*, t.display_name AS name, t.email, t.phone FROM teacher_payrolls p JOIN teachers t ON t.id = p.teacher_id";

export async function handlePayroll(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const adminRoute = p.startsWith("/api/admin/payroll") || p.startsWith("/api/admin/payslips/"), teachRoute = p === "/api/teach/payslips" || p.startsWith("/api/teach/payslips/");
  if (!adminRoute && !teachRoute) return null;
  if (method !== "GET") { const origin = request.headers.get("Origin"); if (origin && origin !== url.origin) return fail("Origin not allowed.", 403); }
  try {
    const m = p.match(/^\/api\/(?:admin|teach)\/payslips\/(\d+)$/);
    if (teachRoute) {
      const t = await currentTeacher(request, env);
      if (!t) return fail("Please log in.", 401, "login_required");
      if (method !== "GET") return fail("Not found.", 404);
      if (p === "/api/teach/payslips") return json({ payslips: (await env.DB.prepare("SELECT id, month, status, currency, total, paid_on AS paidOn FROM teacher_payrolls WHERE teacher_id = ? AND status <> 'draft' ORDER BY month DESC").bind(t.id).all<Row>()).results });
      const row = m && await env.DB.prepare(SLIP + " WHERE p.id = ? AND p.teacher_id = ? AND p.status <> 'draft'").bind(Number(m[1]), t.id).first<Row>();
      return row ? await payslip(env, row) : fail("Payslip not found.", 404);
    }
    const user = await currentUser(request, env);
    if (!user || user.role !== "admin") return fail("Admin only.", 403);
    if (method === "GET") {
      if (p === "/api/admin/payroll") return json(await monthPayroll(env.DB, url.searchParams.get("month") || ""));
      const row = m && await env.DB.prepare(SLIP + " WHERE p.id = ? AND p.status <> 'draft'").bind(Number(m[1])).first<Row>();
      return row ? await payslip(env, row) : fail("Payslip not found.", 404);
    }
    return await change(request, env, p.slice("/api/admin/payroll/".length));
  } catch (error) {
    console.error("Payroll error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

async function payslip(env: Env, row: Row) {
  const s = parse<Row>(await getSetting(env.DB, "billing_settings"), {});
  return json({ payslip: slip(row), academy: s.academy || "Satya Academy", address: s.address || "" });
}

async function monthPayroll(db: D1Database, monthIn: string, onlyId = 0) {
  const { month, to } = monthRange(monthIn), ended = to <= new Date().toISOString();
  const all = (await payTeachers(db)).filter((t) => !t.isAdmin && !t.test), teachers = onlyId ? all.filter((t) => t.id === onlyId) : all;
  // Earlier payslips are read back three months: enough to pick up corrections, without reading every payslip ever made.
  const back = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)) - 4, 1)).toISOString().slice(0, 7);
  const rows = (await db.prepare(SLIP + " WHERE p.month >= ? ORDER BY p.month").bind(back).all<Row>()).results.map((r) => ({ ...slip(r), decisions: parse<Record<string, boolean>>(r.decisions, {}) }));
  const mine = new Map(rows.filter((r) => r.month === month).map((r) => [Number(r.teacherId), r]));
  // Every class already on a locked payslip, whoever it was paid to: a class is never paid twice.
  const locked = new Map<string, { kind: string; amount: number; by: number }>();
  for (const r of rows) if (r.status !== "draft") for (const l of r.lines) locked.set(l.key, { kind: l.kind, by: Number(r.teacherId), amount: r2((locked.get(l.key)?.amount || 0) + l.amount) });
  const open = teachers.filter((t) => (mine.get(t.id)?.status ?? "draft") === "draft"), decisions = new Map(open.map((t) => [t.id, mine.get(t.id)?.decisions || {}]));
  const live = open.length ? await payLines(db, open, month, decisions) : new Map<number, PayLine[]>();
  // Earlier months already locked: a class added since, or a no-show corrected to a taught class, is paid now.
  const late = new Map<number, PayLine[]>();
  for (const k of [...new Set(rows.filter((r) => r.month! < month && r.status !== "draft").map((r) => String(r.month)))].sort()) {
    const ts = open.filter((t) => rows.some((r) => r.month === k && Number(r.teacherId) === t.id && r.status !== "draft"));
    if (!ts.length) continue;
    for (const [id, lines] of await payLines(db, ts, k, decisions)) for (const l of lines) {
      const was = locked.get(l.key), amount = r2(l.amount - (was?.amount || 0));
      if ((!was || (was.by === id && was.kind !== l.kind)) && (amount > 0 || l.check)) late.set(id, [...(late.get(id) || []), { ...l, amount: Math.max(0, amount), from: k }]);
    }
  }
  const list = teachers.map((t) => {
    const row = mine.get(t.id);
    if (row && row.status !== "draft") return { ...row, decisions: undefined, ...counts(row.lines) };
    const lines = [...(late.get(t.id) || []), ...(live.get(t.id) || []).flatMap((l) => { // part (or all) of it may be on another payslip already
      const was = locked.get(l.key); if (!was?.amount) return [l];
      const left = was.by === t.id ? r2(l.amount - was.amount) : 0; return left > 0 ? [{ ...l, amount: left }] : []; })];
    for (const l of lines) if (l.early && l.decided === undefined) { l.check = "Before this teacher's account was added"; l.amount = 0; }
    const adjustments = row?.adjustments || [], tdsRate = Number(row?.tdsRate || 0);
    return { id: row?.id ?? null, teacherId: t.id, name: t.name, email: t.email, phone: t.phone, month, status: "draft", currency: t.currency, usualPay: t.pay, lines, adjustments, note: row?.note || "", tdsRate, ...totals(lines, adjustments, tdsRate), ...counts(lines) };
  }).filter((x) => x.lines.length || x.adjustments.length || x.id);
  return { month, ended, payslips: list };
}
const counts = (lines: PayLine[]) => ({ classes: paidClasses(lines).length, noShows: lines.filter((l) => l.kind === "no_show").length, toCheck: lines.filter((l) => l.check).length, noLogs: lines.filter((l) => l.noLog && !l.check && l.decided !== false).length });

async function change(request: Request, env: Env, action: string) {
  const db = env.DB;
  const b = await readJson(request);
  if (action === "save" || action === "approve") {
    const teacherId = int(b.teacherId), month = String(b.month || "");
    if (!teacherId || monthRange(month).month !== month) return fail("Choose a teacher and a month.");
    const t: PayTeacher | undefined = (await payTeachers(db)).find((x) => x.id === teacherId && !x.isAdmin);
    if (!t) return fail("That teacher was not found.", 404);
    if (action === "save") {
      const extras: Extra[] = [];
      for (const x of (Array.isArray(b.adjustments) ? b.adjustments : []).slice(0, 20) as Row[]) {
        const label = text(x?.label, 80), amount = Number(x?.amount);
        if (!label && !amount) continue;
        if (!label || !amount || !Number.isFinite(amount) || Math.abs(amount) > 1e7) return fail("Each extra needs a name and an amount.");
        extras.push({ label, amount: r2(amount) });
      }
      const tds = b.tdsRate === "" || b.tdsRate == null ? 0 : Number(b.tdsRate);
      if (!(tds >= 0 && tds <= 40)) return fail("TDS must be a percentage from 0 to 40.");
      const said: Record<string, boolean> = {};
      for (const [k, v] of Object.entries((b.decisions || {}) as Row).slice(0, 300)) if (/^\d{1,12}$/.test(k) && typeof v === "boolean") said[k] = v;
      const r = await db.prepare(`INSERT INTO teacher_payrolls (teacher_id, month, currency, adjustments, note, tds_rate, decisions) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
        ON CONFLICT (teacher_id, month) DO UPDATE SET currency = ?3, adjustments = ?4, note = ?5, tds_rate = ?6, decisions = ?7, updated_at = datetime('now') WHERE status = 'draft'`)
        .bind(t.id, month, t.currency, JSON.stringify(extras), text(b.note, 500), tds, JSON.stringify(said)).run();
      return r.meta.changes ? json({ ok: true }) : fail("This payslip is already approved. Reopen it to make changes.", 409);
    }
    const d = await monthPayroll(db, month, t.id), s = d.payslips[0];
    if (!d.ended) return fail("You can approve a month after it ends.");
    if (!s) return fail("Nothing to pay in this month.");
    if (s.status !== "draft") return fail("This payslip is already approved.", 409);
    if (s.toCheck) return fail(`Choose Pay or Don't pay for ${s.toCheck} class${s.toCheck > 1 ? "es" : ""} first.`);
    if (Number(s.total) < 0) return fail("The total is below zero. Check the deductions.");
    if (Number(b.total) !== s.total) return fail("The amount has changed since you opened this page. Check it again.", 409, "changed");
    const r = await db.prepare(`INSERT INTO teacher_payrolls (teacher_id, month, status, currency, lines, gross, tds, total, approved_at) VALUES (?1, ?2, 'approved', ?3, ?4, ?5, ?6, ?7, datetime('now'))
      ON CONFLICT (teacher_id, month) DO UPDATE SET status = 'approved', currency = ?3, lines = ?4, gross = ?5, tds = ?6, total = ?7, approved_at = datetime('now'), updated_at = datetime('now') WHERE status = 'draft'`)
      .bind(t.id, month, s.currency, JSON.stringify(s.lines), s.gross, s.tds, s.total).run();
    return r.meta.changes ? json({ ok: true }) : fail("This payslip is already approved.", 409);
  }
  const id = int(b.id);
  if (!id) return fail("Payslip not found.", 404);
  let r;
  if (action === "reopen") r = await db.prepare("UPDATE teacher_payrolls SET status = 'draft', lines = '[]', approved_at = NULL, updated_at = datetime('now') WHERE id = ? AND status = 'approved'").bind(id).run();
  else if (action === "unpaid") r = await db.prepare("UPDATE teacher_payrolls SET status = 'approved', paid_on = '', paid_method = '', paid_ref = '', updated_at = datetime('now') WHERE id = ? AND status = 'paid'").bind(id).run();
  else if (action === "paid") {
    const on = text(b.paidOn, 10), how = String(b.method || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(on) || Number.isNaN(Date.parse(on)) || Date.parse(on) > Date.now() + 86400000) return fail("Enter the date you paid.");
    if (!METHODS.includes(how)) return fail("Choose how you paid.");
    r = await db.prepare("UPDATE teacher_payrolls SET status = 'paid', paid_on = ?, paid_method = ?, paid_ref = ?, updated_at = datetime('now') WHERE id = ? AND status = 'approved'").bind(on, how, text(b.ref, 80), id).run();
  } else return fail("Not found.", 404);
  if (!r.meta.changes) return fail("This payslip has changed. Refresh the page.", 409);
  if (action === "paid") {
    const row = await db.prepare("SELECT p.month, p.total, p.currency, t.display_name AS name, t.email FROM teacher_payrolls p JOIN teachers t ON t.id = p.teacher_id WHERE p.id = ? AND p.status = 'paid'").bind(id).first<Row>();
    if (row && typeof row.email === "string" && row.email.trim()) {
      const url = `https://satyaacademy.org/payslip?id=${id}`;
      await payrollEmail(env, String(row.email), String(row.name), String(row.month), Number(row.total), String(row.currency), url);
    }
  }
  return json({ ok: true });
}
