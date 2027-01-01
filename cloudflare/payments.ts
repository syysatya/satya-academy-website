// Payments: class packages, quotes with a pay link, Razorpay, receipts, and prepaid class balances.
//   Admin:   GET  /api/admin/payments                       packages, quotes, payments, prepaid balances
//            POST /api/admin/payments/packages              {id?, name, subject, classes, priceInr, priceUsd, validityDays, active}
//            POST /api/admin/payments/quotes                {id?, userId?, leadName, leadEmail, leadPhone, trialId?, currency, lines, discount, note, expiresDays}
//            POST /api/admin/payments/quotes/<id>/send | /cancel | /link {userId}
//            POST /api/admin/payments/record                {quoteId? | invoiceId? | userId?, amount, currency, method, reference, note}
//            POST /api/admin/payments/<id>/refund           {amount, classes, note}
//            POST /api/admin/payments/students/<id>/mode    {prepaid}
//            POST /api/admin/payments/credits               {userId, classes, label, note}   (corrections, opening balances)
//            GET  /api/admin/payments/students/<id>         one student's ledger
//   Public:  GET  /api/pay/<token>            the quote (anyone with the link)   POST /api/pay/<token>/start   -> Razorpay link
//            GET  /api/pay/<token>/return     Razorpay sends the payer back here  GET /api/receipt/<token>
//            POST /api/payments/razorpay-webhook   (payment_link.paid)
//   Parent:  GET  /api/parent/payments        quotes, receipts and class balances of their children
//            POST /api/parent/invoices/<id>/pay   -> Razorpay link for a sent monthly invoice
//            POST /api/parent/invoices/pay-all    {currency} -> one Razorpay link for every unpaid invoice of their children
//   Student: GET  /api/student/balance
// Razorpay keys are Cloudflare secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET.
// No GST registration yet: documents are receipts, not tax invoices.
import type { Env } from "./worker";
import { isDemoTitle } from "./trials"; // demos are free for parents
import { currentUser, fail, int as toInt, json, readJson, text } from "./platform";
import { classStatus, getSetting } from "./classes";
import { currentParent } from "./billing";
import { COUNTED } from "./calendar-off";
import { parentEmail, teacherAlert, SITE } from "./notify";
import { balance, callbackSignatureOk, cleanLines, isTrialPackage, withFee, minorUnits, quoteTotal, receiptNumber, round2, webhookSignatureOk, type Credit, type Used } from "./payments-logic";

type Row = Record<string, unknown>;
type PayEnv = Env & { RAZORPAY_KEY_ID?: string; RAZORPAY_KEY_SECRET?: string; RAZORPAY_WEBHOOK_SECRET?: string };
const METHODS = ["razorpay", "upi", "bank", "paypal", "cash", "other"];
const DAY = 86400000;
// An id from the page: a positive whole number, or null ("", 0, null and missing all mean none).
const int = (v: unknown) => { const n = toInt(v); return n !== null && n > 0 ? n : null; };
const token = () => [...crypto.getRandomValues(new Uint8Array(20))].map((b) => b.toString(16).padStart(2, "0")).join("");
const gatewayReady = (env: PayEnv) => !!(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
const settingsOf = async (db: D1Database): Promise<Row> => { try { return JSON.parse(await getSetting(db, "billing_settings")) || {}; } catch { return {}; } };
// Transaction charge %: no longer added to any payment (packages, quotes, invoices) — it is only kept off refunds
// (refund = unused classes × price per class, less transaction charges; see refund policy). Setting kept for refund notes.
const usdFeePct = async (db: D1Database) => { const v = Number((await settingsOf(db)).usdFeePct); return Number.isFinite(v) && v >= 0 && v <= 10 ? v : 2; };
// Packages a parent may buy for one child: active, in the child's price tier (if set), trial pack only once unless the admin allows it again.
async function offersFor(db: D1Database, userId: number) {
  const b = await db.prepare("SELECT currency, price_tier, trial_ok, discount_pct FROM billing_students WHERE user_id = ?").bind(userId).first<Row>().catch(() => null);
  const off = Math.min(50, Math.max(0, Number(b?.discount_pct) || 0)); // the student's extra discount %
  const currency = b?.currency === "USD" ? "USD" : "INR", tier = String(b?.price_tier || "");
  const pk = (await db.prepare("SELECT * FROM packages WHERE active = 1 ORDER BY sort, classes").all<Row>()).results.filter((p) => !tier || p.subject === tier);
  const hadTrial = Number(b?.trial_ok) === 1 ? false : !!(await db.prepare("SELECT 1 FROM class_credits c JOIN packages p ON p.id = c.package_id WHERE c.user_id = ? AND c.classes > 0 AND lower(p.name) LIKE '%trial%' LIMIT 1").bind(userId).first());
  const packages = pk.filter((p) => !(hadTrial && isTrialPackage(p as { name: string }))).map((p) => ({ id: Number(p.id), name: String(p.name), tier: String(p.subject), classes: Number(p.classes),
    price: round2(Number(currency === "USD" ? p.price_usd : p.price_inr) * (1 - off / 100)), extraOff: off, validityDays: Number(p.validity_days) })).filter((p) => p.price > 0);
  return { currency, tier, packages };
}

// ---------- shapes ----------
function shapeQuote(r: Row) {
  const expired = r.status === "sent" && !!r.expires_at && Date.parse(String(r.expires_at)) < Date.now();
  return { id: r.id, number: `SA-Q-${String(r.id).padStart(4, "0")}`, token: r.token, userId: r.user_id ?? null, studentName: r.student_name || "",
    leadName: r.lead_name, leadEmail: r.lead_email, leadPhone: r.lead_phone, trialId: r.trial_id ?? null, currency: r.currency,
    lines: JSON.parse(String(r.lines || "[]")), discount: r.discount, total: r.total, note: r.note, status: expired ? "expired" : r.status,
    expiresAt: r.expires_at, createdAt: r.created_at, sentAt: r.sent_at, paidAt: r.paid_at, credited: !!r.credited, link: `${SITE}/pay?t=${r.token}` };
}
function shapePayment(r: Row) {
  return { id: r.id, receiptNo: receiptNumber(Number(r.id), String(r.paid_at)), token: r.token, quoteId: r.quote_id ?? null, invoiceId: r.invoice_id ?? null,
    userId: r.user_id ?? null, studentName: r.student_name || "", payerName: r.payer_name, payerEmail: r.payer_email, description: r.description,
    currency: r.currency, amount: r.amount, method: r.method, reference: r.reference, refunded: r.refunded_amount, note: r.note, paidAt: r.paid_at,
    receiptLink: `${SITE}/receipt?t=${r.token}` };
}
const Q_SQL = "SELECT q.*, u.display_name AS student_name FROM quotes q LEFT JOIN users u ON u.id = q.user_id";
const P_SQL = "SELECT p.*, u.display_name AS student_name FROM payments p LEFT JOIN users u ON u.id = p.user_id";

// ---------- balances ----------
async function usedClasses(db: D1Database, userId: number, sinceIso: string): Promise<Used[]> {
  if (!sinceIso) return [];
  const nowIso = new Date().toISOString();
  const { results } = await db.prepare(`SELECT s.title, s.start_at, s.end_at, s.gcal_status, a.mark FROM calendar_students st
    JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND ${COUNTED}
    JOIN class_sessions s ON s.calendar_id = st.calendar_id AND s.gcal_status <> 'removed' AND s.hidden = 0
    LEFT JOIN class_attendance a ON a.session_id = s.id AND a.user_id = st.user_id
    WHERE st.user_id = ?1 AND s.start_at >= ?2 ORDER BY s.start_at`).bind(userId, sinceIso).all<Row>();
  // Same rule as monthly invoices: completed classes and no-shows use a class; cancelled classes don't.
  return results.filter((r) => !isDemoTitle(r.title)).filter((r) => ["completed", "expired"].includes(classStatus({ gcalStatus: String(r.gcal_status), title: String(r.title), startAt: String(r.start_at), endAt: String(r.end_at), mark: (r.mark as string | null) ?? null }, nowIso)))
    .map((r) => ({ ms: Date.parse(String(r.start_at)), hours: Math.round(((Date.parse(String(r.end_at)) - Date.parse(String(r.start_at))) / 3600000) * 4) / 4 }));
}
export async function studentBalance(db: D1Database, userId: number) {
  const [b, cr] = await Promise.all([
    db.prepare("SELECT prepaid, prepaid_since FROM billing_students WHERE user_id = ?").bind(userId).first<Row>(),
    db.prepare("SELECT * FROM class_credits WHERE user_id = ? ORDER BY created_at, id").bind(userId).all<Row>(),
  ]);
  const prepaid = !!b && Number(b.prepaid) === 1;
  const credits: Credit[] = cr.results.map((c) => ({ id: Number(c.id), classes: Number(c.classes), createdMs: Date.parse(String(c.created_at).replace(" ", "T") + (String(c.created_at).includes("Z") ? "" : "Z")),
    expiresMs: c.expires_at ? Date.parse(String(c.expires_at)) : null, label: String(c.label) }));
  const used = prepaid ? await usedClasses(db, userId, String(b?.prepaid_since || "")) : [];
  return { prepaid, since: String(b?.prepaid_since || ""), ...balance(credits, used, Date.now()), credits: cr.results.map((c) => ({ id: c.id, label: c.label, classes: c.classes, expiresAt: c.expires_at, note: c.note, createdAt: c.created_at, paymentId: c.payment_id })) };
}
async function setPrepaid(db: D1Database, userId: number, on: boolean, sinceIso: string) {
  await db.prepare("INSERT OR IGNORE INTO billing_students (user_id) VALUES (?)").bind(userId).run();
  await db.prepare(`UPDATE billing_students SET prepaid = ?1, prepaid_since = CASE WHEN ?1 = 1 AND prepaid_since = '' THEN ?2 ELSE prepaid_since END, updated_at = datetime('now') WHERE user_id = ?3`)
    .bind(on ? 1 : 0, sinceIso, userId).run();
}
// Class credits for a paid quote, once it belongs to a student.
async function creditQuote(db: D1Database, q: Row, paymentId: number | null) {
  if (!q.user_id || Number(q.credited) === 1 || q.status !== "paid") return;
  const paid = Date.parse(String(q.paid_at || new Date().toISOString()));
  const lines = JSON.parse(String(q.lines || "[]")) as Row[];
  const stmts = lines.filter((l) => Number(l.classes) > 0).map((l) => db.prepare("INSERT INTO class_credits (user_id, payment_id, package_id, label, classes, expires_at, note) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(q.user_id, paymentId, l.packageId ?? null, String(l.label), Number(l.classes) * Number(l.qty || 1), Number(l.validityDays) > 0 ? new Date(paid + Number(l.validityDays) * DAY).toISOString() : "", `Quote SA-Q-${String(q.id).padStart(4, "0")}`));
  stmts.push(db.prepare("UPDATE quotes SET credited = 1 WHERE id = ?").bind(q.id));
  await db.batch(stmts);
  if (lines.some((l) => Number(l.classes) > 0)) await setPrepaid(db, Number(q.user_id), true, new Date(paid).toISOString());
}

// Records one payment (idempotent for Razorpay payments) and marks the quote or invoice paid.
async function recordPayment(env: PayEnv, p: { quoteId?: number | null; invoiceId?: number | null; userId?: number | null; amount: number; currency: string; method: string; reference: string; gatewayPaymentId?: string; note?: string; quiet?: boolean }) {
  const db = env.DB;
  if (p.gatewayPaymentId) {
    const seen = await db.prepare(P_SQL + " WHERE p.gateway_payment_id = ?").bind(p.gatewayPaymentId).first<Row>();
    if (seen) return seen;
  }
  let userId = p.userId ?? null, payerName = "", payerEmail = "", description = "";
  let q: Row | null = null;
  if (p.quoteId) {
    q = await db.prepare(Q_SQL + " WHERE q.id = ?").bind(p.quoteId).first<Row>();
    if (!q) throw new Error("quote not found");
    userId = (q.user_id as number) ?? userId;
    payerName = String(q.lead_name || ""); payerEmail = String(q.lead_email || "");
    description = (JSON.parse(String(q.lines)) as Row[]).map((l) => `${l.label}${Number(l.qty) !== 1 ? " × " + l.qty : ""}`).join(", ");
  }
  if (p.invoiceId) {
    const inv = await db.prepare("SELECT i.*, u.display_name AS student_name FROM invoices i JOIN users u ON u.id = i.user_id WHERE i.id = ?").bind(p.invoiceId).first<Row>();
    if (!inv) throw new Error("invoice not found");
    userId = inv.user_id as number; description = `Invoice SA-${String(inv.month).replace("-", "")}-${String(inv.id).padStart(3, "0")} (${inv.month}) for ${inv.student_name}`;
  }
  if (userId) {
    const b = await db.prepare("SELECT parent_name, parent_email FROM billing_students WHERE user_id = ?").bind(userId).first<Row>();
    payerName = payerName || String(b?.parent_name || ""); payerEmail = payerEmail || String(b?.parent_email || "");
    if (!description) { const u = await db.prepare("SELECT display_name FROM users WHERE id = ?").bind(userId).first<Row>(); description = `Classes for ${u?.display_name || "student"}`; }
  }
  const nowIso = new Date().toISOString();
  const r = await db.prepare(`INSERT INTO payments (token, quote_id, invoice_id, user_id, payer_name, payer_email, description, currency, amount, method, reference, gateway_payment_id, note, paid_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(token(), p.quoteId ?? null, p.invoiceId ?? null, userId, payerName, payerEmail, description || "Payment",
    p.currency, round2(p.amount), p.method, p.reference, p.gatewayPaymentId || null, p.note || "", nowIso).run();
  const paymentId = Number(r.meta.last_row_id);
  if (q) {
    await db.prepare("UPDATE quotes SET status = 'paid', paid_at = ? WHERE id = ? AND status <> 'paid'").bind(nowIso, q.id).run();
    await creditQuote(db, { ...q, status: "paid", paid_at: nowIso }, paymentId);
  }
  if (p.invoiceId) await db.prepare("UPDATE invoices SET status = 'paid', paid_at = datetime('now') WHERE id = ?").bind(p.invoiceId).run();
  const pay = (await db.prepare(P_SQL + " WHERE p.id = ?").bind(paymentId).first<Row>())!;
  if (!p.quiet) await notifyPaid(env, [pay]);
  return pay;
}
// Tells the admin and the parent. Several receipts (one payment for several invoices) go in one message.
async function notifyPaid(env: PayEnv, rows: Row[]) {
  const all = rows.map(shapePayment), s = { ...all[0], amount: all.reduce((t, x) => t + Number(x.amount), 0), receiptNo: all.map((x) => x.receiptNo).join(", "),
    description: all.map((x) => x.description).join("; "), receiptLink: all.map((x) => x.receiptLink).join("\n") };
  const amt = `${s.currency === "USD" ? "US$" : "₹"}${round2(s.amount)}`;
  await teacherAlert(env, `Payment received: ${amt} (${s.receiptNo})`, [`${s.payerName || s.studentName || "Someone"} paid ${amt} by ${s.method}.`, String(s.description), `Receipt: ${s.receiptLink}`]).catch(() => {});
  if (s.payerEmail) await parentEmail(env, String(s.payerEmail), `Payment received – receipt ${s.receiptNo}`,
    `Dear ${s.payerName || "parent"},\n\nThank you. We have received ${amt} for ${s.description}.\n\nYour receipt: ${s.receiptLink}\n\nWarm regards,\nSatyanarayana Yedla\nSatya Academy`).catch(() => {});
}

// ---------- Razorpay ----------
async function razorpayLink(env: PayEnv, o: { amount: number; currency: string; description: string; reference: string; name: string; email: string; phone: string; callback: string; expiresMs?: number }) {
  const body: Row = { amount: minorUnits(o.amount), currency: o.currency, description: o.description.slice(0, 2000), reference_id: o.reference.slice(0, 40),
    callback_url: o.callback, callback_method: "get", notify: { sms: false, email: false }, reminder_enable: false,
    customer: { ...(o.name ? { name: o.name.slice(0, 100) } : {}), ...(o.email ? { email: o.email } : {}), ...(o.phone ? { contact: o.phone.replace(/[^\d+]/g, "") } : {}) } };
  if (o.expiresMs && o.expiresMs > Date.now() + 20 * 60000) body.expire_by = Math.floor(o.expiresMs / 1000);
  const res = await fetch("https://api.razorpay.com/v1/payment_links", { method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Basic " + btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`) }, body: JSON.stringify(body) });
  const d = await res.json().catch(() => ({})) as Row;
  if (!res.ok || !d.short_url) { console.error("Razorpay link failed", res.status, JSON.stringify(d).slice(0, 300)); throw new Error("razorpay"); }
  return { id: String(d.id), url: String(d.short_url) };
}

export async function handlePayments(request: Request, env: PayEnv): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method, db = env.DB;
  const isAdmin = p === "/api/admin/payments" || p.startsWith("/api/admin/payments/");
  const isPublic = p.startsWith("/api/pay/") || p.startsWith("/api/receipt/") || p === "/api/payments/razorpay-webhook";
  const isParent = p === "/api/parent/payments" || p === "/api/parent/packages/buy" || p === "/api/parent/invoices/pay-all" || /^\/api\/parent\/invoices\/\d+\/pay$/.test(p);
  const isStudent = p === "/api/student/balance";
  if (!isAdmin && !isPublic && !isParent && !isStudent) return null;
  // The webhook comes from Razorpay's servers; every other POST must come from this site.
  if (method === "POST" && p !== "/api/payments/razorpay-webhook") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  try {
    if (p === "/api/payments/razorpay-webhook") return await webhook(request, env);
    if (isPublic) return await publicRoutes(request, env, url, p, method);
    if (isParent) return await parentRoutes(request, env, p, method);
    const user = await currentUser(request, env);
    if (!user) return fail("Please log in.", 401, "login_required");
    if (isStudent) {
      if (user.role !== "student") return fail("Not found.", 404);
      const b = await studentBalance(db, user.id);
      return json({ prepaid: b.prepaid, purchased: b.purchased, used: b.used, remaining: b.remaining, unpaid: b.unpaid, nextExpiry: b.nextExpiry ? new Date(b.nextExpiry).toISOString() : "" });
    }
    if (user.role !== "admin") return fail("Admin only.", 403);
    return await adminRoutes(request, env, p, method);
  } catch (e) {
    console.error("Payments error", e);
    return fail(String(e).includes("razorpay") ? "Razorpay could not create the payment link. Please check the Razorpay keys, or try again." : "Something went wrong. Please try again.", 500);
  }
}

async function webhook(request: Request, env: PayEnv): Promise<Response> {
  const raw = await request.text();
  if (!(await webhookSignatureOk(raw, request.headers.get("X-Razorpay-Signature") || "", env.RAZORPAY_WEBHOOK_SECRET || ""))) return fail("Bad signature.", 401);
  let ev: Row; try { ev = JSON.parse(raw); } catch { return fail("Bad JSON."); }
  if (ev.event !== "payment_link.paid") return json({ ok: true, ignored: true });
  const pl = ((ev.payload as Row)?.payment_link as Row)?.entity as Row, pay = ((ev.payload as Row)?.payment as Row)?.entity as Row;
  if (!pl || !pay) return json({ ok: true, ignored: true });
  await settleLink(env, String(pl.reference_id || ""), String(pay.id), Number(pl.amount_paid ?? pay.amount) / 100, String(pl.currency || pay.currency), String(pay.method || ""));
  return json({ ok: true });
}
// reference "Q-<id>" = quote; "I-<id>.<id>…-<stamp>" = one or more monthly invoices (older links: "I-<id>").
// The stamp keeps references unique, so a parent who left the payment page can start again.
async function settleLink(env: PayEnv, reference: string, paymentId: string, amount: number, currency: string, via: string) {
  const m = reference.match(/^([QI])-(\d+(?:\.\d+)*)(?:-[a-z0-9]+)?$/);
  if (!m || !paymentId) return null;
  const ids = m[2].split(".").map(Number), method = "razorpay", ref = via ? `Razorpay ${via} ${paymentId}` : `Razorpay ${paymentId}`;
  if (m[1] === "I" && ids.length > 1) {
    // One payment for several invoices: each invoice gets its own payment row and receipt. The rows add up to exactly
    // what was paid (oldest invoice first, any difference on the last). Saved once, even if Razorpay calls twice.
    const db = env.DB, ph = ids.map(() => "?").join(",");
    const invs = (await db.prepare(`SELECT id, total FROM invoices WHERE id IN (${ph}) ORDER BY month, id`).bind(...ids).all<{ id: number; total: number }>()).results;
    if (!invs.length) throw new Error("invoices not found");
    let left = round2(amount); const fresh: Row[] = [];
    for (const [i, inv] of invs.entries()) {
      const part = i === invs.length - 1 ? left : Math.min(left, round2(inv.total)); left = round2(left - part);
      const gid = `${paymentId}:${inv.id}`;
      if (part <= 0 || (await db.prepare("SELECT 1 AS ok FROM payments WHERE gateway_payment_id = ?").bind(gid).first())) continue;
      fresh.push(await recordPayment(env, { invoiceId: inv.id, amount: part, currency, method, reference: ref, gatewayPaymentId: gid, note: `Part of one payment of ${currency} ${round2(amount)}.`, quiet: true }));
    }
    if (fresh.length) await notifyPaid(env, fresh);
    return fresh[0] ?? null;
  }
  return recordPayment(env, { quoteId: m[1] === "Q" ? ids[0] : null, invoiceId: m[1] === "I" ? ids[0] : null, amount, currency, method, reference: ref, gatewayPaymentId: paymentId });
}

async function publicRoutes(request: Request, env: PayEnv, url: URL, p: string, method: string): Promise<Response> {
  const db = env.DB;
  let m: RegExpMatchArray | null;
  if (method === "GET" && (m = p.match(/^\/api\/receipt\/([a-f0-9]{40})$/))) {
    const r = await db.prepare(P_SQL + " WHERE p.token = ?").bind(m[1]).first<Row>();
    if (!r) return fail("Receipt not found.", 404);
    const s = await settingsOf(db);
    return json({ receipt: shapePayment(r), academy: { name: s.academy || "Satya Academy", address: s.address || "Visakhapatnam, Andhra Pradesh, India", footer: s.footer || "" } });
  }
  if (!(m = p.match(/^\/api\/pay\/([a-f0-9]{40})(?:\/(start|return))?$/))) return fail("Not found.", 404);
  const q = await db.prepare(Q_SQL + " WHERE q.token = ?").bind(m[1]).first<Row>();
  if (!q || q.status === "draft") return fail("This link is not valid.", 404);
  const quote = shapeQuote(q);
  if (method === "GET" && !m[2]) {
    const paid = quote.status === "paid" ? await db.prepare("SELECT token FROM payments WHERE quote_id = ? ORDER BY id DESC LIMIT 1").bind(q.id).first<Row>() : null;
    const s = await settingsOf(db);
    return json({ quote: { ...quote, token: undefined, trialId: undefined, userId: undefined }, canPayOnline: gatewayReady(env), receiptToken: paid?.token || "",
      payOther: { upi: s.upi || "", bank: s.bank || "", paypal: s.paypal || "" }, academy: { name: s.academy || "Satya Academy" } });
  }
  if (method === "POST" && m[2] === "start") {
    if (quote.status === "paid") return fail("This quote is already paid.", 409);
    if (quote.status !== "sent") return fail(quote.status === "expired" ? "This quote has expired. Please ask Satya Academy for a new one." : "This quote can't be paid.", 409);
    if (!gatewayReady(env)) return fail("Online payment is not set up yet. Please use one of the other ways to pay.", 409);
    if (q.gateway_link_url) return json({ url: q.gateway_link_url });
    const link = await razorpayLink(env, { amount: Number(q.total), currency: String(q.currency), description: `Satya Academy ${quote.number}: ` + (quote.lines as Row[]).map((l) => l.label).join(", "),
      reference: `Q-${q.id}`, name: String(q.lead_name || q.student_name || ""), email: String(q.lead_email || ""), phone: String(q.lead_phone || ""),
      callback: `${SITE}/api/pay/${q.token}/return`, expiresMs: q.expires_at ? Date.parse(String(q.expires_at)) : undefined });
    await db.prepare("UPDATE quotes SET gateway_link_id = ?, gateway_link_url = ? WHERE id = ?").bind(link.id, link.url, q.id).run();
    return json({ url: link.url });
  }
  if (method === "GET" && m[2] === "return") {
    const sp = url.searchParams, ok = await callbackSignatureOk({ linkId: sp.get("razorpay_payment_link_id") || "", referenceId: sp.get("razorpay_payment_link_reference_id") || "",
      status: sp.get("razorpay_payment_link_status") || "", paymentId: sp.get("razorpay_payment_id") || "", signature: sp.get("razorpay_signature") || "" }, env.RAZORPAY_KEY_SECRET || "");
    // A good signature with status "paid" records the payment at once; the webhook does it too (never twice).
    if (ok && sp.get("razorpay_payment_link_status") === "paid" && sp.get("razorpay_payment_link_id") === q.gateway_link_id && sp.get("razorpay_payment_link_reference_id") === `Q-${q.id}`)
      await recordPayment(env, { quoteId: Number(q.id), amount: Number(q.total), currency: String(q.currency), method: "razorpay", reference: `Razorpay ${sp.get("razorpay_payment_id")}`, gatewayPaymentId: sp.get("razorpay_payment_id") || "" });
    return new Response(null, { status: 302, headers: { Location: `/pay?t=${q.token}&back=1` } });
  }
  return fail("Not found.", 404);
}

async function parentRoutes(request: Request, env: PayEnv, p: string, method: string): Promise<Response> {
  const db = env.DB, parent = await currentParent(request, env);
  if (!parent) return fail("Please log in.", 401, "login_required");
  const kids = (await db.prepare("SELECT u.id, u.display_name FROM parent_students ps JOIN users u ON u.id = ps.user_id WHERE ps.parent_id = ?").bind(parent.id).all<Row>()).results;
  const ids = kids.map((k) => Number(k.id));
  if (method === "GET" && p === "/api/parent/payments") {
    if (!ids.length) return json({ quotes: [], receipts: [], balances: [], canPayOnline: gatewayReady(env) });
    const ph = ids.map(() => "?").join(",");
    const [qs, ps] = await Promise.all([
      db.prepare(Q_SQL + ` WHERE q.user_id IN (${ph}) AND q.status IN ('sent','paid') ORDER BY q.id DESC LIMIT 50`).bind(...ids).all<Row>(),
      db.prepare(P_SQL + ` WHERE p.user_id IN (${ph}) ORDER BY p.id DESC LIMIT 100`).bind(...ids).all<Row>(),
    ]);
    const balances = [];
    const offers = [];
    for (const k of kids) {
      const b = await studentBalance(db, Number(k.id));
      // Each package bought (or classes added) for this child, newest first, with what was used from it.
      const paid = new Map(ps.results.map((x) => [Number(x.id), x]));
      const packs = b.credits.filter((c) => Number(c.classes) > 0).map((c) => {
        const pk = b.packs.find((x) => x.id === Number(c.id)), pay = c.paymentId ? paid.get(Number(c.paymentId)) : undefined;
        return { label: String(c.label), classes: Number(c.classes), used: pk?.used ?? 0, left: pk?.left ?? 0, expired: !!pk?.expired, boughtAt: String(c.createdAt || ""), expiresAt: String(c.expiresAt || ""),
          amount: pay ? Number(pay.amount) : null, currency: pay ? String(pay.currency) : "" };
      }).reverse();
      if (b.prepaid || b.purchased) balances.push({ userId: k.id, name: k.display_name, purchased: b.purchased, used: b.used, remaining: b.remaining, unpaid: b.unpaid, expired: b.expired, nextExpiry: b.nextExpiry ? new Date(b.nextExpiry).toISOString() : "", packs });
      if (b.prepaid) offers.push({ userId: k.id, name: k.display_name, ...(await offersFor(db, Number(k.id))) });
    }
    return json({ quotes: qs.results.map(shapeQuote).map((q) => ({ ...q, trialId: undefined })), receipts: ps.results.map(shapePayment), balances, offers, feePct: await usdFeePct(db), canPayOnline: gatewayReady(env) });
  }
  if (p === "/api/parent/packages/buy") {
    if (method !== "POST") return fail("Method not allowed.", 405);
    const b = await readJson(request), userId = int(b.userId), pkgId = int(b.packageId);
    if (!userId || !ids.includes(userId)) return fail("Choose your child.");
    const o = await offersFor(db, userId), pk = o.packages.find((x) => x.id === pkgId);
    if (!pk) return fail("This package is not available. Please choose another one.");
    const lines = withFee([{ label: pk.name + (pk.tier ? " – " + pk.tier : "") + (pk.extraOff ? ` (incl. ${pk.extraOff}% special discount)` : ""), qty: 1, rate: round2(pk.price), amount: round2(pk.price), classes: pk.classes, packageId: pk.id, validityDays: pk.validityDays || undefined }], o.currency, 0, 0);
    const tok = token(), kid = kids.find((k) => Number(k.id) === userId)!;
    const r = await db.prepare(`INSERT INTO quotes (token, user_id, lead_name, currency, lines, discount, total, note, status, sent_at, expires_at) VALUES (?, ?, ?, ?, ?, 0, ?, ?, 'sent', datetime('now'), ?)`)
      .bind(tok, userId, String(parent.display_name || ""), o.currency, JSON.stringify(lines), quoteTotal(lines, 0), `Bought by parent for ${kid.display_name}`, new Date(Date.now() + 7 * DAY).toISOString()).run();
    await teacherAlert(env, `Package started by a parent: ${kid.display_name}`, [`${pk.name} (${o.currency}). Classes are added when the payment is received.`, `Quote SA-Q-${String(r.meta.last_row_id).padStart(4, "0")}`]).catch(() => {});
    return json({ ok: true, link: `${SITE}/pay?t=${tok}` });
  }
  // Links close after an hour, so an old one can't be paid again later by mistake.
  const stamp = Date.now().toString(36), callback = `${new URL(request.url).origin}/parent`, expiresMs = Date.now() + 3600000;
  if (p === "/api/parent/invoices/pay-all") {
    if (method !== "POST") return fail("Method not allowed.", 405);
    if (!gatewayReady(env)) return fail("Online payment is not set up yet. Please use one of the other ways to pay shown on the invoice.", 409);
    const currency = (await readJson(request)).currency === "USD" ? "USD" : "INR";
    const due = (await db.prepare(`SELECT i.id, i.month, i.total, u.display_name AS student_name FROM invoices i JOIN users u ON u.id = i.user_id
      WHERE i.status = 'sent' AND i.total > 0 AND i.currency = ? AND i.user_id IN (SELECT user_id FROM parent_students WHERE parent_id = ?) ORDER BY i.month, i.id`).bind(currency, parent.id).all<Row>()).results;
    if (!due.length) return fail("There is nothing to pay.", 409);
    const reference = `I-${due.map((d) => d.id).join(".")}-${stamp}`;
    if (reference.length > 40) return fail("There are too many unpaid invoices for one payment. Please pay them one by one.", 409); // Razorpay's limit
    const link = await razorpayLink(env, { amount: round2(due.reduce((s, d) => s + Number(d.total), 0)), currency, description: "Satya Academy invoices: " + due.map((d) => `${d.month} for ${d.student_name}`).join(", "),
      reference, name: parent.display_name, email: "", phone: "", callback, expiresMs });
    return json({ url: link.url });
  }
  const m = p.match(/^\/api\/parent\/invoices\/(\d+)\/pay$/)!;
  if (method !== "POST") return fail("Method not allowed.", 405);
  const inv = await db.prepare("SELECT i.*, u.display_name AS student_name FROM invoices i JOIN users u ON u.id = i.user_id WHERE i.id = ? AND i.status = 'sent'").bind(Number(m[1])).first<Row>();
  if (!inv || !ids.includes(Number(inv.user_id))) return fail("Invoice not found, or already paid.", 404);
  if (!gatewayReady(env)) return fail("Online payment is not set up yet. Please use one of the other ways to pay shown on the invoice.", 409);
  const fee = 0; // no transaction charge on invoices (only deducted from refunds)
  const link = await razorpayLink(env, { amount: round2(Number(inv.total) + fee), currency: String(inv.currency), description: `Satya Academy invoice ${inv.month} for ${inv.student_name}${fee ? ` (incl. ${fee} transaction charge)` : ""}`,
    reference: `I-${inv.id}-${stamp}`, name: parent.display_name, email: "", phone: "", callback, expiresMs });
  return json({ url: link.url });
}

async function adminRoutes(request: Request, env: PayEnv, p: string, method: string): Promise<Response> {
  const db = env.DB;
  let m: RegExpMatchArray | null;
  if (method === "GET" && p === "/api/admin/payments") {
    const [pk, qs, ps, studs] = await Promise.all([
      db.prepare("SELECT * FROM packages ORDER BY active DESC, sort, classes").all<Row>(),
      db.prepare(Q_SQL + " ORDER BY q.id DESC LIMIT 200").all<Row>(),
      db.prepare(P_SQL + " ORDER BY p.id DESC LIMIT 200").all<Row>(),
      db.prepare(`SELECT u.id, u.display_name, COALESCE(b.prepaid, 0) AS prepaid, COALESCE(b.currency, 'INR') AS currency, COALESCE(b.parent_name, '') AS parent_name, COALESCE(b.parent_email, '') AS parent_email, COALESCE(b.price_tier, '') AS price_tier, COALESCE(b.trial_ok, 0) AS trial_ok
        FROM users u LEFT JOIN billing_students b ON b.user_id = u.id WHERE u.role = 'student' AND u.web = 0 AND u.active = 1 ORDER BY u.display_name COLLATE NOCASE`).all<Row>(),
    ]);
    const students = [];
    for (const s of studs.results) {
      const b = Number(s.prepaid) === 1 ? await studentBalance(db, Number(s.id)) : null;
      students.push({ id: s.id, name: s.display_name, prepaid: Number(s.prepaid) === 1, currency: s.currency, parentName: s.parent_name, parentEmail: s.parent_email, priceTier: s.price_tier, trialOk: Number(s.trial_ok) === 1,
        ...(b ? { purchased: b.purchased, used: b.used, remaining: b.remaining, unpaid: b.unpaid, expired: b.expired, nextExpiry: b.nextExpiry ? new Date(b.nextExpiry).toISOString() : "" } : {}) });
    }
    return json({ packages: pk.results.map((r) => ({ id: r.id, name: r.name, subject: r.subject, classes: r.classes, priceInr: r.price_inr, priceUsd: r.price_usd, validityDays: r.validity_days, active: !!r.active })),
      quotes: qs.results.map(shapeQuote), payments: ps.results.map(shapePayment), students, gatewayReady: gatewayReady(env), webhookReady: !!env.RAZORPAY_WEBHOOK_SECRET, methods: METHODS, usdFeePct: await usdFeePct(db) });
  }
  if (method !== "POST" && !(m = p.match(/^\/api\/admin\/payments\/students\/(\d+)$/))) return fail("Method not allowed.", 405);
  if (method === "GET" && (m = p.match(/^\/api\/admin\/payments\/students\/(\d+)$/))) {
    const id = Number(m[1]), b = await studentBalance(db, id);
    const ps = await db.prepare(P_SQL + " WHERE p.user_id = ? ORDER BY p.id DESC").bind(id).all<Row>();
    return json({ balance: { ...b, nextExpiry: b.nextExpiry ? new Date(b.nextExpiry).toISOString() : "" }, payments: ps.results.map(shapePayment) });
  }
  const b = await readJson(request);
  if (p === "/api/admin/payments/packages") {
    const name = text(b.name, 120), classes = Number(b.classes), inr = Number(b.priceInr || 0), usd = Number(b.priceUsd || 0), vd = Math.max(0, Math.min(3650, Math.round(Number(b.validityDays || 0))));
    if (!name || !(classes > 0 && classes <= 500) || inr < 0 || usd < 0) return fail("Give the package a name, a number of classes and its prices.");
    const id = int(b.id);
    if (id) await db.prepare("UPDATE packages SET name = ?, subject = ?, classes = ?, price_inr = ?, price_usd = ?, validity_days = ?, active = ? WHERE id = ?")
      .bind(name, text(b.subject, 120), classes, round2(inr), round2(usd), vd, b.active === false ? 0 : 1, id).run();
    else await db.prepare("INSERT INTO packages (name, subject, classes, price_inr, price_usd, validity_days) VALUES (?, ?, ?, ?, ?, ?)").bind(name, text(b.subject, 120), classes, round2(inr), round2(usd), vd).run();
    return json({ ok: true });
  }
  if (p === "/api/admin/payments/quotes") {
    const raw = cleanLines(b.lines), currency = b.currency === "USD" ? "USD" : "INR", userId = int(b.userId);
    if (!raw) return fail("Add at least one line with a description and a price.");
    if (!userId && !text(b.leadName, 120)) return fail("Choose a student, or type the name of the person the quote is for.");
    const discount = Math.max(0, round2(b.discount)), lines = withFee(raw, currency, discount, 0), total = quoteTotal(lines, discount);
    const days = Math.max(1, Math.min(90, Math.round(Number(b.expiresDays || 7)))), expires = new Date(Date.now() + days * DAY).toISOString();
    const id = int(b.id);
    if (id) {
      const r = await db.prepare(`UPDATE quotes SET user_id = ?, lead_name = ?, lead_email = ?, lead_phone = ?, currency = ?, lines = ?, discount = ?, total = ?, note = ?, expires_at = ?,
        gateway_link_id = '', gateway_link_url = '' WHERE id = ? AND status IN ('draft','sent')`).bind(userId, text(b.leadName, 120), text(b.leadEmail, 200), text(b.leadPhone, 40), currency, JSON.stringify(lines), discount, total, text(b.note, 1000), expires, id).run();
      if (!r.meta.changes) return fail("A paid or cancelled quote can't be changed.", 409);
      return json({ ok: true, id });
    }
    const r = await db.prepare(`INSERT INTO quotes (token, user_id, lead_name, lead_email, lead_phone, trial_id, currency, lines, discount, total, note, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(token(), userId, text(b.leadName, 120), text(b.leadEmail, 200), text(b.leadPhone, 40), int(b.trialId), currency, JSON.stringify(lines), discount, total, text(b.note, 1000), expires).run();
    return json({ ok: true, id: r.meta.last_row_id });
  }
  if ((m = p.match(/^\/api\/admin\/payments\/quotes\/(\d+)\/(send|cancel|link)$/))) {
    const q = await db.prepare(Q_SQL + " WHERE q.id = ?").bind(Number(m[1])).first<Row>();
    if (!q) return fail("Quote not found.", 404);
    if (m[2] === "send") {
      if (q.status === "paid" || q.status === "cancelled") return fail("This quote is already " + q.status + ".", 409);
      await db.prepare("UPDATE quotes SET status = 'sent', sent_at = datetime('now') WHERE id = ?").bind(q.id).run();
      const s = shapeQuote({ ...q, status: "sent" });
      const to = String(q.lead_email || (q.user_id ? (await db.prepare("SELECT parent_email FROM billing_students WHERE user_id = ?").bind(q.user_id).first<Row>())?.parent_email || "" : ""));
      if (to) await parentEmail(env, to, `Your Satya Academy quote ${s.number}`, `Dear ${q.lead_name || "parent"},\n\nHere is your quote from Satya Academy:\n${s.link}\n\nYou can pay online from that page.\n\nWarm regards,\nSatyanarayana Yedla\nSatya Academy`).catch(() => {});
      return json({ ok: true, link: s.link });
    }
    if (m[2] === "cancel") {
      if (q.status === "paid") return fail("A paid quote can't be cancelled. Record a refund instead.", 409);
      await db.prepare("UPDATE quotes SET status = 'cancelled' WHERE id = ?").bind(q.id).run();
      return json({ ok: true });
    }
    const userId = int(b.userId);
    if (!userId) return fail("Choose a student.");
    await db.prepare("UPDATE quotes SET user_id = ? WHERE id = ?").bind(userId, q.id).run();
    await db.prepare("UPDATE payments SET user_id = ? WHERE quote_id = ? AND user_id IS NULL").bind(userId, q.id).run();
    const pay = await db.prepare("SELECT id FROM payments WHERE quote_id = ? ORDER BY id LIMIT 1").bind(q.id).first<{ id: number }>();
    await creditQuote(db, { ...q, user_id: userId }, pay?.id ?? null);
    return json({ ok: true });
  }
  if (p === "/api/admin/payments/record") {
    const amount = Number(b.amount), mth = METHODS.includes(String(b.method)) ? String(b.method) : "other";
    if (!(amount > 0)) return fail("Enter the amount received.");
    const quoteId = int(b.quoteId), invoiceId = int(b.invoiceId), userId = int(b.userId);
    if (!quoteId && !invoiceId && !userId) return fail("Choose what this payment is for.");
    if (quoteId) { const q = await db.prepare("SELECT status FROM quotes WHERE id = ?").bind(quoteId).first<Row>(); if (!q || q.status === "paid" || q.status === "cancelled") return fail("That quote is already paid or cancelled.", 409); }
    const pay = await recordPayment(env, { quoteId, invoiceId, userId, amount, currency: b.currency === "USD" ? "USD" : "INR", method: mth, reference: text(b.reference, 200), note: text(b.note, 300) });
    return json({ ok: true, payment: shapePayment(pay) });
  }
  if ((m = p.match(/^\/api\/admin\/payments\/(\d+)\/refund$/))) {
    const pay = await db.prepare("SELECT * FROM payments WHERE id = ?").bind(Number(m[1])).first<Row>();
    if (!pay) return fail("Payment not found.", 404);
    const amount = round2(b.amount), classes = Math.max(0, Number(b.classes || 0));
    if (!(amount > 0) || amount > Number(pay.amount) - Number(pay.refunded_amount)) return fail("The refund must be more than 0 and not more than what is left of this payment.");
    const stmts = [db.prepare("UPDATE payments SET refunded_amount = refunded_amount + ?, note = TRIM(note || ' ' || ?) WHERE id = ?").bind(amount, `Refunded ${amount}${b.note ? " (" + text(b.note, 200) + ")" : ""}.`, pay.id)];
    if (classes > 0 && pay.user_id) stmts.push(db.prepare("INSERT INTO class_credits (user_id, payment_id, label, classes, note) VALUES (?, ?, 'Refund', ?, ?)").bind(pay.user_id, pay.id, -classes, text(b.note, 200)));
    await db.batch(stmts);
    return json({ ok: true });
  }
  if ((m = p.match(/^\/api\/admin\/payments\/students\/(\d+)\/tier$/))) {
    await db.prepare("INSERT OR IGNORE INTO billing_students (user_id) VALUES (?)").bind(Number(m[1])).run();
    await db.prepare("UPDATE billing_students SET price_tier = ?, trial_ok = ?, updated_at = datetime('now') WHERE user_id = ?").bind(text(b.tier, 120), b.trialOk === true ? 1 : 0, Number(m[1])).run();
    return json({ ok: true });
  }
  if (p === "/api/admin/payments/fee") {
    const v = Number(b.usdFeePct); if (!Number.isFinite(v) || v < 0 || v > 10) return fail("Give a percentage from 0 to 10.");
    const cur = await settingsOf(db);
    await db.prepare("INSERT INTO app_settings (key, value) VALUES ('billing_settings', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')").bind(JSON.stringify({ ...cur, usdFeePct: round2(v) })).run();
    return json({ ok: true });
  }
  if ((m = p.match(/^\/api\/admin\/payments\/students\/(\d+)\/mode$/))) {
    await setPrepaid(db, Number(m[1]), b.prepaid === true, new Date().toISOString());
    return json({ ok: true });
  }
  if (p === "/api/admin/payments/credits") {
    const userId = int(b.userId), classes = Number(b.classes);
    if (!userId || !Number.isFinite(classes) || classes === 0 || Math.abs(classes) > 500) return fail("Choose a student and a number of classes (use a minus sign to remove classes).");
    await db.prepare("INSERT INTO class_credits (user_id, label, classes, note) VALUES (?, ?, ?, ?)").bind(userId, text(b.label, 120) || (classes > 0 ? "Classes added" : "Classes removed"), classes, text(b.note, 200)).run();
    await setPrepaid(db, userId, true, new Date().toISOString());
    return json({ ok: true });
  }
  return fail("Not found.", 404);
}

// Daily: tell the admin when a prepaid student has 2 or fewer classes left (once per purchase level).
export async function lowBalanceAlerts(env: PayEnv) {
  const db = env.DB;
  const { results } = await db.prepare("SELECT b.user_id, u.display_name FROM billing_students b JOIN users u ON u.id = b.user_id WHERE b.prepaid = 1 AND u.active = 1").all<Row>().catch(() => ({ results: [] as Row[] }));
  const lines: string[] = [];
  for (const r of results) {
    const b = await studentBalance(db, Number(r.user_id));
    if (b.purchased <= 0 || b.remaining > 2) continue;
    const key = `lowbal_${r.user_id}`, mark = String(b.purchased);
    if ((await getSetting(db, key)) === mark) continue;
    await db.prepare("INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')").bind(key, mark).run();
    lines.push(`${r.display_name}: ${b.remaining} class${b.remaining === 1 ? "" : "es"} left${b.unpaid ? `, ${b.unpaid} taken without credit` : ""}`);
    const pe = await db.prepare("SELECT parent_name, parent_email FROM billing_students WHERE user_id = ?").bind(r.user_id).first<Row>().catch(() => null);
    if (pe?.parent_email) await parentEmail(env, String(pe.parent_email), `${r.display_name}: ${b.remaining} class${b.remaining === 1 ? "" : "es"} left`,
      `Dear ${pe.parent_name || "parent"},\n\n${r.display_name} has ${b.remaining} class${b.remaining === 1 ? "" : "es"} left in the current package. Classes continue as usual; to renew, open the parent portal and choose Buy / renew:\n${SITE}/parent\n\nWarm regards,\nSatyanarayana Yedla\nSatya Academy`).catch(() => {});
  }
  if (lines.length) await teacherAlert(env, `Low class balance: ${lines.length} student${lines.length > 1 ? "s" : ""}`, [...lines, "", `Send a renewal quote from the teacher dashboard → Payments: ${SITE}/teacher`]);
}
