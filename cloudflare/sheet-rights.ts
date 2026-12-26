// Which worksheets a teacher may use, and who may add them. Every worksheet route asks here (learn-sheets.ts, worksheet-library.ts).
//   See and use: worksheets of the courses set on the teacher's own class calendars (Admin -> Teachers), and any they wrote themselves.
//   Add: the admin, and teachers the admin has allowed (teachers.add_sheets); only to lessons of their own courses.
import { TEACHES } from "./teachers";

type Row = Record<string, unknown>;
export interface SheetRights { admin: boolean; id: number; courses: Set<number>; canAdd: boolean }
export async function sheetRights(db: D1Database, t: { id: number; isAdmin: boolean }): Promise<SheetRights> {
  if (t.isAdmin) return { admin: true, id: t.id, courses: new Set(), canAdd: true };
  const [c, add] = await Promise.all([
    db.prepare(`SELECT DISTINCT cs.course_id AS id FROM calendar_sources cs WHERE ${TEACHES} AND cs.ignored = 0 AND cs.course_id IS NOT NULL`).bind(t.id).all<Row>(),
    db.prepare("SELECT add_sheets FROM teachers WHERE id = ?").bind(t.id).first("add_sheets").catch(() => 0), // before migration 0080: nobody
  ]);
  return { admin: false, id: t.id, courses: new Set(c.results.map((r) => Number(r.id))), canAdd: Number(add) === 1 };
}
export const mayUseCourse = (r: SheetRights, courseId: unknown) => r.admin || r.courses.has(Number(courseId));
export const mayUseSheet = (r: SheetRights, s: { status: unknown; teacherId: unknown; courseId: unknown }) => r.admin || Number(s.teacherId) === r.id || (s.status === "live" && mayUseCourse(r, s.courseId));
// Of these worksheets, the live ones this teacher may give to students.
export async function usableSheets(db: D1Database, r: SheetRights, ids: number[]): Promise<Set<number>> {
  const rows = (await db.prepare("SELECT s.id, s.status, s.teacher_id AS teacherId, l.course_id AS courseId FROM lesson_sheets s LEFT JOIN lessons l ON l.id = s.lesson_id WHERE s.status = 'live' AND s.id IN (SELECT value FROM json_each(?))").bind(JSON.stringify(ids)).all<Row>()).results;
  return new Set(rows.filter((s) => mayUseSheet(r, { status: s.status, teacherId: s.teacherId, courseId: s.courseId })).map((s) => Number(s.id)));
}
