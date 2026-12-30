// Class attendance from the class board.
//  - recordJoin: the first time each person opens a class's board during class time (class_joins).
//  - autoNoShows (every 5 minutes): the teacher joined and waited 14 minutes and no student came -> mark the student
//    a no-show (class_attendance.auto = 1). A student who joins later clears that automatic mark. The admin can still
//    change it to Cancelled in Admin -> Classes (for example after the parent's message).
import type { Env } from "./worker";
import { DEMO_BOARD } from "./trials";

export const NO_SHOW_WAIT_MIN = 14;
const MIN = 60000;

export async function recordJoin(env: Env, sessionId: number, personId: number, isTeacher: boolean, now = Date.now()) {
  const db = env.DB;
  await db.prepare("INSERT OR IGNORE INTO class_joins (session_id, person_id, is_teacher, first_at) VALUES (?, ?, ?, ?)")
    .bind(sessionId, personId, isTeacher ? 1 : 0, new Date(now).toISOString()).run();
  if (!isTeacher && personId > 0)
    await db.prepare("DELETE FROM class_attendance WHERE session_id = ? AND user_id = ? AND mark = 'no_show' AND auto = 1").bind(sessionId, personId).run();
}

// A class marked Cancelled or No-show that is then moved to a coming time is on again: the old mark belonged to the old time.
// Without this it stays hidden from the teacher's Upcoming classes and gets no reminders. Run it before the new time is saved.
// The class is given by its id, or by its calendar and event.
export const clearMarkOnMove = (db: D1Database, sessionId: unknown, newStart: unknown, calendarId: unknown = null, eventId: unknown = null) =>
  db.prepare(`DELETE FROM class_attendance WHERE mark IN ('cancelled', 'no_show') AND ?2 > ?5 AND session_id =
    (SELECT s.id FROM class_sessions s WHERE ((?1 IS NOT NULL AND s.id = ?1) OR (?1 IS NULL AND s.calendar_id = ?3 AND s.event_id = ?4)) AND s.start_at <> ?2)`)
    .bind(sessionId, newStart, calendarId, eventId, new Date().toISOString());

// The teacher closed the class board: keep the latest time, for the no-show fee (cloudflare/pay.ts).
export async function recordLeave(db: D1Database, sessionId: number, personId: number, now = Date.now()) {
  await db.prepare("UPDATE class_joins SET last_at = ? WHERE session_id = ? AND person_id = ? AND is_teacher = 1").bind(new Date(now).toISOString(), sessionId, personId).run();
}

// The students to mark: classes of the last day where a teacher joined, waited 14 minutes from the start (or from when
// they joined, if late), before the class ended, and the student never joined and has no mark yet.
export async function autoNoShows(env: Env, now = Date.now()): Promise<number> {
  const db = env.DB;
  const ok = await db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'class_joins'").first().catch(() => null);
  if (!ok) return 0;
  const { results } = await db.prepare(`SELECT s.id AS sid, st.user_id AS uid, s.start_at AS startAt, s.end_at AS endAt, MIN(j.first_at) AS tJoin
      FROM class_sessions s JOIN class_joins j ON j.session_id = s.id AND j.is_teacher = 1
      JOIN calendar_students st ON st.calendar_id = s.calendar_id
      WHERE s.id < ?3 AND s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.start_at >= ?1 AND s.start_at <= ?2
        AND NOT EXISTS (SELECT 1 FROM class_joins k WHERE k.session_id = s.id AND k.person_id = st.user_id)
        AND NOT EXISTS (SELECT 1 FROM class_attendance a WHERE a.session_id = s.id AND a.user_id = st.user_id)
      GROUP BY s.id, st.user_id`)
    .bind(new Date(now - 24 * 60 * MIN).toISOString(), new Date(now - NO_SHOW_WAIT_MIN * MIN).toISOString(), DEMO_BOARD)
    .all<{ sid: number; uid: number; startAt: string; endAt: string; tJoin: string }>();
  let n = 0;
  for (const r of results) {
    const from = Math.max(Date.parse(r.startAt), Date.parse(r.tJoin));
    if (!(from < Date.parse(r.endAt)) || now - from < NO_SHOW_WAIT_MIN * MIN) continue;
    const res = await db.prepare("INSERT OR IGNORE INTO class_attendance (session_id, user_id, mark, auto) VALUES (?, ?, 'no_show', 1)").bind(r.sid, r.uid).run();
    n += res.meta.changes || 0;
  }
  return n;
}
