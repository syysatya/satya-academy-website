// Offer letters for teachers.
//   Admin:   GET /api/admin/offers   POST /api/admin/offers {id?, teacherId, subjects, rate, currency, payCycle, startDate, terms}
//            POST /api/admin/offers/<id>/send | /withdraw     POST /api/admin/offers/template {terms}
//   Teacher: GET /api/teach/offers   POST /api/offers/<id>/accept {name, agree}
//   Both:    GET /api/offers/<id>    (the admin, or the teacher it was sent to)
// When sent, the letter text is frozen and hashed; accepting records the typed name, time, IP and browser, and sets the teacher's pay.
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, sha256Hex, text } from "./platform";
import { currentTeacher } from "./teachers";
import { getSetting, setSetting } from "./classes";

type Row = Record<string, unknown>;
const TEMPLATE_KEY = "offer_terms_template";
export const DEFAULT_TERMS = `1. Role. You will teach {{subjects}} to Satya Academy students online, as an independent contractor (not an employee). You are responsible for your own taxes.
2. Fee. You will be paid {{rate}} per completed class of up to one hour. If a student does not join, wait 15 minutes and then you may leave. For a class the student misses, you will be paid a cancellation fee of ₹100. Any class Satya Academy schedules in its place is paid as a normal class. Demo classes are 30 minutes and free for parents: if the student joins Satya Academy after the demo, the demo is paid as one full class; if not, it is unpaid. Fees are paid {{payCycle}} for the classes completed in that period, by bank transfer or UPI, normally within 7 days of the period ending.
3. Start date. This agreement starts on {{startDate}} and continues until either side ends it as in point 14.
4. Equipment. You need a desktop or laptop, a stable internet connection of at least 10 Mbps with a backup (such as a mobile hotspot), a working camera and microphone, and a pen tablet for writing on the Satya Academy class board.
5. Classes. Classes are scheduled by Satya Academy and taught in the Satya Academy Class Room on the Satya Academy website, which is the main teaching platform (video, class board, Glimpse class log and homework tools). Join on time from the website. Google Meet is a backup only: use it just when the Class Room is not working, and move back to the Class Room as soon as it works again.
6. Camera and microphone. Keep your camera and microphone on for the whole class. In an emergency you may pause briefly: tell the student first, then resume as soon as possible.
7. Goal and lesson plan. Within the first 2 classes with a new student, prepare a clear goal and a roadmap/lesson plan, and teach to it. If the goal needs to change, agree the change with Satya Academy first, then inform the parents.
8. After each class. Within 24 hours, complete the Glimpse (topics covered and a short summary for the student and parents), and share class notes and homework through the Satya Academy website.
9. Progress and parent meetings. Share a progress report with parents and hold a short parent-teacher meeting (PTM) after every 10 classes, within a regular class, which is paid as that class. Hold extra PTMs in between when needed or when parents ask, scheduled through Satya Academy.
10. Cancellations. If you cannot take a class, tell Satya Academy at least 24 hours before and offer a make-up time. A class you miss without notice is not paid, and repeated no-shows may end this agreement.
11. Students and parents. Communicate with students and parents only through Satya Academy's channels. Do not teach Satya Academy students privately, or take them elsewhere, while this agreement lasts and for 12 months after it ends.
12. Confidentiality and recording. Keep students' and parents' personal details, and Satya Academy's materials, private. Do not record classes or share student information yourself. Satya Academy may record or transcribe classes for class logs and summaries.
13. Materials. Satya Academy may use materials made for its classes (worksheets, notes, questions), including after this agreement ends.
14. Ending. Either side may end this agreement with 15 days' written notice (email or WhatsApp is fine), or straight away for serious misconduct.
15. Conduct and safety. Be professional, respectful and safe with every student, especially children. Never contact a student privately outside Satya Academy's channels, and report any safety concern to Satya Academy immediately.`;

const money = (n: number, cur: string) => (cur === "USD" ? "US$" : "₹") + Number(n || 0).toLocaleString("en-IN");
function fill(terms: string, o: Row, teacher: string) {
  const start = String(o.start_date || "") ? new Date(String(o.start_date) + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "the date you accept";
  return terms.replace(/\{\{(\w+)\}\}/g, (_m, k: string) => ({ subjects: String(o.subjects || "the agreed subjects"), rate: money(Number(o.rate), String(o.currency)),
    payCycle: String(o.pay_cycle || "monthly"), startDate: start, teacher } as Record<string, string>)[k] ?? "");
}
function shape(r: Row, full = false) {
  const o: Row = { id: r.id, teacherId: r.teacher_id, teacher: r.teacher, subjects: r.subjects, rate: r.rate, currency: r.currency, payCycle: r.pay_cycle, startDate: r.start_date,
    status: r.status, sentAt: r.sent_at, acceptedAt: r.accepted_at, acceptedName: r.accepted_name, updatedAt: r.updated_at };
  if (full) { o.terms = r.terms; o.letter = r.status === "draft" ? fill(String(r.terms), r, String(r.teacher)) : r.letter; o.letterHash = r.letter_hash; }
  return o;
}
const SQL = "SELECT o.*, t.display_name AS teacher FROM teacher_offers o JOIN teachers t ON t.id = o.teacher_id";

export async function handleOffers(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (!p.startsWith("/api/admin/offers") && p !== "/api/teach/offers" && !p.startsWith("/api/offers/")) return null;
  if (method !== "GET") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  const db = env.DB;
  try {
    const user = await currentUser(request, env), isAdmin = user?.role === "admin";
    const t = isAdmin ? null : await currentTeacher(request, env);
    let m: RegExpMatchArray | null;
    if (p.startsWith("/api/admin/offers")) {
      if (!isAdmin) return fail("Admin only.", 403);
      if (p === "/api/admin/offers" && method === "GET") {
        const [offers, teachers] = await Promise.all([db.prepare(SQL + " ORDER BY o.id DESC").all<Row>(), db.prepare("SELECT id, display_name AS name, pay_per_class AS pay, pay_currency AS currency FROM teachers WHERE active = 1 AND user_id IS NULL ORDER BY display_name").all<Row>()]);
        return json({ offers: offers.results.map((r) => shape(r, true)), teachers: teachers.results, template: (await getSetting(db, TEMPLATE_KEY)) || DEFAULT_TERMS, defaultTemplate: DEFAULT_TERMS });
      }
      if (p === "/api/admin/offers/template" && method === "POST") { const b = await readJson(request); await setSetting(db, TEMPLATE_KEY, text(b.terms, 20000)); return json({ ok: true }); }
      if (p === "/api/admin/offers" && method === "POST") {
        const b = await readJson(request), id = Number(b.id) || 0, teacherId = Number(b.teacherId), rate = Number(b.rate), cur = b.currency === "USD" ? "USD" : "INR";
        const start = text(b.startDate, 10), terms = text(b.terms, 20000), cycle = ["monthly", "every two weeks", "weekly"].includes(String(b.payCycle)) ? String(b.payCycle) : "monthly";
        if (!(await db.prepare("SELECT 1 FROM teachers WHERE id = ? AND user_id IS NULL").bind(teacherId).first())) return fail("Choose a teacher.");
        if (!(rate > 0 && rate <= 100000)) return fail("Enter the rate per class.");
        if (start && !/^\d{4}-\d{2}-\d{2}$/.test(start)) return fail("Use a valid start date.");
        if (terms.length < 50) return fail("Add the terms and conditions.");
        const v = [teacherId, text(b.subjects, 200), rate, cur, cycle, start, terms];
        if (id) {
          const r = await db.prepare("UPDATE teacher_offers SET teacher_id = ?, subjects = ?, rate = ?, currency = ?, pay_cycle = ?, start_date = ?, terms = ?, updated_at = datetime('now') WHERE id = ? AND status = 'draft'").bind(...v, id).run();
          if (!r.meta.changes) return fail("Only a draft can be changed. Withdraw it and make a new one.", 409);
          return json({ ok: true, id });
        }
        const r = await db.prepare("INSERT INTO teacher_offers (teacher_id, subjects, rate, currency, pay_cycle, start_date, terms) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(...v).run();
        return json({ ok: true, id: r.meta.last_row_id }, 201);
      }
      if ((m = p.match(/^\/api\/admin\/offers\/(\d+)\/(send|withdraw)$/)) && method === "POST") {
        const r = await db.prepare(SQL + " WHERE o.id = ?").bind(Number(m[1])).first<Row>();
        if (!r) return fail("Offer not found.", 404);
        if (m[2] === "send") {
          if (r.status !== "draft") return fail("This offer was already sent.", 409);
          const letter = fill(String(r.terms), r, String(r.teacher));
          await db.prepare("UPDATE teacher_offers SET status = 'sent', letter = ?, letter_hash = ?, sent_at = datetime('now'), updated_at = datetime('now') WHERE id = ?").bind(letter, await sha256Hex(letter), r.id).run();
        } else {
          if (r.status === "accepted") return fail("An accepted offer can't be withdrawn here; end it with notice as in the terms.", 409);
          await db.prepare("UPDATE teacher_offers SET status = 'withdrawn', updated_at = datetime('now') WHERE id = ?").bind(r.id).run();
        }
        return json({ ok: true });
      }
      return fail("Not found.", 404);
    }
    if (p === "/api/teach/offers" && method === "GET") {
      if (!t) return fail("Please log in.", 401, "login_required");
      return json({ offers: (await db.prepare(SQL + " WHERE o.teacher_id = ? AND o.status IN ('sent','accepted') ORDER BY o.id DESC").bind(t.id).all<Row>()).results.map((r) => shape(r)) });
    }
    if ((m = p.match(/^\/api\/offers\/(\d+)(\/accept)?$/))) {
      const r = await db.prepare(SQL + " WHERE o.id = ?").bind(Number(m[1])).first<Row>();
      const mine = !!t && !!r && r.teacher_id === t.id && r.status !== "draft" && r.status !== "withdrawn";
      if (!r || !(isAdmin || mine)) return fail("Offer not found.", 404);
      if (!m[2]) return json({ offer: shape(r, true), canAccept: mine && r.status === "sent" });
      if (method !== "POST" || !mine) return fail("Not found.", 404);
      if (r.status !== "sent") return fail("This offer is no longer open.", 409);
      const b = await readJson(request), name = text(b.name, 120);
      if (b.agree !== true) return fail("Tick the box to accept the terms.");
      if (name.replace(/\s+/g, " ").toLowerCase() !== String(r.teacher).replace(/\s+/g, " ").trim().toLowerCase()) return fail(`Type your full name exactly as shown: ${r.teacher}`);
      await db.batch([
        db.prepare(`UPDATE teacher_offers SET status = 'accepted', accepted_at = datetime('now'), accepted_name = ?, accepted_ip = ?, accepted_agent = ?, updated_at = datetime('now') WHERE id = ? AND status = 'sent'`)
          .bind(name, request.headers.get("CF-Connecting-IP") || "", (request.headers.get("User-Agent") || "").slice(0, 300), r.id),
        db.prepare("UPDATE teachers SET pay_per_class = ?, pay_currency = ? WHERE id = ?").bind(r.rate, r.currency, r.teacher_id),
      ]);
      return json({ ok: true });
    }
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Offers error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
