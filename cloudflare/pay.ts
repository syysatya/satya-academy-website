// What a teacher earns in one India-time month. The one calculation behind My earnings, Reports → Teacher payouts and Payroll.
//   class     a finished class × the class's own pay, or else the teacher's usual pay
//   no_show   no student came: ₹100, only when the class board shows the teacher was on time, waited 15 minutes and no
//             student ever joined. Anything else is ₹0 with a "check" reason until the admin decides (Payroll).
//   cancelled the admin marked the class cancelled: not paid
//   demo      a converted demo: one full class, in the month the student joined
import { convertedDemos, isDemoTitle } from "./trials";
import { COUNTED } from "./calendar-off";

type Row = Record<string, unknown>;
export const IST = 330 * 60000;
export const NO_SHOW_FEE = 100, WAIT_MIN = 15, ON_TIME_MIN = 1; // rupees; minutes to wait; minutes after the start that still count as on time
export interface PayTeacher { id: number; name: string; pay: number; currency: string; isAdmin: boolean; test: boolean; since: string }
export interface PayLine { key: string; kind: "class" | "no_show" | "cancelled" | "demo"; title: string; startAt: string; calendar: string; students: string; rate: number; amount: number;
  check?: string; reason?: string; decided?: boolean; noLog?: boolean; early?: boolean; other?: string; from?: string }
export const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const sum = (a: number[]) => r2(a.reduce((x, y) => x + y, 0));

export function monthRange(monthIn: string, now = Date.now()) {
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(monthIn) ? monthIn : new Date(now + IST).toISOString().slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  return { month, from: new Date(Date.UTC(y, m - 1, 1) - IST).toISOString(), to: new Date(Date.UTC(y, m, 1) - IST).toISOString() };
}
export async function payTeachers(db: D1Database): Promise<PayTeacher[]> {
  return (await db.prepare("SELECT id, display_name AS name, pay_per_class AS pay, pay_currency AS currency, user_id AS uid, username, created_at AS since FROM teachers ORDER BY display_name COLLATE NOCASE").all<Row>()).results
    .map((t) => ({ id: Number(t.id), name: String(t.name), pay: Number(t.pay || 0), currency: String(t.currency || "INR"), isAdmin: t.uid != null, test: String(t.username || "").startsWith("test_"), // The start of the India-time day the account was added: earlier classes in their calendars may have been someone else's.
      since: new Date(Math.floor((Date.parse(String(t.since).replace(" ", "T") + "Z") + IST) / 86400000) * 86400000 - IST).toISOString() }));
}

// Did the teacher earn the no-show fee? "" = yes; otherwise why it needs the admin's eye.
export function noShowCheck(startAt: string, first: string | null, last: string | null, studentJoined: boolean): string {
  const start = Date.parse(startAt), min = (ms: number) => Math.floor(ms / 60000);
  if (studentJoined) return "A student did open the class board";
  if (!first) return "The teacher was not seen on the class board";
  if (Date.parse(first) > start + ON_TIME_MIN * 60000) return `The teacher joined ${Math.max(1, min(Date.parse(first) - start))} min late`;
  if (!last) return "The site did not record when the teacher left";
  const waited = min(Date.parse(last) - start);
  return waited < WAIT_MIN ? `The teacher left after ${Math.max(0, waited)} min` : "";
}

// Test accounts (test_…) and classes with only test students stay out of real teachers' pay. The admin's calendars with
// no student linked are private ones, so they don't count; a hired teacher's still do.
const REAL = `(NOT EXISTS (SELECT 1 FROM calendar_students x WHERE x.calendar_id = cs.calendar_id)
  OR EXISTS (SELECT 1 FROM calendar_students rs JOIN users ru ON ru.id = rs.user_id WHERE rs.calendar_id = cs.calendar_id AND ru.username NOT LIKE 'test\\_%' ESCAPE '\\'))`;

// Pay lines per teacher id for one month, oldest first. decisions: teacher id → {class id: pay the fee?}
export async function payLines(db: D1Database, teachers: PayTeacher[], monthIn: string, decisions = new Map<number, Record<string, boolean>>()) {
  const { from, to } = monthRange(monthIn), nowIso = new Date().toISOString(), out = new Map<number, PayLine[]>(teachers.map((t) => [t.id, []]));
  const only = teachers.length === 1 ? teachers[0].id : 0;
  const TEACHER = "COALESCE(cs.teacher_id, (SELECT a.id FROM teachers a WHERE a.user_id IS NOT NULL ORDER BY a.id LIMIT 1))";
  const rows = (await db.prepare(`WITH c AS (SELECT s.id, s.title, s.start_at, s.end_at, s.calendar_id, cs.name AS calendar, cs.pay_rate, cs.needs_log, ${TEACHER} AS teacher, ${REAL} AS isReal
      FROM calendar_sources cs CROSS JOIN class_sessions s ON s.calendar_id = cs.calendar_id AND ${COUNTED}
      WHERE (?4 = 0 OR ${TEACHER} = ?4) AND s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.start_at >= ?1 AND s.start_at < ?2 AND s.end_at <= ?3)
    SELECT c.id, c.title, c.start_at AS startAt, c.end_at AS endAt, c.calendar, c.pay_rate AS payRate, c.teacher, c.isReal, c.needs_log AS needsLog,
      (SELECT COUNT(*) FROM calendar_students st WHERE st.calendar_id = c.calendar_id) AS students,
      (SELECT GROUP_CONCAT(u.display_name, ', ') FROM calendar_students st JOIN users u ON u.id = st.user_id WHERE st.calendar_id = c.calendar_id) AS names,
      (SELECT COUNT(*) FROM class_attendance a JOIN calendar_students st ON st.user_id = a.user_id AND st.calendar_id = c.calendar_id WHERE a.session_id = c.id AND a.mark = 'no_show') AS absent,
      (SELECT COUNT(*) FROM class_attendance a JOIN calendar_students st ON st.user_id = a.user_id AND st.calendar_id = c.calendar_id WHERE a.session_id = c.id AND a.mark = 'cancelled') AS off,
      EXISTS (SELECT 1 FROM class_joins j JOIN calendar_students st ON st.user_id = j.person_id AND st.calendar_id = c.calendar_id WHERE j.session_id = c.id) AS studentJoined,
      (SELECT first_at FROM class_joins j WHERE j.session_id = c.id AND j.person_id = -c.teacher) AS firstAt,
      (SELECT last_at FROM class_joins j WHERE j.session_id = c.id AND j.person_id = -c.teacher) AS lastAt,
      (SELECT t.display_name FROM class_joins j JOIN teachers t ON t.id = -j.person_id WHERE j.session_id = c.id AND j.person_id < 0 AND j.person_id <> -c.teacher ORDER BY j.first_at LIMIT 1) AS other,
      EXISTS (SELECT 1 FROM class_logs l WHERE l.session_id = c.id) AS hasLog
    FROM c ORDER BY c.start_at`).bind(from, to, nowIso, only).all<Row>()).results;
  const byId = new Map(teachers.map((t) => [t.id, t]));
  const glimpseStart = (await db.prepare("SELECT value FROM app_settings WHERE key = 'glimpse_start'").first<{ value: string }>())?.value || "";
  for (const r of rows) {
    const t = byId.get(Number(r.teacher));
    if (!t || isDemoTitle(r.title) || (!t.test && !Number(r.isReal)) || (t.isAdmin && !Number(r.students))) continue; // a demo is paid once, below, when the student converts
    const students = Number(r.students), away = Number(r.absent) + Number(r.off), rate = Number(r.payRate ?? t.pay), key = String(r.id);
    const line: PayLine = { key, kind: "class", title: String(r.title || r.calendar || ""), startAt: String(r.startAt), calendar: String(r.calendar || ""), students: String(r.names || ""), rate, amount: rate };
    if (students > 0 && away >= students) {
      line.kind = Number(r.absent) > 0 ? "no_show" : "cancelled"; line.amount = 0;
      if (line.kind === "no_show" && !t.isAdmin) { // the fee is for hired teachers
        const why = t.currency === "INR" ? noShowCheck(line.startAt, r.firstAt as string | null, r.lastAt as string | null, !!r.studentJoined) : "The ₹100 fee is in rupees; add it as an extra if it is due";
        const said = decisions.get(t.id)?.[key];
        if (why) line.reason = why;
        if (typeof said === "boolean") { line.decided = said; line.amount = said && t.currency === "INR" ? NO_SHOW_FEE : 0; }
        else if (why) line.check = why; else line.amount = NO_SHOW_FEE;
      }
    } else {
      if (!Number(r.hasLog) && Number(r.needsLog) && students > 0 && String(r.endAt) >= glimpseStart) line.noLog = true;
      if (r.other && !r.firstAt) line.other = String(r.other);
      if (!t.isAdmin && line.startAt < t.since) line.early = true;
      // The admin can leave out a class someone else may have taught (the only classes with Pay / Don't pay buttons). On any
      // other class a saved choice was about the ₹100 no-show fee, before the mark was changed to Present: ignore it.
      const said = line.early || line.other ? decisions.get(t.id)?.[key] : undefined;
      if (typeof said === "boolean") { line.decided = said; if (!said) line.amount = 0; }
    }
    out.get(t.id)!.push(line);
  }
  for (const d of await convertedDemos(db, only, from, to)) {
    const t = byId.get(Number(d.teacher)); if (!t) continue;
    out.get(t.id)!.push({ key: "demo-" + d.id, kind: "demo", title: `Demo – ${d.subject} (converted)`, startAt: String(d.startAt), calendar: "", students: String(d.student), rate: t.pay, amount: t.pay });
  }
  for (const l of out.values()) l.sort((a, b) => a.startAt.localeCompare(b.startAt));
  return out;
}
// The admin's Pay / Don't pay choices in a month, by teacher.
export async function payDecisions(db: D1Database, month: string) {
  const out = new Map<number, Record<string, boolean>>();
  for (const r of (await db.prepare("SELECT teacher_id AS t, decisions AS d FROM teacher_payrolls WHERE month = ?").bind(month).all<{ t: number; d: string }>()).results) try { out.set(r.t, JSON.parse(r.d)); } catch { /* none */ }
  return out;
}
export const paidClasses = (lines: PayLine[]) => lines.filter((l) => (l.kind === "class" || l.kind === "demo") && l.decided !== false);
