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
//   Student: GET  /api/student/balance
//   Enrollment links (0059_enrollment.sql): POST /api/admin/payments/enrollments {packageIds, currency, course, leadName?, leadEmail?, leadPhone?, expiresDays, note}
//            GET/POST /api/enroll/<token>   the parent's form (student + parent details, package, logins, terms) -> then /pay?t=<token>
//            On payment the student + parent logins are made, linked, and the package's classes added.
// Razorpay keys are Cloudflare secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET.
// No GST registration yet: documents are receipts, not tax invoices.
import type { Env } from "./worker";
import { isDemoTitle } from "./trials"; // demos are free for parents
import { currentUser, fail, hashPassword, int as toInt, json, readJson, text } from "./platform";
import { checkEnrollment, nextFreeName } from "./enroll-logic";
import { classStatus, getSetting } from "./classes";
import { currentParent } from "./billing";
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
// Extra % added to USD payments for international transaction costs (billing_settings.usdFeePct, default 2).
const usdFeePct = async (db: D1Database) => { const v = Number((await settingsOf(db)).usdFeePct); return Number.isFinite(v) && v >= 0 && v <= 10 ? v : 2; };
// Packages a parent may buy for one child: active, in the child's price tier (if set), trial pack only once unless the admin allows it again.
async function offersFor(db: D1Database, userId: number) {
  const b = await db.prepare("SELECT currency, price_tier, trial_ok FROM billing_students WHERE user_id = ?").bind(userId).first<Row>().catch(() => null);
  const currency = b?.currency === "USD" ? "USD" : "INR", tier = String(b?.price_tier || "");
  const pk = (await db.prepare("SELECT * FROM packages WHERE active = 1 ORDER BY sort, classes").all<Row>()).results.filter((p) => !tier || p.subject === tier);
  const hadTrial = Number(b?.trial_ok) === 1 ? false : !!(await db.prepare("SELECT 1 FROM class_credits c JOIN packages p ON p.id = c.package_id WHERE c.user_id = ? AND c.classes > 0 AND lower(p.name) LIKE '%trial%' LIMIT 1").bind(userId).first());
  const packages = pk.filter((p) => !(hadTrial && isTrialPackage(p as { name: string }))).map((p) => ({ id: Number(p.id), name: String(p.name), tier: String(p.subject), classes: Number(p.classes),
    price: Number(currency === "USD" ? p.price_usd : p.price_inr), validityDays: Number(p.validity_days) })).filter((p) => p.price > 0);
  return { currency, tier, packages };
}

// ---------- shapes ----------
// base = the site the link is for (the test site gives its own address, so its links open on the test site).
function shapeQuote(r: Row, base: string = SITE) {
  const expired = r.status === "sent" && !!r.expires_at && Date.parse(String(r.expires_at)) < Date.now();
  return { id: r.id, number: `SA-Q-${String(r.id).padStart(4, "0")}`, token: r.token, userId: r.user_id ?? null, studentName: r.student_name || "",
    leadName: r.lead_name, leadEmail: r.lead_email, leadPhone: r.lead_phone, trialId: r.trial_id ?? null, currency: r.currency,
    lines: JSON.parse(String(r.lines || "[]")), discount: r.discount, total: r.total, note: r.note, status: expired ? "expired" : r.status,
    expiresAt: r.expires_at, createdAt: r.created_at, sentAt: r.sent_at, paidAt: r.paid_at, credited: !!r.credited,
    enroll: Number(r.enroll) === 1, enrollAt: r.enroll_at ?? null, enrollData: enrollPublic(r.enroll_data),
    link: Number(r.enroll) === 1 ? `${base}/enroll?t=${r.token}` : `${base}/pay?t=${r.token}` };
}
function shapePayment(r: Row) {
  return { id: r.id, receiptNo: receiptNumber(Number(r.id), String(r.paid_at)), token: r.token, quoteId: r.quote_id ?? null, invoiceId: r.invoice_id ?? null,
    userId: r.user_id ?? null, studentName: r.student_name || "", payerName: r.payer_name, payerEmail: r.payer_email, description: r.description,
    currency: r.currency, amount: r.amount, method: r.method, reference: r.reference, refunded: r.refunded_amount, note: r.note, paidAt: r.paid_at,
    receiptLink: `${SITE}/receipt?t=${r.token}` };
}
// The parent's answers without the password hashes (admin view).
function enrollPublic(raw: unknown) { if (!raw) return null; try { const d = JSON.parse(String(raw)); delete d.secrets; return d; } catch { return null; } }
const Q_SQL = "SELECT q.*, u.display_name AS student_name FROM quotes q LEFT JOIN users u ON u.id = q.user_id";
const P_SQL = "SELECT p.*, u.display_name AS student_name FROM payments p LEFT JOIN users u ON u.id = p.user_id";

// ---------- balances ----------
async function usedClasses(db: D1Database, userId: number, sinceIso: string): Promise<Used[]> {
  if (!sinceIso) return [];
  const nowIso = new Date().toISOString();
  const { results } = await db.prepare(`SELECT s.title, s.start_at, s.end_at, s.gcal_status, a.mark FROM calendar_students st
    JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND cs.ignored = 0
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
async function recordPayment(env: PayEnv, p: { quoteId?: number | null; invoiceId?: number | null; userId?: number | null; amount: number; currency: string; method: string; reference: string; gatewayPaymentId?: string; note?: string }) {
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
    if (Number(q.enroll) === 1 && !q.user_id && q.enroll_at) {
      const uid = await enrollAccounts(env, q).catch((e) => { console.error("Enrollment accounts failed", e); return null; });
      if (uid) { q = { ...q, user_id: uid }; await db.prepare("UPDATE payments SET user_id = ? WHERE id = ?").bind(uid, paymentId).run(); }
    }
    await creditQuote(db, { ...q, status: "paid", paid_at: nowIso }, paymentId);
  }
  if (p.invoiceId) await db.prepare("UPDATE invoices SET status = 'paid', paid_at = datetime('now') WHERE id = ?").bind(p.invoiceId).run();
  const pay = (await db.prepare(P_SQL + " WHERE p.id = ?").bind(paymentId).first<Row>())!;
  const s = shapePayment(pay), amt = `${s.currency === "USD" ? "US$" : "₹"}${round2(s.amount)}`;
  await teacherAlert(env, `Payment received: ${amt} (${s.receiptNo})`, [`${s.payerName || s.studentName || "Someone"} paid ${amt} by ${s.method}.`, String(s.description), `Receipt: ${s.receiptLink}`]).catch(() => {});
  if (s.payerEmail) await parentEmail(env, String(s.payerEmail), `Payment received – receipt ${s.receiptNo}`,
    `Dear ${s.payerName || "parent"},\n\nThank you. We have received ${amt} for ${s.description}.\n\nYour receipt: ${s.receiptLink}\n\nWarm regards,\nSatyanarayana Yedla\nSatya Academy`).catch(() => {});
  return pay;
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
  const isPublic = p.startsWith("/api/pay/") || p.startsWith("/api/enroll/") || p.startsWith("/api/receipt/") || p === "/api/payments/razorpay-webhook";
  const isParent = p === "/api/parent/payments" || p === "/api/parent/packages/buy" || /^\/api\/parent\/invoices\/\d+\/pay$/.test(p);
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
// reference "Q-<id>" = quote, "I-<id>" = monthly invoice.
async function settleLink(env: PayEnv, reference: string, paymentId: string, amount: number, currency: string, via: string) {
  const m = reference.match(/^([QI])-(\d+)$/);
  if (!m || !paymentId) return null;
  return recordPayment(env, { quoteId: m[1] === "Q" ? Number(m[2]) : null, invoiceId: m[1] === "I" ? Number(m[2]) : null, amount, currency, method: "razorpay", reference: via ? `Razorpay ${via} ${paymentId}` : `Razorpay ${paymentId}`, gatewayPaymentId: paymentId });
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
  if ((m = p.match(/^\/api\/enroll\/([a-f0-9]{40})$/))) return await enrollRoutes(request, env, m[1], method);
  if (!(m = p.match(/^\/api\/pay\/([a-f0-9]{40})(?:\/(start|return))?$/))) return fail("Not found.", 404);
  const q = await db.prepare(Q_SQL + " WHERE q.token = ?").bind(m[1]).first<Row>();
  if (!q || q.status === "draft") return fail("This link is not valid.", 404);
  const quote = shapeQuote(q);
  if (method === "GET" && !m[2]) {
    const paid = quote.status === "paid" ? await db.prepare("SELECT token FROM payments WHERE quote_id = ? ORDER BY id DESC LIMIT 1").bind(q.id).first<Row>() : null;
    const s = await settingsOf(db);
    if (quote.enroll && !quote.enrollAt) return json({ enrollFirst: true });
    return json({ quote: { ...quote, token: undefined, trialId: undefined, userId: undefined, enrollData: undefined }, canPayOnline: gatewayReady(env), receiptToken: paid?.token || "",
      payOther: { upi: s.upi || "", bank: s.bank || "", paypal: s.paypal || "" }, academy: { name: s.academy || "Satya Academy" } });
  }
  if (method === "POST" && m[2] === "start") {
    if (quote.status === "paid") return fail("This quote is already paid.", 409);
    if (quote.enroll && !quote.enrollAt) return fail("Please fill in the enrollment form first.", 409);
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
    const lines = withFee([{ label: pk.name + (pk.tier ? " – " + pk.tier : ""), qty: 1, rate: round2(pk.price), amount: round2(pk.price), classes: pk.classes, packageId: pk.id, validityDays: pk.validityDays || undefined }], o.currency, 0, await usdFeePct(db));
    const tok = token(), kid = kids.find((k) => Number(k.id) === userId)!;
    const r = await db.prepare(`INSERT INTO quotes (token, user_id, lead_name, currency, lines, discount, total, note, status, sent_at, expires_at) VALUES (?, ?, ?, ?, ?, 0, ?, ?, 'sent', datetime('now'), ?)`)
      .bind(tok, userId, String(parent.display_name || ""), o.currency, JSON.stringify(lines), quoteTotal(lines, 0), `Bought by parent for ${kid.display_name}`, new Date(Date.now() + 7 * DAY).toISOString()).run();
    await teacherAlert(env, `Package started by a parent: ${kid.display_name}`, [`${pk.name} (${o.currency}). Classes are added when the payment is received.`, `Quote SA-Q-${String(r.meta.last_row_id).padStart(4, "0")}`]).catch(() => {});
    return json({ ok: true, link: `${SITE}/pay?t=${tok}` });
  }
  const m = p.match(/^\/api\/parent\/invoices\/(\d+)\/pay$/)!;
  if (method !== "POST") return fail("Method not allowed.", 405);
  const inv = await db.prepare("SELECT i.*, u.display_name AS student_name FROM invoices i JOIN users u ON u.id = i.user_id WHERE i.id = ? AND i.status = 'sent'").bind(Number(m[1])).first<Row>();
  if (!inv || !ids.includes(Number(inv.user_id))) return fail("Invoice not found, or already paid.", 404);
  if (!gatewayReady(env)) return fail("Online payment is not set up yet. Please use one of the other ways to pay shown on the invoice.", 409);
  const fee = inv.currency === "USD" ? round2(Number(inv.total) * (await usdFeePct(db)) / 100) : 0;
  const link = await razorpayLink(env, { amount: round2(Number(inv.total) + fee), currency: String(inv.currency), description: `Satya Academy invoice ${inv.month} for ${inv.student_name}${fee ? ` (incl. ${fee} transaction charge)` : ""}`,
    reference: `I-${inv.id}`, name: parent.display_name, email: "", phone: "", callback: `${SITE}/parent` });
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
        FROM users u LEFT JOIN billing_students b ON b.user_id = u.id WHERE u.role = 'student' AND u.active = 1 ORDER BY u.display_name COLLATE NOCASE`).all<Row>(),
    ]);
    const students = [];
    for (const s of studs.results) {
      const b = Number(s.prepaid) === 1 ? await studentBalance(db, Number(s.id)) : null;
      students.push({ id: s.id, name: s.display_name, prepaid: Number(s.prepaid) === 1, currency: s.currency, parentName: s.parent_name, parentEmail: s.parent_email, priceTier: s.price_tier, trialOk: Number(s.trial_ok) === 1,
        ...(b ? { purchased: b.purchased, used: b.used, remaining: b.remaining, unpaid: b.unpaid, expired: b.expired, nextExpiry: b.nextExpiry ? new Date(b.nextExpiry).toISOString() : "" } : {}) });
    }
    return json({ packages: pk.results.map((r) => ({ id: r.id, name: r.name, subject: r.subject, classes: r.classes, priceInr: r.price_inr, priceUsd: r.price_usd, validityDays: r.validity_days, active: !!r.active })),
      quotes: qs.results.map((r) => shapeQuote(r, new URL(request.url).origin)), payments: ps.results.map(shapePayment), students, gatewayReady: gatewayReady(env), webhookReady: !!env.RAZORPAY_WEBHOOK_SECRET, methods: METHODS, usdFeePct: await usdFeePct(db) });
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
    const discount = Math.max(0, round2(b.discount)), lines = withFee(raw, currency, discount, await usdFeePct(db)), total = quoteTotal(lines, discount);
    const days = Math.max(1, Math.min(90, Math.round(Number(b.expiresDays || 7)))), expires = new Date(Date.now() + days * DAY).toISOString();
    const id = int(b.id);
    if (id) {
      const r = await db.prepare(`UPDATE quotes SET user_id = ?, lead_name = ?, lead_email = ?, lead_phone = ?, currency = ?, lines = ?, discount = ?, total = ?, note = ?, expires_at = ?,
        gateway_link_id = '', gateway_link_url = '' WHERE id = ? AND status IN ('draft','sent') AND enroll = 0`).bind(userId, text(b.leadName, 120), text(b.leadEmail, 200), text(b.leadPhone, 40), currency, JSON.stringify(lines), discount, total, text(b.note, 1000), expires, id).run();
      if (!r.meta.changes) return fail("A paid or cancelled quote can't be changed.", 409);
      return json({ ok: true, id });
    }
    const r = await db.prepare(`INSERT INTO quotes (token, user_id, lead_name, lead_email, lead_phone, trial_id, currency, lines, discount, total, note, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(token(), userId, text(b.leadName, 120), text(b.leadEmail, 200), text(b.leadPhone, 40), int(b.trialId), currency, JSON.stringify(lines), discount, total, text(b.note, 1000), expires).run();
    return json({ ok: true, id: r.meta.last_row_id });
  }
  if (p === "/api/admin/payments/enrollments") {
    const ids = Array.isArray(b.packageIds) ? [...new Set(b.packageIds.map(Number).filter((n) => n > 0))].slice(0, 20) : [];
    const currency = b.currency === "USD" ? "USD" : "INR", course = text(b.course, 80);
    if (!course) return fail("Type the course, e.g. SAT Math.");
    if (!ids.length) return fail("Choose at least one package to offer.");
    const ph = ids.map(() => "?").join(",");
    const ok = (await db.prepare(`SELECT id, price_inr, price_usd FROM packages WHERE active = 1 AND id IN (${ph})`).bind(...ids).all<Row>()).results
      .filter((r) => Number(currency === "USD" ? r.price_usd : r.price_inr) > 0).map((r) => Number(r.id));
    if (!ok.length) return fail(`None of those packages has a ${currency} price.`);
    const days = Math.max(1, Math.min(90, Math.round(Number(b.expiresDays || 14)))), expires = new Date(Date.now() + days * DAY).toISOString();
    const tk = token();
    const r = await db.prepare(`INSERT INTO quotes (token, lead_name, lead_email, lead_phone, trial_id, currency, lines, total, note, status, sent_at, expires_at, enroll, enroll_packages, enroll_data)
      VALUES (?, ?, ?, ?, ?, ?, '[]', 0, ?, 'sent', datetime('now'), ?, 1, ?, ?)`).bind(tk, text(b.leadName, 120), text(b.leadEmail, 200), text(b.leadPhone, 40), int(b.trialId),
      currency, text(b.note, 1000), expires, JSON.stringify(ok), JSON.stringify({ course })).run();
    return json({ ok: true, id: r.meta.last_row_id, link: `${new URL(request.url).origin}/enroll?t=${tk}` });
  }
  if ((m = p.match(/^\/api\/admin\/payments\/quotes\/(\d+)\/(send|cancel|link)$/))) {
    const q = await db.prepare(Q_SQL + " WHERE q.id = ?").bind(Number(m[1])).first<Row>();
    if (!q) return fail("Quote not found.", 404);
    if (m[2] === "send") {
      if (q.status === "paid" || q.status === "cancelled") return fail("This quote is already " + q.status + ".", 409);
      await db.prepare("UPDATE quotes SET status = 'sent', sent_at = datetime('now') WHERE id = ?").bind(q.id).run();
      const s = shapeQuote({ ...q, status: "sent" }, new URL(request.url).origin);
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
    if (quoteId) { const q = await db.prepare("SELECT status, enroll, enroll_at FROM quotes WHERE id = ?").bind(quoteId).first<Row>(); if (!q || q.status === "paid" || q.status === "cancelled") return fail("That quote is already paid or cancelled.", 409);
      if (Number(q.enroll) === 1 && !q.enroll_at) return fail("The parent has not filled in the enrollment form yet.", 409); }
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

// ---------- enrollment ----------
// The parent's form for an enrollment link. They may correct and resend it until it is paid.
async function enrollRoutes(request: Request, env: PayEnv, tk: string, method: string): Promise<Response> {
  const db = env.DB;
  const q = await db.prepare(Q_SQL + " WHERE q.token = ? AND q.enroll = 1").bind(tk).first<Row>();
  if (!q) return fail("This enrollment link is not valid.", 404);
  const quote = shapeQuote(q), offered = JSON.parse(String(q.enroll_packages || "[]")) as number[];
  const data = (enrollPublic(q.enroll_data) || {}) as Row, course = String(data.course || "");
  if (method === "GET") {
    const ph = offered.map(() => "?").join(",") || "NULL", cur = String(q.currency);
    const pk = (await db.prepare(`SELECT * FROM packages WHERE id IN (${ph}) ORDER BY sort, classes`).bind(...offered).all<Row>()).results;
    return json({ status: quote.status, course, currency: cur, submitted: !!q.enroll_at, expiresAt: q.expires_at, payLink: `/pay?t=${tk}`,
      lead: { name: q.lead_name, email: q.lead_email, phone: q.lead_phone }, feePct: cur === "USD" ? await usdFeePct(db) : 0,
      packages: pk.map((p) => ({ id: Number(p.id), name: String(p.name), tier: String(p.subject), classes: Number(p.classes), price: Number(cur === "USD" ? p.price_usd : p.price_inr), validityDays: Number(p.validity_days) })) });
  }
  if (method !== "POST") return fail("Method not allowed.", 405);
  if (quote.status === "paid") return fail("This enrollment is already paid. Thank you!", 409);
  if (quote.status !== "sent") return fail(quote.status === "expired" ? "This link has expired. Please ask Satya Academy for a new one." : "This link can't be used any more.", 409);
  const c = checkEnrollment(await readJson(request), offered, course);
  if (!c.ok) return fail(c.error);
  const a = c.answers;
  for (const u of [a.student.username, a.parent.username]) {
    const t = await db.prepare(`SELECT (SELECT 1 FROM users WHERE username = ?1) AS u, (SELECT 1 FROM parents WHERE username = ?1) AS p, (SELECT 1 FROM teachers WHERE username = ?1) AS t`).bind(u).first<Row>();
    if (t?.u || t?.p || t?.t) return fail(`The username "${u}" is already taken. Please choose another.`, 409);
  }
  const pk = await db.prepare("SELECT * FROM packages WHERE id = ?").bind(a.packageId).first<Row>();
  const price = Number(q.currency === "USD" ? pk?.price_usd : pk?.price_inr);
  if (!pk || !(price > 0)) return fail("That package is not available. Please choose another.");
  const lines = withFee([{ label: `${course}: ${pk.name}`, qty: 1, rate: round2(price), amount: round2(price), packageId: Number(pk.id), classes: Number(pk.classes), validityDays: Number(pk.validity_days) }],
    String(q.currency), 0, await usdFeePct(db));
  const [sh, ph] = await Promise.all([hashPassword(c.studentPassword), hashPassword(c.parentPassword)]);
  const stored = { ...a, tier: String(pk.subject || ""), secrets: { student: sh, parent: ph } };
  await db.prepare(`UPDATE quotes SET lines = ?, discount = 0, total = ?, lead_name = ?, lead_email = ?, lead_phone = ?, enroll_data = ?, enroll_at = datetime('now'),
    gateway_link_id = '', gateway_link_url = '' WHERE id = ? AND status = 'sent'`).bind(JSON.stringify(lines), quoteTotal(lines, 0), a.parent.name, a.parent.email, a.parent.phone, JSON.stringify(stored), q.id).run();
  if (!q.enroll_at) await teacherAlert(env, `Enrollment form: ${a.student.name} (${course})`, [`${a.parent.name} (${a.parent.relation}) filled in the enrollment form for ${a.student.name}, grade ${a.student.grade}.`,
    `Package: ${pk.name}. Waiting for payment.`, `Preferred times (${a.timeZone}): ${a.preferredTimes}`, "", `Admin → Payments: ${SITE}/teacher`]).catch(() => {});
  return json({ ok: true, payLink: `/pay?t=${tk}` });
}

// After payment: student login, parent login (linked), billing details. Returns the student's user id.
async function enrollAccounts(env: PayEnv, q: Row): Promise<number> {
  const db = env.DB, d = JSON.parse(String(q.enroll_data || "{}"));
  const s = d.student, pa = d.parent, sec = d.secrets;
  if (!s?.username || !pa?.username || !sec?.student || !sec?.parent) throw new Error("enrollment data incomplete");
  const takenIn = async (base: string) => new Set((await db.prepare(`SELECT username AS n FROM users WHERE username LIKE ?1 UNION SELECT username FROM parents WHERE username LIKE ?1 UNION SELECT username FROM teachers WHERE username LIKE ?1`)
    .bind(base.slice(0, 26) + "%").all<{ n: string }>()).results.map((r) => String(r.n).toLowerCase()));
  const sTaken = await takenIn(s.username);
  const studentName = nextFreeName(s.username, (u) => sTaken.has(u));
  const pTaken = await takenIn(pa.username); pTaken.add(studentName);
  const parentName = nextFreeName(pa.username, (u) => pTaken.has(u));
  const r = await db.prepare("INSERT INTO users (username, display_name, role, password_hash, password_salt, must_change_password, time_zone) VALUES (?, ?, 'student', ?, ?, 0, ?)")
    .bind(studentName, s.name, sec.student.hash, sec.student.salt, d.timeZone || "").run();
  const userId = Number(r.meta.last_row_id);
  const pr = await db.prepare("INSERT INTO parents (username, display_name, password_hash, password_salt) VALUES (?, ?, ?, ?)").bind(parentName, pa.name, sec.parent.hash, sec.parent.salt).run();
  await db.batch([
    db.prepare("INSERT OR IGNORE INTO parent_students (parent_id, user_id) VALUES (?, ?)").bind(Number(pr.meta.last_row_id), userId),
    db.prepare("INSERT OR IGNORE INTO billing_students (user_id) VALUES (?)").bind(userId),
    db.prepare("UPDATE billing_students SET currency = ?, parent_name = ?, parent_email = ?, price_tier = ?, updated_at = datetime('now') WHERE user_id = ?").bind(q.currency === "USD" ? "USD" : "INR", pa.name, pa.email, d.tier || "", userId),
    db.prepare("UPDATE quotes SET user_id = ?, enroll_data = ? WHERE id = ?").bind(userId, JSON.stringify({ ...d, secrets: undefined, student: { ...s, username: studentName }, parent: { ...pa, username: parentName } }), q.id),
    ...(q.trial_id ? [db.prepare("UPDATE trial_requests SET status = 'enrolled', converted_at = COALESCE(converted_at, datetime('now')), user_id = ? WHERE id = ?").bind(userId, q.trial_id)] : []),
  ]);
  const renamed = studentName !== s.username || parentName !== pa.username;
  await teacherAlert(env, `New student enrolled: ${s.name} (${d.course})`, [`${pa.name} paid and ${s.name} is now a student. Logins created: student "${studentName}", parent "${parentName}".`,
    renamed ? "Note: a chosen username was taken just before payment, so a number was added. Please tell the parent." : "",
    `Grade ${s.grade}${s.school ? ", " + s.school : ""}${s.curriculum ? ", " + s.curriculum : ""}. Goal: ${s.goal || "-"}`, `Preferred times (${d.timeZone}): ${d.preferredTimes}`,
    "", "Next: assign a teacher and a Learning Plan, and create the class calendar."]).catch(() => {});
  if (pa.email) await parentEmail(env, pa.email, `Welcome to Satya Academy, ${s.name}!`,
    `Dear ${pa.name},\n\nThank you for enrolling ${s.name} in ${d.course}. Your payment is received and the classes are added.\n\nLog in at ${SITE}/login\n  Student username: ${studentName}\n  Parent username: ${parentName}\n(with the passwords you chose on the form)\n\nWe will confirm the class times with you shortly on WhatsApp.\n\nWarm regards,\nSatyanarayana Yedla\nSatya Academy`).catch(() => {});
  return userId;
}
