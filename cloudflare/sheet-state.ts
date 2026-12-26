// What one student can open. The one place that decides it: the worksheet page, the student's Worksheets page, lesson pages and the teacher's library all ask here.
//   Class notes and practice: in the order of the student's learning plan, a lesson's worksheets open when the lesson before (that has worksheets) is finished:
//     every blank answered, at least 80% right first time. Once open they stay open, in class and at home.
//   Homework: from when the teacher gives it until the end of its due date (India time).
//   The teacher can open or lock any worksheet, or a whole lesson, for one student; that always wins.
import { parseSheet, SCORED } from "./sheet-check";

type Row = Record<string, unknown>;
export const PASS_PERCENT = 80;
export const todayIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
export type Access = "open" | "locked" | "not_given" | "closed";
export interface SheetState { id: number; token: string; title: string; kind: string; lessonId: number; lesson: string; unit: string; courseId: number; course: string; inPlan: boolean;
  access: Access; choice: 0 | 1 | null; due: string; total: number; solved: number; percent: number; done: boolean; saved: boolean }
export const WHY: Record<Access, string> = { open: "", locked: "This worksheet is locked. Finish the lesson before it (at least 80% right first time), or ask your teacher to open it.",
  not_given: "This homework has not been given to you yet.", closed: "This homework is past its due date. Ask your teacher to extend it." };
export const scoredCount = (source: string) => parseSheet(source).blanks.filter((b) => SCORED.includes(b.type)).length;

// Lessons of a course in the student's plan order: the plan's chosen units first to last, then each unit's lessons. Units left out of the plan are not there.
export function planLessons(units: { unitId: number; include?: boolean }[], courseUnits: { id: number; title: string }[], lessons: { id: number; unit: string }[], linked: { unitId: number; lessonId: number }[]): number[] {
  const out: number[] = [], seen = new Set<number>(), key = (s: string) => s.trim().toLowerCase();
  for (const u of units) {
    if (u.include === false) continue;
    const title = key(courseUnits.find((x) => x.id === Number(u.unitId))?.title || "\u0000"), link = new Set(linked.filter((x) => x.unitId === Number(u.unitId)).map((x) => x.lessonId));
    for (const l of lessons) if (!seen.has(l.id) && (link.has(l.id) || key(l.unit) === title)) { seen.add(l.id); out.push(l.id); }
  }
  return out;
}

// Counts the scored blanks of worksheets saved before the count was kept.
async function fillCounts(db: D1Database, rows: Row[]) {
  const todo = rows.filter((r) => Number(r.scored) < 0); if (!todo.length) return;
  for (let i = 0; i < todo.length; i += 50) {
    const part = todo.slice(i, i + 50), src = (await db.prepare(`SELECT id, source FROM lesson_sheets WHERE id IN (${part.map(() => "?").join(",")})`).bind(...part.map((r) => r.id)).all<Row>()).results;
    for (const s of src) { const n = scoredCount(String(s.source)), r = part.find((x) => x.id === s.id); if (r) r.scored = n; }
    await db.batch(part.map((r) => db.prepare("UPDATE lesson_sheets SET scored = ? WHERE id = ?").bind(r.scored, r.id)));
  }
}

export async function sheetStates(db: D1Database, userId: number, only?: { courseId?: number; sheetId?: number }): Promise<{ plans: { id: number; title: string }[]; items: SheetState[] }> {
  const [plans, choices, given, prog, opened, inked] = await Promise.all([
    db.prepare("SELECT p.course_id AS id, c.title, p.units FROM student_plans p JOIN courses c ON c.id = p.course_id WHERE p.user_id = ? ORDER BY c.title COLLATE NOCASE").bind(userId).all<Row>(),
    db.prepare("SELECT sheet_id, open FROM sheet_access WHERE user_id = ?").bind(userId).all<Row>(),
    db.prepare("SELECT sheet_id, due_date FROM sheet_assignments WHERE user_id = ?").bind(userId).all<Row>(),
    db.prepare("SELECT sheet_id, SUM(solved) AS solved, SUM(first_try) AS first FROM lesson_sheet_progress WHERE user_id = ? GROUP BY sheet_id").bind(userId).all<Row>(),
    db.prepare("SELECT lesson_id FROM lesson_unlocks WHERE user_id = ?").bind(userId).all<Row>(),
    db.prepare("SELECT DISTINCT sheet_id FROM sheet_ink WHERE user_id = ?").bind(userId).all<Row>(),
  ]).then((x) => x.map((r) => r.results));
  const planIds = new Set(plans.map((p) => Number(p.id))), choice = new Map(choices.map((r) => [Number(r.sheet_id), Number(r.open) ? 1 : 0] as const)), due = new Map(given.map((r) => [Number(r.sheet_id), String(r.due_date || "")]));
  const did = new Map(prog.map((r) => [Number(r.sheet_id), r])), unlocked = new Set(opened.map((r) => Number(r.lesson_id))), ink = new Set(inked.map((r) => Number(r.sheet_id)));
  // Worksheets of the plan's courses, plus any others the student was given or has worked on.
  const extra = [...new Set([...choice.keys(), ...due.keys(), ...did.keys(), ...ink, ...(only?.sheetId ? [only.sheetId] : [])])];
  const rows = (await db.prepare(`SELECT s.id, s.token, s.title, s.kind, s.scored, s.lesson_id AS lessonId, l.title AS lesson, l.unit_title AS unit, l.position, l.course_id AS courseId, c.title AS course
    FROM lesson_sheets s LEFT JOIN lessons l ON l.id = s.lesson_id LEFT JOIN courses c ON c.id = l.course_id WHERE s.status = 'live'
      AND (l.course_id IN (SELECT value FROM json_each(?1)) OR s.id IN (SELECT value FROM json_each(?2)))
    ORDER BY l.position, l.id, CASE s.kind WHEN 'notes' THEN 0 WHEN 'practice' THEN 1 ELSE 2 END, s.id`).bind(JSON.stringify([...planIds]), JSON.stringify(extra)).all<Row>()).results;
  await fillCounts(db, rows);
  const order: { course: number; lessons: number[] }[] = [];
  for (const p of plans) {
    const cid = Number(p.id); if (only?.courseId && only.courseId !== cid) continue; if (!rows.some((r) => Number(r.courseId) === cid)) continue;
    const [cu, ls, sk] = await Promise.all([
      db.prepare("SELECT id, title FROM course_units WHERE course_id = ?").bind(cid).all<{ id: number; title: string }>(),
      db.prepare("SELECT id, unit_title AS unit FROM lessons WHERE course_id = ? ORDER BY position, id").bind(cid).all<{ id: number; unit: string }>(),
      db.prepare("SELECT unit_id AS unitId, lesson_id AS lessonId FROM bank_skills WHERE course_id = ? AND unit_id IS NOT NULL AND lesson_id IS NOT NULL").bind(cid).all<{ unitId: number; lessonId: number }>(),
    ]);
    let units: { unitId: number; include?: boolean }[] = []; try { units = JSON.parse(String(p.units || "[]")); } catch { /* an unreadable plan has no units */ }
    order.push({ course: cid, lessons: planLessons(Array.isArray(units) ? units : [], cu.results, ls.results, sk.results) });
  }
  const score = (r: Row) => { const total = Math.max(0, Number(r.scored)), d = did.get(Number(r.id)); return { total, solved: Math.min(total, Number(d?.solved || 0)), first: Math.min(total, Number(d?.first || 0)) }; };
  // Walk each plan: a lesson with class notes or practice opens when the one before it is finished.
  const openLessons = new Set<number>(), inPlan = new Set<number>();
  for (const o of order) { let before = true;
    for (const id of o.lessons) { inPlan.add(id); if (before) openLessons.add(id);
      const mine = rows.filter((r) => Number(r.lessonId) === id && r.kind !== "homework"); if (!mine.length) continue;
      const s = mine.map(score), total = s.reduce((n, x) => n + x.total, 0), solved = s.reduce((n, x) => n + x.solved, 0), first = s.reduce((n, x) => n + x.first, 0);
      before = total > 0 && solved === total && Math.round((first / total) * 100) >= PASS_PERCENT; } }
  const today = todayIST(), rank = new Map<number, number>(); order.forEach((o) => o.lessons.forEach((id) => rank.set(id, rank.size)));
  const items = rows.filter((r) => (!only?.courseId || Number(r.courseId) === only.courseId) && (!only?.sheetId || Number(r.id) === only.sheetId)).map((r): SheetState => {
    const id = Number(r.id), lid = Number(r.lessonId) || 0, s = score(r), c = choice.has(id) ? (choice.get(id) as 0 | 1) : null, d = due.get(id);
    let access: Access;
    if (c === 0) access = "locked"; else if (c === 1) access = "open";
    else if (r.kind === "homework") access = d === undefined ? "not_given" : d && today > d ? "closed" : "open";
    else access = unlocked.has(lid) || openLessons.has(lid) ? "open" : "locked";
    return { id, token: String(r.token), title: String(r.title), kind: String(r.kind), lessonId: lid, lesson: String(r.lesson || ""), unit: String(r.unit || ""), courseId: Number(r.courseId) || 0, course: String(r.course || ""), inPlan: inPlan.has(lid),
      access, choice: c, due: d || "", total: s.total, solved: s.solved, percent: s.total ? Math.round((s.first / s.total) * 100) : 0, done: s.total > 0 && s.solved === s.total, saved: s.solved > 0 || ink.has(id) };
  });
  // Lessons of a plan's course that the plan leaves out are not the student's, unless something there was given to them.
  const mine = items.filter((x) => x.inPlan || !planIds.has(x.courseId) || x.choice !== null || x.due || due.has(x.id) || x.saved || unlocked.has(x.lessonId));
  mine.sort((a, b) => (rank.get(a.lessonId) ?? 1e6) - (rank.get(b.lessonId) ?? 1e6));
  return { plans: plans.map((p) => ({ id: Number(p.id), title: String(p.title) })), items: only?.sheetId ? items : mine };
}
