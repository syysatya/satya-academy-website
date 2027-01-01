// Billing: monthly invoices for parents.
//  - Teacher sets, per student: hourly or fixed monthly, currency (INR/USD), the monthly fee, and an hourly rate per
//    calendar (each calendar is one subject, e.g. "Sragvi_Coding"). Payment details are one shared setting.
//  - "Generate" builds a draft invoice per student for a month (India time). Hourly: every completed or missed
//    (no-show) class × rate; cancelled classes are free. Make-ups and extra classes are charged like any class.
//    Fixed: one flat line. Lines are saved inside the invoice, so later rate changes never alter it.
//  - The teacher adds adjustments, marks it Sent (parents can now see it) and later Paid.
//  - Earlier months still Sent (unpaid) are shown as "previous due". They are looked up live and never saved in the
//    invoice total, so nothing is counted twice and the due disappears as soon as the old invoice is marked Paid.
//  - Archived (switched-off) students: no drafts are made, and drafts left from before are hidden and cannot be sent.
//    Switching the student on brings them back. Invoices already sent stay, because that money is still owed.
//  - Receivable (Revenue page): this month's amount per student up to now, worked out live, plus unpaid sent invoices.
//  - Parents have their own accounts (tables `parents`, `parent_students`, `parent_sessions`; cookie sa_parent).
import type { Env } from "./worker";
import { isDemoTitle } from "./trials"; // demos are free for parents
import { viewAsFor } from "./viewas";
import { COUNTED } from "./calendar-off";
import { currentUser, fail, hashPassword, int, json, readJson, sha256Hex, text, validPassword, validUsername } from "./platform";
import { classStatus, getSetting, setSetting } from "./classes";

type Row = Record<string, unknown>;
const SETTINGS = "billing_settings";
const IST_MS = 330 * 60000;
const money = (n: unknown) => Math.round(Number(n || 0) * 100) / 100;
const validMonth = (m: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
function monthRange(month: string): [string, string] { // India-time calendar month, as UTC ISO
  const [y, m] = month.split("-").map(Number);
  return [new Date(Date.UTC(y, m - 1, 1) - IST_MS).toISOString(), new Date(Date.UTC(y, m, 1) - IST_MS).toISOString()];
}

export async function handleBilling(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const isAdmin = p.startsWith("/api/admin/billing") || p.startsWith("/api/admin/invoices") || p === "/api/admin/receivables" || /^\/api\/admin\/parents\/\d+\/gender$/.test(p);
  const isParent = p.startsWith("/api/parent/");
  if (!isAdmin && !isParent) return null;
  try {
    if (method === "POST") {
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
    }
    if (isParent) return await parentRoutes(request, env, p, method);
    const user = await currentUser(request, env);
    if (!user) return fail("Please log in.", 401, "login_required");
    if (user.role !== "admin") return fail("Teacher only.", 403);
    return await adminRoutes(request, env, url, p, method);
  } catch (error) {
    if (String(error).includes("UNIQUE")) return fail("That username is already taken.", 409);
    console.error("Billing API error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

async function loadSettings(db: D1Database): Promise<Row> {
  try { return JSON.parse(await getSetting(db, SETTINGS)) || {}; } catch { return {}; }
}
function shapeInvoice(r: Row, settings: Row | null = null) {
  return { id: r.id, number: `SA-${String(r.month).replace("-", "")}-${String(r.id).padStart(3, "0")}`, userId: r.user_id, studentName: r.student_name,
    parentName: r.parent_name || "", month: r.month, currency: r.currency, billingType: r.billing_type, status: r.status, total: r.total, note: r.note,
    lines: JSON.parse(String(r.lines || "[]")), adjustments: JSON.parse(String(r.adjustments || "[]")), createdAt: r.created_at, sentAt: r.sent_at, paidAt: r.paid_at,
    ...(settings ? { settings } : {}) };
}
const INV_SQL = `SELECT i.*, u.display_name AS student_name, b.parent_name FROM invoices i JOIN users u ON u.id = i.user_id LEFT JOIN billing_students b ON b.user_id = i.user_id`;

// Unpaid (sent) invoices from before `month`, oldest first; for one student or for everyone.
async function duesBefore(db: D1Database, month: string, userId = 0) {
  const { results } = await db.prepare(INV_SQL + ` WHERE i.status = 'sent' AND i.total > 0 AND i.month < ?1 AND (?2 = 0 OR i.user_id = ?2) ORDER BY i.month`).bind(month, userId).all<Row>();
  return results;
}
// Previous dues of one invoice. Only the same currency can be added up, so any other currency is left out.
function withDues(inv: ReturnType<typeof shapeInvoice>, dues: Row[]) {
  const previousDues = dues.filter((d) => d.user_id === inv.userId && d.currency === inv.currency && String(d.month) < String(inv.month))
    .map((d) => { const s = shapeInvoice(d); return { id: s.id, number: s.number, month: s.month, total: money(s.total) }; });
  const previousDue = money(previousDues.reduce((s, d) => s + d.total, 0));
  return { ...inv, previousDues, previousDue, totalDue: money((inv.status === "paid" ? 0 : Number(inv.total)) + previousDue) };
}

// Draft invoice lines for one student and month.
async function buildLines(db: D1Database, userId: number, cfg: Row, month: string) {
  return linesOf(await classRows(db, month, userId), cfg);
}
// The month's classes of one student, or of every student (userId 0), so many students need only one query.
async function classRows(db: D1Database, month: string, userId = 0): Promise<Row[]> {
  const [from, to] = monthRange(month);
  const { results } = await db.prepare(`SELECT st.user_id, s.title, s.start_at, s.end_at, s.gcal_status, a.mark, cs.name AS subject, cs.calendar_id, COALESCE(r.rate, 0) AS rate,
      (SELECT b.kind FROM class_bookings b WHERE b.event_id = s.event_id AND b.calendar_id = s.calendar_id LIMIT 1) AS kind
    FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND ${COUNTED}
    JOIN class_sessions s ON s.calendar_id = st.calendar_id AND s.gcal_status <> 'removed' AND s.hidden = 0
    LEFT JOIN class_attendance a ON a.session_id = s.id AND a.user_id = st.user_id
    LEFT JOIN billing_rates r ON r.calendar_id = st.calendar_id
    WHERE ${userId ? "st.user_id = ?1" : "?1 = 0"} AND s.start_at >= ?2 AND s.start_at < ?3 ORDER BY s.start_at`).bind(userId, from, to).all<Row>();
  return results;
}
function linesOf(results: Row[], cfg: Row) {
  const nowIso = new Date().toISOString();
  const billable = results.filter((r) => !isDemoTitle(r.title)).map((r) => ({ r, status: classStatus({ gcalStatus: String(r.gcal_status), title: String(r.title), startAt: String(r.start_at), endAt: String(r.end_at), mark: (r.mark as string | null) ?? null }, nowIso) }))
    .filter((x) => x.status === "completed" || x.status === "expired");
  const subject = (r: Row) => String(r.subject || "").replace(/[_-]?\s*satya academy\s*$/i, "").replace(/_/g, " ").trim() || "Class";
  const classLine = ({ r, status }: { r: Row; status: string }, fixed: boolean) => {
    const hours = Math.round(((Date.parse(String(r.end_at)) - Date.parse(String(r.start_at))) / 3600000) * 100) / 100;
    return { date: String(r.start_at), label: subject(r), qty: hours, rate: fixed ? 0 : money(r.rate), amount: fixed ? 0 : money(hours * Number(r.rate)),
      tag: status === "expired" ? "Missed (no-show)" : r.kind === "makeup" ? "Make-up" : r.kind === "extra" ? "Extra class" : "", ...(fixed ? { included: true } : {}) };
  };
  if (cfg.billing_type === "fixed") {
    // The flat fee, then each class of the month for the parent's information (amount 0, "included").
    return { lines: [{ label: "Monthly fee", qty: 1, rate: money(cfg.monthly_fee), amount: money(cfg.monthly_fee) }, ...billable.map((x) => classLine(x, true))], classesTaken: billable.length };
  }
  return { lines: billable.map((x) => classLine(x, false)), classesTaken: billable.length };
}
// Group calendars (2+ students) sometimes hold someone else's class, and then every child is billed for it. Finds the
// month's classes whose title is not the group's usual one, so the admin can take them out (they are hidden, which can be
// undone in Classes). Nothing is removed by itself. Titles can name other children: for the admin only, never saved in an invoice.
const plain = (t: unknown) => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
async function oddGroupClasses(db: D1Database, month: string): Promise<Map<number, Row[]>> {
  const [from, to] = monthRange(month), out = new Map<number, Row[]>();
  const { results } = await db.prepare(`SELECT s.id, s.calendar_id, s.title, s.start_at, s.end_at, s.gcal_status,
      EXISTS (SELECT 1 FROM class_bookings b WHERE b.event_id = s.event_id AND b.calendar_id = s.calendar_id) AS booked,
      (SELECT GROUP_CONCAT(st.user_id) FROM calendar_students st WHERE st.calendar_id = s.calendar_id) AS pupils
    FROM calendar_sources cs JOIN class_sessions s ON s.calendar_id = cs.calendar_id AND s.gcal_status <> 'removed' AND s.hidden = 0
    WHERE ${COUNTED} AND (SELECT COUNT(*) FROM calendar_students st WHERE st.calendar_id = cs.calendar_id) > 1
      AND s.start_at >= ?1 AND s.start_at < ?2 ORDER BY s.start_at`).bind(from, to).all<Row>();
  const nowIso = new Date().toISOString();
  for (const cal of new Set(results.map((r) => r.calendar_id))) {
    const rows = results.filter((r) => r.calendar_id === cal), count = new Map<string, number>();
    for (const r of rows) count.set(plain(r.title), (count.get(plain(r.title)) || 0) + 1);
    const [usual, n] = [...count].sort((a, b) => b[1] - a[1])[0];
    if (!usual || n < 3 || n * 2 <= rows.length) continue; // no clear usual title: don't guess
    const odd = rows.filter((r) => !plain(r.title).includes(usual) && !r.booked && !isDemoTitle(r.title)
      && !["cancelled", "upcoming", "live"].includes(classStatus({ gcalStatus: String(r.gcal_status), title: String(r.title), startAt: String(r.start_at), endAt: String(r.end_at), mark: null }, nowIso)));
    for (const u of String(rows[0].pupils).split(",").map(Number)) if (odd.length) out.set(u, [...(out.get(u) || []), ...odd.map((r) => ({ id: r.id, title: r.title, startAt: r.start_at }))]);
  }
  return out;
}
const totalOf = (lines: Row[], adj: Row[]) => money(lines.reduce((s, l) => s + Number(l.amount || 0), 0) + adj.reduce((s, a) => s + Number(a.amount || 0), 0));

// What parents owe right now: this month up to now, and earlier months sent but not paid. Read only.
async function receivables(db: D1Database) {
  const month = new Date(Date.now() + IST_MS).toISOString().slice(0, 7), real = `u.username NOT LIKE 'test\\_%' ESCAPE '\\'`;
  const [cfgs, rows, invs] = await Promise.all([
    db.prepare(`SELECT b.*, u.display_name AS name FROM billing_students b JOIN users u ON u.id = b.user_id AND u.active = 1 WHERE b.prepaid = 0 AND ${real}`).all<Row>(),
    classRows(db, month),
    db.prepare(`SELECT i.id, i.user_id, i.month, i.currency, i.status, i.total, i.adjustments, i.lines, u.display_name AS name, u.active FROM invoices i JOIN users u ON u.id = i.user_id
      WHERE ${real} AND (i.month = ?1 OR (i.month < ?1 AND i.status <> 'paid')) ORDER BY i.month`).bind(month).all<Row>(),
  ]);
  const out: Row[] = [], drafts: Row[] = [], now = new Map(invs.results.filter((i) => i.month === month).map((i) => [i.user_id, i]));
  for (const i of invs.results) {
    const amount = money(i.total), base = { id: i.id, name: i.name, month: i.month, currency: i.currency, amount };
    if (!amount) continue;
    if (i.status !== "draft") out.push({ ...base, status: i.status, classes: i.month === month ? JSON.parse(String(i.lines || "[]")).filter((l: Row) => l.date).length : null });
    else if (i.month !== month && Number(i.active) === 1) drafts.push(base);
  }
  for (const cfg of cfgs.results) {
    const inv = now.get(cfg.user_id);
    if (inv && inv.status !== "draft") continue;
    const { lines, classesTaken } = linesOf(rows.filter((r) => r.user_id === cfg.user_id), cfg);
    const amount = classesTaken ? totalOf(lines, inv ? JSON.parse(String(inv.adjustments || "[]")) : []) : 0;
    if (amount) out.push({ id: null, name: cfg.name, month, currency: cfg.currency, amount, status: "unsent", classes: classesTaken });
  }
  return { month, rows: out.sort((a, b) => String(a.name).localeCompare(String(b.name)) || String(a.month).localeCompare(String(b.month))), drafts };
}

// ---------- Teacher ----------
async function adminRoutes(request: Request, env: Env, url: URL, p: string, method: string): Promise<Response> {
  const db = env.DB;
  let m: RegExpMatchArray | null;

  if (p === "/api/admin/billing/settings") {
    if (method === "GET") return json({ settings: await loadSettings(db) });
    const b = await readJson(request), s: Row = {};
    for (const k of ["academy", "address", "upi", "bank", "paypal", "razorpay", "footer"]) s[k] = text(b[k], 600);
    await setSetting(db, SETTINGS, JSON.stringify(s));
    return json({ ok: true });
  }

  if (method === "GET" && p === "/api/admin/billing/students") {
    const [students, cfg, cals, parents] = await Promise.all([
      db.prepare("SELECT id, display_name AS name, active FROM users WHERE role = 'student' AND web = 0 ORDER BY display_name COLLATE NOCASE").all<Row>(),
      db.prepare("SELECT * FROM billing_students").all<Row>(),
      db.prepare(`SELECT st.user_id, cs.calendar_id AS id, cs.name, COALESCE(r.rate, 0) AS rate FROM calendar_students st
        JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND cs.ignored = 0 LEFT JOIN billing_rates r ON r.calendar_id = cs.calendar_id`).all<Row>(),
      db.prepare("SELECT ps.user_id, p.id, p.username, p.display_name AS name, p.gender FROM parent_students ps JOIN parents p ON p.id = ps.parent_id").all<Row>(),
    ]);
    const byUser = new Map(cfg.results.map((c) => [c.user_id, c]));
    return json({ students: students.results.map((s) => {
      const c = byUser.get(s.id) || {};
      return { id: s.id, name: s.name, active: s.active, configured: byUser.has(s.id), billingType: Number(c.prepaid) === 1 ? "package" : c.billing_type || "hourly", currency: c.currency || "INR",
        monthlyFee: c.monthly_fee || 0, parentName: c.parent_name || "", parentEmail: c.parent_email || "",
        calendars: cals.results.filter((x) => x.user_id === s.id).map((x) => ({ id: x.id, name: x.name, rate: x.rate })),
        parents: parents.results.filter((x) => x.user_id === s.id).map((x) => ({ id: x.id, username: x.username, name: x.name, gender: x.gender || "" })) };
    }) });
  }

  if (method === "POST" && (m = p.match(/^\/api\/admin\/billing\/students\/(\d+)$/))) {
    const id = Number(m[1]), b = await readJson(request);
    if (!(await db.prepare("SELECT 1 AS ok FROM users WHERE id = ? AND role = 'student'").bind(id).first())) return fail("Student not found.", 404);
    const stmts = [db.prepare(`INSERT INTO billing_students (user_id, billing_type, currency, monthly_fee, parent_name, parent_email) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
      ON CONFLICT (user_id) DO UPDATE SET billing_type = ?2, currency = ?3, monthly_fee = ?4, parent_name = ?5, parent_email = ?6, updated_at = datetime('now')`)
      .bind(id, b.billingType === "fixed" ? "fixed" : "hourly", b.currency === "USD" ? "USD" : "INR", Math.max(0, money(b.monthlyFee)), text(b.parentName, 100), text(b.parentEmail, 200)),
      // "package" = prepaid packages (same switch as Payments → Class balances); classes from now on use the class balance.
      db.prepare(`UPDATE billing_students SET prepaid = ?1, prepaid_since = CASE WHEN ?1 = 1 AND prepaid_since = '' THEN ?2 ELSE prepaid_since END WHERE user_id = ?3`)
        .bind(b.billingType === "package" ? 1 : 0, new Date().toISOString(), id)];
    const rates = b.rates && typeof b.rates === "object" ? (b.rates as Row) : {};
    for (const [cal, rate] of Object.entries(rates).slice(0, 50)) {
      stmts.push(db.prepare("INSERT INTO billing_rates (calendar_id, rate) VALUES (?1, ?2) ON CONFLICT (calendar_id) DO UPDATE SET rate = ?2").bind(text(cal, 300), Math.max(0, money(rate))));
    }
    await db.batch(stmts);
    return json({ ok: true });
  }

  // Parent's salutation on their dashboard: m = Sir, f = Mam, "" = name only.
  if (method === "POST" && (m = p.match(/^\/api\/admin\/parents\/(\d+)\/gender$/))) {
    const b = await readJson(request), g = b.gender === "m" || b.gender === "f" ? b.gender : "";
    const r = await db.prepare("UPDATE parents SET gender = ? WHERE id = ?").bind(g, Number(m[1])).run();
    return r.meta.changes ? json({ ok: true }) : fail("Parent not found.", 404);
  }

  // Create a parent login for a student, or link an existing parent (siblings), or reset its password.
  if (method === "POST" && (m = p.match(/^\/api\/admin\/billing\/students\/(\d+)\/parent$/))) {
    const id = Number(m[1]), b = await readJson(request);
    const username = text(b.username, 30).toLowerCase(), password = typeof b.password === "string" ? b.password : "", name = text(b.name, 80);
    if (!validUsername(username)) return fail("Username: 3-30 characters, lowercase letters, numbers, dot, dash or underscore.");
    if (!validPassword(password)) return fail("Password must be at least 8 characters.");
    if (await db.prepare("SELECT 1 AS ok FROM users WHERE username = ?").bind(username).first()) return fail("That username is used by a student or teacher.", 409);
    const { hash, salt } = await hashPassword(password);
    let parent = await db.prepare("SELECT id FROM parents WHERE username = ?").bind(username).first<{ id: number }>();
    if (parent) {
      await db.batch([db.prepare("UPDATE parents SET password_hash = ?, password_salt = ?, active = 1, display_name = COALESCE(NULLIF(?, ''), display_name) WHERE id = ?").bind(hash, salt, name, parent.id),
        db.prepare("DELETE FROM parent_sessions WHERE parent_id = ?").bind(parent.id)]);
    } else {
      const r = await db.prepare("INSERT INTO parents (username, display_name, password_hash, password_salt) VALUES (?, ?, ?, ?)").bind(username, name || username, hash, salt).run();
      parent = { id: Number(r.meta.last_row_id) };
    }
    await db.prepare("INSERT OR IGNORE INTO parent_students (parent_id, user_id) VALUES (?, ?)").bind(parent.id, id).run();
    return json({ ok: true });
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/billing\/students\/(\d+)\/parent\/(\d+)\/remove$/))) {
    await db.prepare("DELETE FROM parent_students WHERE user_id = ? AND parent_id = ?").bind(Number(m[1]), Number(m[2])).run();
    return json({ ok: true });
  }

  if (method === "GET" && p === "/api/admin/receivables") return json(await receivables(db));
  if (method === "GET" && p === "/api/admin/invoices") {
    const month = text(url.searchParams.get("month"), 7);
    if (!validMonth(month)) return fail("Choose a month.");
    const { results: all } = await db.prepare(INV_SQL.replace("i.*,", "i.*, u.active AS student_active,") + " WHERE i.month = ? ORDER BY u.display_name COLLATE NOCASE").bind(month).all<Row>();
    const off = (r: Row) => r.status === "draft" && !Number(r.student_active), results = all.filter((r) => !off(r));
    const [dues, odd] = await Promise.all([duesBefore(db, month), oddGroupClasses(db, month)]), listed = new Set(results.map((r) => `${r.user_id} ${r.currency}`));
    // otherDues: earlier unpaid invoices of students who have no invoice this month (or one in another currency).
    return json({ invoices: results.map((r) => ({ ...withDues(shapeInvoice(r), dues), oddClasses: r.status === "draft" ? odd.get(Number(r.user_id)) || [] : [] })),
      archivedDrafts: all.filter(off).map((r) => r.student_name),
      otherDues: dues.filter((d) => !listed.has(`${d.user_id} ${d.currency}`)).map((d) => shapeInvoice(d)) });
  }
  // Make (or remake) drafts for every student with billing set up. Sent and paid invoices are never touched.
  if (method === "POST" && p === "/api/admin/invoices/generate") {
    const b = await readJson(request), month = text(b.month, 7);
    if (!validMonth(month)) return fail("Choose a month.");
    const { results: cfgs } = await db.prepare(`SELECT b.* FROM billing_students b JOIN users u ON u.id = b.user_id AND u.active = 1 WHERE b.prepaid = 0`).all<Row>();
    let made = 0, skipped = 0;
    for (const cfg of cfgs) {
      const old = await db.prepare("SELECT id, status, adjustments, note FROM invoices WHERE user_id = ? AND month = ?").bind(cfg.user_id, month).first<Row>();
      if (old && old.status !== "draft") { skipped++; continue; }
      const { lines, classesTaken } = await buildLines(db, Number(cfg.user_id), cfg, month);
      if (!classesTaken) { if (old) await db.prepare("DELETE FROM invoices WHERE id = ? AND status = 'draft'").bind(old.id).run(); continue; } // no classes this month: no invoice, also for a monthly fee
      const adj = old ? JSON.parse(String(old.adjustments || "[]")) : [];
      const note = old && !/^\d+ class(es)? this month\.$/.test(String(old.note)) ? String(old.note) : ""; // drop the old automatic note
      await db.prepare(`INSERT INTO invoices (user_id, month, currency, billing_type, lines, adjustments, total, note) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
        ON CONFLICT (user_id, month) DO UPDATE SET currency = ?3, billing_type = ?4, lines = ?5, total = ?7, note = ?8`)
        .bind(cfg.user_id, month, cfg.currency, cfg.billing_type, JSON.stringify(lines), JSON.stringify(adj), totalOf(lines, adj), note).run();
      made++;
    }
    return json({ ok: true, made, skipped });
  }
  if ((m = p.match(/^\/api\/admin\/invoices\/(\d+)$/))) {
    const id = Number(m[1]);
    const r = await db.prepare(INV_SQL + " WHERE i.id = ?").bind(id).first<Row>();
    if (!r) return fail("Invoice not found.", 404);
    if (method === "GET") return json({ invoice: withDues(shapeInvoice(r, await loadSettings(db)), await duesBefore(db, String(r.month), Number(r.user_id))) });
    const b = await readJson(request);
    if (b.delete === true) {
      if (r.status !== "draft") return fail("Only drafts can be deleted.", 409);
      await db.prepare("DELETE FROM invoices WHERE id = ?").bind(id).run();
      return json({ ok: true });
    }
    const adj = Array.isArray(b.adjustments) ? (b.adjustments as Row[]).slice(0, 10).map((a) => ({ label: text(a.label, 100), amount: money(a.amount) })).filter((a) => a.label && a.amount) : JSON.parse(String(r.adjustments));
    const status = ["draft", "sent", "paid"].includes(String(b.status)) ? String(b.status) : String(r.status);
    if (status !== "draft" && r.status === "draft" && !(await db.prepare("SELECT 1 AS ok FROM users WHERE id = ? AND active = 1").bind(r.user_id).first())) return fail("This student is archived. Switch the student on first.", 409);
    if (status === "sent" && r.status === "draft" && r.billing_type === "fixed" && totalOf(JSON.parse(String(r.lines)), adj) <= 0) return fail("The monthly fee is ₹0. Set the student's fee first, then update the drafts.", 409);
    const note = typeof b.note === "string" ? text(b.note, 500) : String(r.note);
    await db.prepare(`UPDATE invoices SET adjustments = ?1, total = ?2, note = ?3, status = ?4,
      sent_at = CASE WHEN ?4 IN ('sent','paid') THEN COALESCE(sent_at, datetime('now')) ELSE NULL END,
      paid_at = CASE WHEN ?4 = 'paid' THEN COALESCE(paid_at, datetime('now')) ELSE NULL END WHERE id = ?5`)
      .bind(JSON.stringify(adj), totalOf(JSON.parse(String(r.lines)), adj), note, status, id).run();
    return json({ ok: true });
  }
  return fail("Not found.", 404);
}

// ---------- Parent ----------
export async function currentParent(request: Request, env: Env): Promise<{ id: number; username: string; display_name: string } | null> {
  const vp = viewAsFor(request, "p"); // admin "view as parent": read-only (cloudflare/viewas.ts)
  if (vp) { const u = await currentUser(request, env); if (u?.role === "admin") return await env.DB.prepare("SELECT id, username, display_name FROM parents WHERE id = ?").bind(vp).first(); }
  const match = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)sa_parent=([a-f0-9]{64})/);
  if (!match) return null;
  return await env.DB.prepare(`SELECT p.id, p.username, p.display_name FROM parent_sessions s JOIN parents p ON p.id = s.parent_id
    WHERE s.token_hash = ? AND s.expires_at > datetime('now') AND p.active = 1`).bind(await sha256Hex(match[1])).first();
}
async function parentRoutes(request: Request, env: Env, p: string, method: string): Promise<Response> {
  const db = env.DB, parent = await currentParent(request, env);
  if (method === "POST" && p === "/api/parent/logout") {
    const match = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)sa_parent=([a-f0-9]{64})/);
    if (match) await db.prepare("DELETE FROM parent_sessions WHERE token_hash = ?").bind(await sha256Hex(match[1])).run();
    return json({ ok: true }, 200, { "Set-Cookie": "sa_parent=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0" });
  }
  if (!parent) return fail("Please log in.", 401, "login_required");
  let m: RegExpMatchArray | null;
  // Parents only ever see invoices that were sent (or paid) for their own children.
  const MINE = `i.user_id IN (SELECT user_id FROM parent_students WHERE parent_id = ?1) AND i.status IN ('sent','paid')`;
  if (method === "GET" && p === "/api/parent/invoices") {
    const { results } = await db.prepare(INV_SQL + ` WHERE ${MINE} ORDER BY i.month DESC, u.display_name`).bind(parent.id).all<Row>();
    return json({ parent: { name: parent.display_name, username: parent.username }, invoices: results.map((r) => shapeInvoice(r)) });
  }
  if (method === "GET" && (m = p.match(/^\/api\/parent\/invoices\/(\d+)$/))) {
    const r = await db.prepare(INV_SQL + ` WHERE ${MINE} AND i.id = ?2`).bind(parent.id, Number(m[1])).first<Row>();
    if (!r) return fail("Invoice not found.", 404);
    return json({ invoice: withDues(shapeInvoice(r, await loadSettings(db)), await duesBefore(db, String(r.month), Number(r.user_id))) });
  }
  return fail("Not found.", 404);
}
