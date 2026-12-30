// Digital SAT Math on the course page (rules: cloudflare/sat-mock.ts). Students need the course open to them, as for its lessons.
//   GET  /api/sat/courses/<id>        progress, recommendations, tests
//   POST /api/sat/courses/<id>/test   start a practice test, or go on with the open one
import type { Env } from "./worker";
import { currentUser, fail, json } from "./platform";
import { courseFor } from "./learn";
import { BLUEPRINT, candidates, config, MODULE, pickModule, SAT_COURSE, satInsights, type Sat } from "./sat-mock";

export async function handleSat(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), m = url.pathname.match(/^\/api\/sat\/courses\/(\d+)(\/test)?$/);
  if (!m) return null;
  const user = await currentUser(request, env), db = env.DB;
  if (!user) return fail("Please log in.", 401, "login_required");
  if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");
  const course = await courseFor(db, user, Number(m[1]));
  if (!course || course.title !== SAT_COURSE) return fail("Course not found.", 404);
  const courseId = Number(course.id);
  if (!m[2]) {
    if (request.method !== "GET") return fail("Method not allowed.", 405);
    const [insights, cands, cfg] = await Promise.all([satInsights(db, user.id, courseId), candidates(db, user.id, courseId), config(db)]);
    const enough = pickModule(cands, BLUEPRINT.m1).length === MODULE && cands.length >= 2 * MODULE;
    return json({ ...insights, test: { ready: enough, minutes: cfg.minutes, perModule: MODULE, pool: cands.length, fresh: cands.filter((c) => !c.seen).length } });
  }
  if (request.method !== "POST") return fail("Method not allowed.", 405);
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  const open = await db.prepare("SELECT id FROM bank_quizzes WHERE user_id = ? AND course_id = ? AND status = 'open' AND json_extract(settings, '$.sat.stage') IS NOT NULL ORDER BY id DESC LIMIT 1").bind(user.id, courseId).first<{ id: number }>();
  if (open) return json({ id: open.id, resumed: true });
  const cands = await candidates(db, user.id, courseId), cfg = await config(db), m1 = pickModule(cands, BLUEPRINT.m1);
  if (m1.length < MODULE || cands.length < 2 * MODULE) return fail("There are not enough test questions in this course yet.", 409);
  const count = (await db.prepare("SELECT COUNT(*) AS n FROM bank_quizzes WHERE user_id = ? AND course_id = ? AND json_extract(settings, '$.sat.stage') IS NOT NULL").bind(user.id, courseId).first<{ n: number }>())?.n ?? 0;
  const sat: Sat = { stage: "m1", m1, m2: [], ...cfg, route: "", m1Right: null, m2Start: 0 };
  const r = await db.prepare(`INSERT INTO bank_quizzes (user_id, course_id, title, mode, settings, question_ids, time_limit_minutes, max_score, created_by) VALUES (?, ?, ?, 'midterm', ?, ?, ?, ?, ?)`)
    .bind(user.id, courseId, `Digital SAT Math practice test ${count + 1}`, JSON.stringify({ sat }), JSON.stringify(m1), 2 * cfg.minutes, 2 * MODULE, user.id).run();
  return json({ id: Number(r.meta.last_row_id) }, 201);
}
