// Admin → KPIs: ten numbers for one India-time month, next to the month before.
//   GET  /api/admin/kpis?month=YYYY-MM                     (this month or one of the 11 before it)
//   POST /api/admin/kpis/costs {month, marketing, usdInr}  marketing spend in rupees and the dollar rate for a month
//   POST /api/visit {monthNew}                             public: one browser, once a day (public/visit.js)
// How each one is worked out is in its "detail" text. A value of null means there is nothing to work it out from yet.
import type { Env } from "./worker";
import { currentUser, fail, json, readJson } from "./platform";
import { isDemoTitle } from "./trials";
import { COUNTED } from "./calendar-off";
import { getSetting, setSetting } from "./classes";
import { IST, monthRange, payDecisions, payLines, payTeachers, r2, sum } from "./pay";
import { revenue } from "./revenue";
import { hasHours, teacherHours } from "./availability";
import { localParts } from "./reschedule-slots";

type Row = Record<string, unknown>;
type Costs = { marketing: number | null; usdInr: number | null };
export interface Kpi { id: string; label: string; means: string; unit: "count" | "percent" | "inr"; value: number | null; prev: number | null; detail: string; tab: string }
export const DEFAULT_USD_INR = 92.5;
const SLOT = 30 * 60000, REAL = "u.username NOT LIKE 'test\\_%' ESCAPE '\\'";
const monthOf = (ms: number) => new Date(ms + IST).toISOString().slice(0, 7);
const before = (month: string) => { const [y, m] = month.split("-").map(Number); return new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7); };
const pct = (a: number, b: number) => b > 0 ? Math.round(a / b * 1000) / 10 : null;

export async function handleKpis(request: Request, env: Env, nowMs = Date.now()): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, db = env.DB;
  if (p !== "/api/visit" && p !== "/api/admin/kpis" && p !== "/api/admin/kpis/costs") return null;
  try {
    if (request.method === "POST" && request.headers.get("Origin") !== url.origin) return fail("Origin not allowed.", 403);
    if (p === "/api/visit") {
      if (request.method !== "POST") return fail("Not found.", 404);
      // Students, parents and teachers who are logged in are not marketing reach.
      if (/(?:^|;\s*)sa_\w+=/.test(request.headers.get("Cookie") || "")) return json({ ok: true });
      const b = await readJson(request);
      await db.prepare(`INSERT INTO site_visits (day, visitors, month_new) VALUES (?1, 1, ?2)
        ON CONFLICT (day) DO UPDATE SET visitors = visitors + 1, month_new = month_new + ?2`).bind(new Date(nowMs + IST).toISOString().slice(0, 10), b.monthNew === true ? 1 : 0).run();
      return json({ ok: true });
    }
    const user = await currentUser(request, env);
    if (!user || user.role !== "admin") return fail("Admin only.", 403);
    const thisMonth = monthOf(nowMs), months = [thisMonth];
    while (months.length < 12) months.push(before(months[months.length - 1]));
    if (p.endsWith("/costs")) {
      if (request.method !== "POST") return fail("Not found.", 404);
      const b = await readJson(request), month = String(b.month || "");
      if (!months.includes(month)) return fail("Choose a month.", 400);
      const num = (v: unknown, max: number) => v === "" || v == null ? null : Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) <= max ? r2(Number(v)) : NaN;
      const marketing = num(b.marketing, 1e8), usdInr = num(b.usdInr, 1000);
      if (Number.isNaN(marketing) || Number.isNaN(usdInr) || usdInr === 0) return fail("Please enter a valid amount.", 400);
      await setSetting(db, "kpi_costs:" + month, JSON.stringify({ marketing, usdInr }));
      return json({ ok: true });
    }
    if (request.method !== "GET") return fail("Not found.", 404);
    const asked = url.searchParams.get("month") || "", month = months.includes(asked) ? asked : thisMonth;
    return json(await kpis(db, month, months, nowMs));
  } catch (error) {
    console.error("KPI error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

async function costsFor(db: D1Database, month: string): Promise<Costs> {
  try { return { marketing: null, usdInr: null, ...JSON.parse(await getSetting(db, "kpi_costs:" + month) || "{}") }; } catch { return { marketing: null, usdInr: null }; }
}

async function kpis(db: D1Database, month: string, months: string[], nowMs: number) {
  const prev = before(month), nowIso = new Date(nowMs).toISOString(), from = monthRange(prev).from, to = monthRange(month).to;
  const [costs, prevCosts, money, teachers, visits, leads, classes, bills, invoices, scores] = await Promise.all([
    costsFor(db, month), costsFor(db, prev), revenue(db, 24, nowMs), payTeachers(db).then((t) => t.filter((x) => !x.test)),
    db.prepare("SELECT substr(day, 1, 7) AS month, SUM(month_new) AS n, SUM(visitors) AS daily, MIN(day) AS since FROM site_visits GROUP BY 1").all<Row>().then((r) => r.results),
    db.prepare(`SELECT t.created_at, t.demo_at, t.converted_at, (EXISTS (SELECT 1 FROM payments p WHERE p.user_id = t.user_id AND p.amount > p.refunded_amount)
        OR EXISTS (SELECT 1 FROM invoices i WHERE i.user_id = t.user_id AND i.status = 'paid' AND i.total > 0)) AS paid
      FROM trial_requests t WHERE t.student_name NOT LIKE 'test%' AND (t.user_id IS NULL OR t.user_id NOT IN (SELECT u.id FROM users u WHERE NOT ${REAL}))`).all<Row>().then((r) => r.results),
    // One row per student per class. Classes of switched-off students count only once they have been taught.
    db.prepare(`SELECT st.user_id AS uid, s.id, s.title, s.start_at AS a, s.end_at AS b, x.mark, COALESCE(r.rate, 0) AS rate,
        COALESCE(cs.teacher_id, (SELECT t.id FROM teachers t WHERE t.user_id IS NOT NULL ORDER BY t.id LIMIT 1)) AS teacher
      FROM calendar_sources cs JOIN calendar_students st ON st.calendar_id = cs.calendar_id JOIN users u ON u.id = st.user_id AND ${REAL}
      JOIN class_sessions s ON s.calendar_id = cs.calendar_id AND s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.start_at >= ?1 AND s.start_at < ?2
      LEFT JOIN class_attendance x ON x.session_id = s.id AND x.user_id = st.user_id LEFT JOIN billing_rates r ON r.calendar_id = cs.calendar_id
      WHERE (cs.ignored = 0 OR (s.end_at <= ?3 AND ${COUNTED})) AND COALESCE(x.mark, '') <> 'cancelled'`).bind(from, to, nowIso).all<Row>().then((r) => r.results.filter((c) => !isDemoTitle(c.title))),
    db.prepare(`SELECT b.user_id AS uid, b.billing_type AS type, b.currency, b.monthly_fee AS fee FROM billing_students b JOIN users u ON u.id = b.user_id WHERE b.prepaid = 0 AND ${REAL}`).all<Row>().then((r) => r.results),
    db.prepare(`SELECT i.user_id AS uid, i.month, i.currency, i.total FROM invoices i JOIN users u ON u.id = i.user_id WHERE i.status IN ('sent','paid') AND i.month IN (?, ?) AND ${REAL}`).bind(prev, month).all<Row>().then((r) => r.results),
    // Marked homework, finished quizzes and lesson quizzes, each as a percentage.
    db.prepare(`SELECT q.uid, q.at, q.score FROM (
        SELECT s.user_id AS uid, s.graded_at AS at, 100.0 * s.score / a.max_score AS score FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE s.score IS NOT NULL AND s.graded_at IS NOT NULL
        UNION ALL SELECT user_id, submitted_at, 100.0 * score / max_score FROM bank_quizzes WHERE status = 'submitted' AND max_score > 0
        UNION ALL SELECT user_id, updated_at, last_score FROM lesson_quiz_results WHERE attempts > 0) q
      JOIN users u ON u.id = q.uid AND u.role = 'student' AND ${REAL} WHERE datetime(q.at) >= datetime(?1) AND datetime(q.at) < datetime(?2)`).bind(from, to).all<Row>().then((r) => r.results),
  ]);
  const hours = new Map<number, Awaited<ReturnType<typeof teacherHours>>>();
  // Asked together, not one after another: each wait is a trip to the database.
  const [, changes] = await Promise.all([
    Promise.all(teachers.map(async (t) => { hours.set(t.id, await teacherHours(db, t.id)); })),
    db.prepare("SELECT teacher_id AS t, kind, start_at AS a, end_at AS b FROM teacher_availability_changes WHERE end_at > ? AND start_at < ?").bind(from, to).all<Row>().then((r) => r.results),
  ]);
  const utc = (s: unknown) => { const t = String(s || "").replace(" ", "T"); return Date.parse(/Z$|[+-]\d\d:\d\d$/.test(t) ? t : t + "Z"); };

  async function one(m: string, cost: Costs) {
    const range = monthRange(m), a = Date.parse(range.from), b = Date.parse(range.to), running = b > nowMs, end = Math.min(b, nowMs);
    const inMonth = (s: unknown) => { const t = utc(s); return t >= a && t < b; };
    const rate = cost.usdInr || DEFAULT_USD_INR, inr = (n: number, c: unknown) => c === "USD" ? n * rate : n;
    // Sales
    const visit = visits.find((v) => v.month === m), lead = leads.filter((l) => inMonth(l.created_at)), held = (l: Row) => !!l.demo_at && utc(l.demo_at) <= nowMs;
    const demoed = lead.filter(held).length, demos = leads.filter((l) => held(l) && inMonth(l.demo_at)), enrolled = demos.filter((l) => l.converted_at).length, paid = demos.filter((l) => l.converted_at && Number(l.paid)).length;
    const joined = leads.filter((l) => l.converted_at && inMonth(l.converted_at)).length;
    // Recurring: the sent or paid invoice for the month; without one, the fixed fee or the month's classes × the hourly rate.
    const mine = classes.filter((c) => inMonth(c.a)), active = new Set(mine.map((c) => Number(c.uid)));
    const invoiced = invoices.filter((i) => i.month === m), done = new Set(invoiced.map((i) => i.uid));
    const plans = invoiced.map((i) => inr(Number(i.total), i.currency));
    for (const x of bills) if (!done.has(x.uid) && active.has(Number(x.uid))) plans.push(inr(x.type === "fixed" ? Number(x.fee)
      : mine.filter((c) => c.uid === x.uid).reduce((n, c) => n + (Date.parse(String(c.b)) - Date.parse(String(c.a))) / 3600000 * Number(c.rate), 0), x.currency));
    const paying = plans.filter((n) => n > 0);
    // Teacher hours: half-hour slots that are open or taught, up to now.
    let openSlots = 0, taughtSlots = 0; const noHours: string[] = [];
    for (const t of teachers) {
      const h = hours.get(t.id)!, own = changes.filter((c) => Number(c.t) === t.id).map((c) => ({ kind: c.kind, a: Date.parse(String(c.a)), b: Date.parse(String(c.b)) }));
      const taught = new Set<number>();
      for (const c of mine) if (Number(c.teacher) === t.id) for (let s = Math.floor(Date.parse(String(c.a)) / SLOT) * SLOT; s < Date.parse(String(c.b)) && s < end; s += SLOT) taught.add(s);
      if (!hasHours(h) && !own.some((c) => c.kind === "extra")) { if (taught.size) noHours.push(t.name); continue; }
      for (let s = Math.max(a, t.isAdmin ? a : Math.ceil(Date.parse(t.since) / SLOT) * SLOT); s + SLOT <= end; s += SLOT) {
        if (taught.has(s)) { openSlots++; taughtSlots++; continue; }
        if (own.some((c) => c.kind === "off" && s < c.b && s + SLOT > c.a)) continue;
        const { weekday, minutes } = localParts(s, h.tz);
        if (h.days[weekday].some(([x, y]) => minutes >= x && minutes + 30 <= y) || own.some((c) => c.kind === "extra" && s >= c.a && s + SLOT <= c.b)) openSlots++;
      }
    }
    // Progress: each student's own average first, so one busy student does not decide the result.
    const by = new Map<number, number[]>();
    for (const s of scores) if (inMonth(s.at)) by.set(Number(s.uid), [...(by.get(Number(s.uid)) || []), Math.min(100, Number(s.score))]);
    const averages = [...by.values()].map((x) => x.reduce((n, y) => n + y, 0) / x.length);
    // Margin
    const received = money.currencies.reduce((n, c) => n + inr(c.months.find((x) => x.month === m)?.total || 0, c.currency), 0);
    const lines = await payLines(db, teachers, m, await payDecisions(db, m));
    const pay = teachers.reduce((n, t) => n + inr(sum((lines.get(t.id) || []).map((l) => l.amount)), t.currency), 0);
    return { running, visitors: visit ? Number(visit.n) : null, daily: Number(visit?.daily || 0), leads: lead.length, demoed, demos: demos.length, enrolled, paid, joined, marketing: cost.marketing, rate,
      mrr: Math.round(paying.reduce((n, x) => n + x, 0)), paying: paying.length, active, openHours: openSlots / 2, taughtHours: taughtSlots / 2, noHours,
      progress: averages.length ? Math.round(averages.reduce((n, x) => n + x, 0) / averages.length * 10) / 10 : null, scored: averages.length, received: Math.round(received), pay: Math.round(pay) };
  }
  const [now, old] = await Promise.all([one(month, costs), one(prev, prevCosts)]);
  // Who had classes in the month before the previous one, for the previous month's retention.
  const older = new Set((await db.prepare(`SELECT DISTINCT st.user_id AS uid FROM calendar_sources cs JOIN calendar_students st ON st.calendar_id = cs.calendar_id JOIN users u ON u.id = st.user_id AND ${REAL}
    JOIN class_sessions s ON s.calendar_id = cs.calendar_id AND s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.start_at >= ?1 AND s.start_at < ?2 AND s.title NOT LIKE 'demo%'
    LEFT JOIN class_attendance x ON x.session_id = s.id AND x.user_id = st.user_id WHERE ${COUNTED} AND COALESCE(x.mark, '') <> 'cancelled'`).bind(monthRange(before(prev)).from, from).all<{ uid: number }>()).results.map((r) => Number(r.uid)));
  const kept = (was: Set<number>, is: Set<number>) => [...was].filter((u) => is.has(u)).length;
  const cac = (x: typeof now) => x.marketing == null || !x.joined ? null : Math.round(x.marketing / x.joined);
  const margin = (x: typeof now) => x.running || x.received <= 0 ? null : pct(x.received - x.pay, x.received);
  const rs = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN"), n1 = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const since = visits.map((v) => String(v.since)).sort()[0];
  const list: Kpi[] = [
    { id: "visitors", label: "Website visitors", means: "Marketing reach", unit: "count", value: now.visitors, prev: old.visitors, tab: "",
      detail: now.visitors == null ? "Counting starts when the first visitor arrives after this update." : `Different browsers this month (${n1(now.daily, "daily visit")}). Logged-in people are not counted. Counting began on ${since}.` },
    { id: "leads", label: "Leads", means: "Potential customers", unit: "count", value: now.leads, prev: old.leads, tab: "trials", detail: "Trial requests received, plus demos you added yourself." },
    { id: "lead_demo", label: "Lead-to-demo rate", means: "Sales effectiveness", unit: "percent", value: pct(now.demoed, now.leads), prev: pct(old.demoed, old.leads), tab: "trials",
      detail: now.leads ? `${now.demoed} of ${n1(now.leads, "lead")} from this month had a demo class.` : "No leads this month." },
    { id: "demo_paid", label: "Demo-to-paid rate", means: "Enrollment effectiveness", unit: "percent", value: pct(now.paid, now.demos), prev: pct(old.paid, old.demos), tab: "trials",
      detail: now.demos ? `${n1(now.demos, "demo")} held: ${now.enrolled} enrolled, ${now.paid} paid. Counts students added with Convert.` : "No demo classes held this month." },
    { id: "cac", label: "Customer acquisition cost", means: "Cost of acquiring a student", unit: "inr", value: cac(now), prev: cac(old), tab: "",
      detail: now.marketing == null ? "Enter this month’s marketing spend on the KPIs page." : now.joined ? `${rs(now.marketing)} spent ÷ ${n1(now.joined, "new student")}.` : `${rs(now.marketing)} spent, no students converted yet.` },
    { id: "mrr", label: "Monthly recurring revenue", means: "Business growth", unit: "inr", value: now.mrr, prev: old.mrr, tab: "billing",
      detail: `${n1(now.paying, "student")} on monthly billing.${now.running ? " Includes classes still to come this month." : ""} Prepaid packages are not included.` },
    { id: "retention", label: "Student retention", means: "Customer satisfaction", unit: "percent", value: pct(kept(old.active, now.active), old.active.size), prev: pct(kept(older, old.active), older.size), tab: "students",
      detail: old.active.size ? `${kept(old.active, now.active)} of last month’s ${n1(old.active.size, "student")} ${now.running ? "have classes" : "had classes"} this month too.` : "No classes in the month before." },
    { id: "utilization", label: "Teacher utilization", means: "Operational efficiency", unit: "percent", value: pct(now.taughtHours, now.openHours), prev: pct(old.taughtHours, old.openHours), tab: "availability",
      detail: (now.openHours ? `${now.taughtHours} of ${now.openHours} available hours taught${now.running ? " so far" : ""}.` : "No teacher has set available hours.") + (now.noHours.length ? ` Left out, no hours set: ${now.noHours.join(", ")}.` : "") },
    { id: "progress", label: "Student progress", means: "Academic quality", unit: "percent", value: now.progress, prev: old.progress, tab: "plans",
      detail: now.scored ? `Average score of ${n1(now.scored, "student")} in marked homework and quizzes.` : "No marked homework or finished quizzes this month." },
    { id: "margin", label: "Gross profit margin", means: "Financial sustainability", unit: "percent", value: margin(now), prev: margin(old), tab: "revenue",
      detail: now.running ? `Shown when the month ends. So far: ${rs(now.received)} received, ${rs(now.pay)} teacher pay.` : now.received > 0 ? `${rs(now.received)} received less ${rs(now.pay)} teacher pay.` : "No money received for this month." },
  ];
  return { month, prevMonth: prev, running: now.running, months, kpis: list, costs, usdInr: now.rate };
}
