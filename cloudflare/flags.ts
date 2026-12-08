// Question flags. Students: POST /api/flags (logged in). Teacher: /api/admin/bank/flags* (see bank.ts).
// Table: cloudflare/migrations/0011_question_flags.sql.
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text } from "./platform";
import { questionCode, type Row } from "./bank-rules";

export const FLAG_REASONS = ["wrong-answer", "mistake", "unclear", "explanation", "display", "other"] as const;
export const FLAG_CONTEXTS = ["lesson", "practice", "quiz"] as const;
export const MAX_FLAGS_PER_DAY = 30;
type Db = D1Database;

export async function handleFlags(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/api/flags") return null;
  if (request.method !== "POST") return fail("Not found.", 404);
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  try {
    const user = await currentUser(request, env);
    if (!user) return fail("Please log in to flag a question.", 401, "login_required");
    return await saveFlag(env.DB, user.id, await readJson(request));
  } catch (error) {
    console.error("Flag error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// Finds the question the student saw, its bank twin and its text.
async function findQuestion(db: Db, context: string, id: number): Promise<{ questionId: number | null; stem: string } | null> {
  if (context === "lesson") {
    const q = await db.prepare(`SELECT l.stem, b.id AS bankId FROM lesson_questions l
      LEFT JOIN bank_questions b ON b.legacy_lesson_question_id = l.id WHERE l.id = ?`).bind(id).first<{ stem: string; bankId: number | null }>();
    return q ? { questionId: q.bankId, stem: q.stem } : null;
  }
  if (context === "practice") {
    const q = await db.prepare(`SELECT p.stem, b.id AS bankId FROM practice_questions p
      LEFT JOIN bank_questions b ON b.legacy_practice_question_id = p.id WHERE p.id = ?`).bind(id).first<{ stem: string; bankId: number | null }>();
    return q ? { questionId: q.bankId, stem: q.stem } : null;
  }
  const q = await db.prepare("SELECT id, stem FROM bank_questions WHERE id = ? AND status <> 'retired'").bind(id).first<{ id: number; stem: string }>();
  return q ? { questionId: q.id, stem: q.stem } : null;
}

async function saveFlag(db: Db, userId: number, b: Row) {
  const context = text(b.context, 10), id = int(b.questionId), reason = text(b.reason, 20), note = text(b.note, 500);
  if (!(FLAG_CONTEXTS as readonly string[]).includes(context) || !id) return fail("Which question is this about?");
  if (!(FLAG_REASONS as readonly string[]).includes(reason)) return fail("Choose what is wrong with the question.");
  if (reason === "other" && !note) return fail("Please add a short note saying what is wrong.");
  const q = await findQuestion(db, context, id);
  if (!q) return fail("That question was not found. It may have just been changed; reload the page.", 404);
  const recent = await db.prepare("SELECT COUNT(*) AS n FROM bank_question_flags WHERE user_id = ? AND created_at > datetime('now', '-1 day')")
    .bind(userId).first<{ n: number }>();
  const existing = await db.prepare("SELECT id FROM bank_question_flags WHERE user_id = ? AND context = ? AND source_question_id = ? AND status = 'open'")
    .bind(userId, context, id).first<{ id: number }>();
  if (existing) {
    await db.prepare("UPDATE bank_question_flags SET reason = ?, note = ?, updated_at = datetime('now') WHERE id = ?").bind(reason, note, existing.id).run();
    return json({ ok: true, updated: true });
  }
  if ((recent?.n ?? 0) >= MAX_FLAGS_PER_DAY) return fail("You have flagged a lot of questions today. Thank you! Please try again tomorrow.", 429);
  await db.prepare(`INSERT INTO bank_question_flags (user_id, context, source_question_id, question_id, stem_snapshot, reason, note)
    VALUES (?, ?, ?, ?, ?, ?, ?)`).bind(userId, context, id, q.questionId, q.stem.slice(0, 2000), reason, note).run();
  return json({ ok: true, updated: false }, 201);
}

// ---------- teacher ----------
export async function listFlags(db: Db, url: URL) {
  const status = text(url.searchParams.get("status"), 12) || "open";
  const where: string[] = [], args: unknown[] = [];
  if (status !== "all") { where.push("f.status = ?"); args.push(status); }
  const qid = int(url.searchParams.get("question"));
  if (qid) { where.push("f.question_id = ?"); args.push(qid); }
  const { results } = await db.prepare(`SELECT f.id, f.context, f.source_question_id AS sourceQuestionId, f.question_id AS questionId, f.stem_snapshot AS stem,
      f.reason, f.note, f.status, f.created_at AS createdAt, f.updated_at AS updatedAt, f.resolved_at AS resolvedAt,
      u.display_name AS student, u.username, q.status AS questionStatus, s.title AS skill, c.title AS course
    FROM bank_question_flags f JOIN users u ON u.id = f.user_id
    LEFT JOIN bank_questions q ON q.id = f.question_id LEFT JOIN bank_skills s ON s.id = q.skill_id LEFT JOIN courses c ON c.id = s.course_id
    ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY f.created_at DESC, f.id DESC LIMIT 200`).bind(...args).all<Row>();
  const counts = await db.prepare("SELECT status, COUNT(*) AS n FROM bank_question_flags GROUP BY status").all<{ status: string; n: number }>();
  return {
    flags: results.map((f) => ({ ...f, code: f.questionId ? questionCode(Number(f.questionId)) : null })),
    counts: Object.fromEntries(counts.results.map((c) => [c.status, c.n])),
  };
}

export async function setFlagStatus(db: Db, id: number, status: string, teacherId: number) {
  if (!["open", "fixed", "dismissed"].includes(status)) return fail("Status must be open, fixed or dismissed.");
  try {
    const r = await db.prepare(`UPDATE bank_question_flags SET status = ?1, resolved_by = CASE WHEN ?1 = 'open' THEN NULL ELSE ?2 END,
        resolved_at = CASE WHEN ?1 = 'open' THEN '' ELSE datetime('now') END, updated_at = datetime('now') WHERE id = ?3`).bind(status, teacherId, id).run();
    if (!r.meta.changes) return fail("Flag not found.", 404);
  } catch (e) {
    if (String(e).includes("UNIQUE")) return fail("This student has a newer open flag on the same question.", 409);
    throw e;
  }
  return json({ ok: true });
}
