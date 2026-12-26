// Admin → Revenue: money received per month, by source, student and method, and what is still unpaid.
//   GET /api/admin/revenue?months=6|12|24
// Received = payments less refunds, plus invoices marked Paid by hand that have no payment record (so none is counted
// twice). An invoice counts in the month it bills for, whenever it was paid or marked paid (one for a later month counts in
// the current month until then). Packages and other payments count in full in the India-time month they are paid.
// INR and USD are never added together. Test accounts are left out.
import type { Env } from "./worker";
import { currentUser, fail, json } from "./platform";

type Row = Record<string, unknown>;
type Source = "invoices" | "packages" | "other";
const IST = 330 * 60000;
const r2 = (n: number) => Math.round(n * 100) / 100;
const NOT_TEST = `(u.id IS NULL OR u.username NOT LIKE 'test\\_%' ESCAPE '\\')`;
// "2026-12-24T10:00:00.000Z" and "2026-12-24 10:00:00" are both UTC in this database.
const utcMs = (s: unknown) => { const t = String(s || "").replace(" ", "T"); return Date.parse(/Z$|[+-]\d\d:\d\d$/.test(t) ? t : t + "Z"); };
const istMonth = (ms: number) => new Date(ms + IST).toISOString().slice(0, 7);

export async function handleRevenue(request: Request, env: Env, nowMs = Date.now()): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/api/admin/revenue") return null;
  if (request.method !== "GET") return fail("Not found.", 404);
  try {
    const user = await currentUser(request, env);
    if (!user || user.role !== "admin") return fail("Admin only.", 403);
    const span = [6, 12, 24].includes(Number(url.searchParams.get("months"))) ? Number(url.searchParams.get("months")) : 12;
    return json(await revenue(env.DB, span, nowMs));
  } catch (error) {
    console.error("Revenue error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

export async function revenue(db: D1Database, span: number, nowMs: number) {
  const now = new Date(nowMs + IST), y = now.getUTCFullYear(), m = now.getUTCMonth();
  const months = Array.from({ length: span }, (_, i) => new Date(Date.UTC(y, m - span + 1 + i, 1)).toISOString().slice(0, 7));
  const from = new Date(Date.UTC(y, m - span + 1, 1) - IST).toISOString();
  const [pays, hand, open] = await Promise.all([
    db.prepare(`SELECT p.currency, p.amount - p.refunded_amount AS amount, p.method, p.paid_at, p.quote_id, p.invoice_id, p.user_id, i.month AS bill_month, COALESCE(u.display_name, NULLIF(p.payer_name, ''), 'Not linked') AS name
      FROM payments p LEFT JOIN users u ON u.id = p.user_id LEFT JOIN invoices i ON i.id = p.invoice_id
      WHERE ${NOT_TEST} AND CASE WHEN i.month IS NULL THEN datetime(p.paid_at) >= datetime(?) ELSE i.month >= ? END`).bind(from, months[0]).all<Row>(),
    db.prepare(`SELECT i.currency, i.total AS amount, 'hand' AS method, i.paid_at, NULL AS quote_id, i.id AS invoice_id, i.user_id, i.month AS bill_month, u.display_name AS name
      FROM invoices i JOIN users u ON u.id = i.user_id WHERE i.status = 'paid' AND ${NOT_TEST} AND i.month >= ?
        AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.invoice_id = i.id)`).bind(months[0]).all<Row>(),
    db.prepare(`SELECT i.id, i.month, i.currency, i.total, u.display_name AS name FROM invoices i JOIN users u ON u.id = i.user_id
      WHERE i.status = 'sent' AND i.total > 0 AND ${NOT_TEST} ORDER BY i.month, u.display_name COLLATE NOCASE`).all<Row>(),
  ]);
  const make = () => ({ months: months.map((k) => ({ month: k, invoices: 0, packages: 0, other: 0, total: 0 })), students: new Map<string, { name: string; amount: number }>(), methods: new Map<string, number>() });
  const cur: Record<string, ReturnType<typeof make>> = {};
  const thisMonth = months[span - 1];
  for (const r of [...pays.results, ...hand.results]) {
    const bill = String(r.bill_month || ""), month = bill ? (bill > thisMonth ? thisMonth : bill) : istMonth(utcMs(r.paid_at));
    const c = (cur[String(r.currency)] ||= make()), slot = c.months.find((x) => x.month === month), amount = Number(r.amount) || 0;
    if (!slot || !amount) continue;
    const src: Source = r.invoice_id ? "invoices" : r.quote_id ? "packages" : "other";
    slot[src] = r2(slot[src] + amount); slot.total = r2(slot.total + amount);
    const key = r.user_id ? "u" + r.user_id : "n" + r.name, s = c.students.get(key) || { name: String(r.name), amount: 0 };
    s.amount = r2(s.amount + amount); c.students.set(key, s);
    c.methods.set(String(r.method), r2((c.methods.get(String(r.method)) || 0) + amount));
  }
  for (const r of open.results) cur[String(r.currency)] ||= make();
  return { thisMonth, span, currencies: ["INR", "USD"].filter((k) => cur[k]).map((k) => {
    const c = cur[k], unpaid = open.results.filter((r) => r.currency === k).map((r) => ({ id: r.id, name: r.name, month: r.month, total: Number(r.total) }));
    return { currency: k, months: c.months, total: r2(c.months.reduce((s, x) => s + x.total, 0)), thisMonth: c.months[span - 1].total, lastMonth: c.months[span - 2].total,
      students: [...c.students.values()].sort((a, b) => b.amount - a.amount), methods: [...c.methods].map(([method, amount]) => ({ method, amount })).sort((a, b) => b.amount - a.amount),
      unpaid, unpaidTotal: r2(unpaid.reduce((s, x) => s + x.total, 0)) };
  }) };
}
