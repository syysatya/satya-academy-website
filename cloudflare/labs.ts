// Practice labs (DAX and Power Query). The site does not run DAX or M. The student runs the code in Power BI Desktop, then hands in
// the code and the one number the checkpoint asks for. The number is checked here; the code is reviewed by the teacher.
// The model solution opens after the first try.
//   GET  /api/labs/<courseId>                   the challenges with my status (staff: how many answers wait)
//   GET  /api/labs/challenges/<id>              one challenge, my tries, and the solution once I have tried
//   POST /api/labs/challenges/<id>              student { code, result }
//   GET  /api/labs/<courseId>/reviews?all=1     staff: answers waiting for review (all=1: the latest 100)
//   POST /api/labs/reviews/<answerId>           staff { review: "approved"|"redo", feedback }
import type { Env } from "./worker";
import { fail, json, readJson, text } from "./platform";
import { badOrigin, enrolled, MINE, whoIs } from "./course-work";
import { closeTo, typedNumber } from "./grade-rules";
import { notifyStudents } from "./notifications";
import { TEACHES } from "./teachers";

type Row = Record<string, unknown>;
const DAILY = 60; // hand-ins per student per day
const list = (raw: unknown): unknown[] => { try { const v = JSON.parse(String(raw || "[]")); return Array.isArray(v) ? v : []; } catch { return []; } };

export async function handleLabs(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), m = url.pathname.match(/^\/api\/labs\/(?:(challenges|reviews)\/(\d+)|(\d+)(\/reviews)?)$/), method = request.method, db = env.DB;
  if (!m) return null;
  if (method !== "GET" && method !== "POST") return fail("Method not allowed.", 405);
  if (method === "POST" && badOrigin(request)) return fail("Origin not allowed.", 403);
  try {
    const who = await whoIs(request, env); if (who instanceof Response) return who;
    const t = who.staff, user = who.user;
    const mayOpen = async (courseId: number) => user ? !!(await enrolled(db, user.id, courseId))
      : t!.isAdmin || !!(await db.prepare(`SELECT 1 AS x FROM calendar_sources cs WHERE cs.course_id = ?2 AND cs.ignored = 0 AND ${TEACHES} LIMIT 1`).bind(t!.id, courseId).first());

    if (m[1] === "challenges") {
      const c = await db.prepare("SELECT * FROM lab_challenges WHERE id = ?").bind(Number(m[2])).first<Row>();
      if (!c || !(await mayOpen(Number(c.course_id)))) return fail("Challenge not found.", 404);
      if (method === "POST") {
        if (!user) return fail("Only students hand in answers.", 403);
        const b = await readJson(request), code = text(b.code, 6000), typed = typedNumber(b.result);
        if (code.length < 5) return fail("Paste your code first.");
        if (typed === null) return fail("Type the result as one number, for example 12450.75.");
        const n = await db.prepare("SELECT COUNT(*) AS n FROM lab_answers WHERE user_id = ? AND created_at > datetime('now','-1 day')").bind(user.id).first<number>("n");
        if ((n ?? 0) >= DAILY) return fail("That is enough for today. Please continue tomorrow.", 429);
        const ok = closeTo(typed, Number(c.answer), Number(c.tolerance)) ? 1 : 0;
        await db.prepare("INSERT INTO lab_answers (challenge_id, user_id, code, result, result_ok) VALUES (?, ?, ?, ?, ?)").bind(c.id, user.id, code, text(b.result, 60), ok).run();
      }
      const tries = user ? (await db.prepare("SELECT id, code, result, result_ok AS resultOk, review, feedback, created_at AS at FROM lab_answers WHERE challenge_id = ? AND user_id = ? ORDER BY id DESC LIMIT 20").bind(c.id, user.id).all<Row>()).results : [];
      const sibs = (await db.prepare("SELECT id FROM lab_challenges WHERE course_id = ? AND lab = ? ORDER BY position, id").bind(c.course_id, c.lab).all<{ id: number }>()).results.map((r) => r.id), at = sibs.indexOf(Number(c.id));
      const shown = !!t || tries.length > 0;
      return json({ role: t ? "staff" : "student", courseId: c.course_id, challenge: { id: c.id, lab: c.lab, code: c.code, category: c.category, difficulty: c.difficulty, title: c.title, problem: c.problem, dataset: c.dataset, expected: c.expected, checkpoint: c.checkpoint, hints: list(c.hints), criteria: list(c.criteria) },
        solution: shown ? { code: c.solution, explanation: c.explanation, answer: c.answer } : null, tries, prevId: sibs[at - 1] ?? null, nextId: sibs[at + 1] ?? null });
    }

    if (m[1] === "reviews") {
      if (!t || method !== "POST") return fail("Not found.", 404);
      const a = await db.prepare(`SELECT x.id, x.user_id AS uid, c.title, c.code, c.course_id AS courseId FROM lab_answers x JOIN lab_challenges c ON c.id = x.challenge_id WHERE x.id = ?`).bind(Number(m[2])).first<Row>();
      const ok = a && (await db.prepare(`SELECT 1 AS x WHERE ${MINE("?4")}`).bind(t.id, a.courseId, t.isAdmin ? 1 : 0, a.uid).first());
      if (!a || !ok) return fail("Answer not found.", 404);
      const b = await readJson(request), review = b.review === "approved" || b.review === "redo" ? b.review : "", feedback = text(b.feedback, 2000);
      if (!review) return fail("Choose Approve or Ask to improve.");
      if (review === "redo" && !feedback) return fail("Tell the student what to improve.");
      await db.prepare("UPDATE lab_answers SET review = ?, feedback = ?, reviewed_by = ?, reviewed_at = datetime('now') WHERE id = ?").bind(review, feedback, t.display_name, a.id).run();
      await notifyStudents(db, [Number(a.uid)], "homework", `${a.code} ${a.title}: ${review === "approved" ? "approved" : "please improve"}`, feedback, `/course-work?c=${a.courseId}#labs`);
      return json({ ok: true });
    }

    const courseId = Number(m[3]);
    if (method !== "GET" || !(await mayOpen(courseId))) return fail("Course not found.", 404);
    if (m[4]) {
      if (!t) return fail("Not found.", 404);
      const { results } = await db.prepare(`SELECT x.id, u.display_name AS student, c.code AS no, c.title, c.lab, c.solution, c.criteria, x.code, x.result, x.result_ok AS resultOk, x.review, x.feedback, x.created_at AS at
        FROM lab_answers x JOIN lab_challenges c ON c.id = x.challenge_id JOIN users u ON u.id = x.user_id AND u.active = 1
        WHERE c.course_id = ?2 AND ${MINE("u.id")} AND x.id = (SELECT MAX(y.id) FROM lab_answers y WHERE y.user_id = x.user_id AND y.challenge_id = x.challenge_id)
        ${url.searchParams.get("all") === "1" ? "ORDER BY x.id DESC" : "AND x.review = 'waiting' ORDER BY x.id"} LIMIT 100`).bind(t.id, courseId, t.isAdmin ? 1 : 0).all<Row>();
      return json({ answers: results.map((r) => ({ ...r, criteria: list(r.criteria) })) });
    }
    const { results } = await db.prepare(`SELECT c.id, c.lab, c.code, c.category, c.difficulty, c.title, x.result_ok AS resultOk, x.review FROM lab_challenges c
      LEFT JOIN lab_answers x ON x.id = (SELECT MAX(y.id) FROM lab_answers y WHERE y.challenge_id = c.id AND y.user_id = ?2) WHERE c.course_id = ?1 ORDER BY c.lab, c.position, c.id`).bind(courseId, user?.id ?? 0).all<Row>();
    return json({ role: t ? "staff" : "student", challenges: results });
  } catch (error) { console.error("Labs error", error); return fail("Something went wrong. Please try again.", 500); }
}
