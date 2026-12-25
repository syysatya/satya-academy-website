// AI class analysis (step 2). Made to be ready as soon as the class ends:
//   1. Each class_audio piece is transcribed (Whisper) as it arrives during class (transcribePiece, from the class board).
//   2. When the teacher leaves at the end, or opens the glimpse, finishClass() joins the pieces in time order into one
//      transcript with speaker names, counts talk time, and asks the language model for the analysis -> class_analysis
//      (status 'pending'). Speech after that (a class that ran over) makes it again, until the teacher has approved it.
//   3. The 5-minute timer (classAiQueue) is the safety net for anything missed, e.g. when the free Workers AI daily
//      allowance ran out: the rest simply waits for the next day.
// Parents see the summary only after the teacher approves it; possible violations are for the admin to review first.
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";

type Row = Record<string, unknown>;
const STT_MODEL = "@cf/openai/whisper-large-v3-turbo";
const LLM_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const PIECES_PER_RUN = 20;

function base64(buf: ArrayBuffer) {
  const b = new Uint8Array(buf); let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}
// Workers AI says so when today's free allowance is used up; then stop and try again on a later run.
const outOfAllowance = (e: unknown) => /4006|daily free|allocation/i.test(String((e as Error)?.message || e));
const mmss = (ms: number) => `${String(Math.floor(ms / 60000)).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

// One piece -> text. "stop" = today's free allowance is used up (the piece stays 'new' for a later run).
async function transcribeOne(env: Env, p: Row): Promise<"done" | "error" | "stop"> {
  const obj = await env.FILES.get(String(p.r2_key));
  if (!obj) { await env.DB.prepare("UPDATE class_audio SET status = 'error' WHERE id = ?").bind(p.id).run(); return "error"; }
  try {
    const r = await env.AI!.run(STT_MODEL as any, { audio: base64(await obj.arrayBuffer()), language: "en", vad_filter: true } as any) as { text?: string };
    await env.DB.prepare("UPDATE class_audio SET status = 'done', transcript = ? WHERE id = ?").bind(String(r.text || "").trim().slice(0, 8000), p.id).run();
    return "done";
  } catch (e) {
    console.error("Transcription failed", p.id, e);
    if (outOfAllowance(e)) return "stop";
    await env.DB.prepare("UPDATE class_audio SET tries = tries + 1, status = CASE WHEN tries + 1 >= 3 THEN 'error' ELSE 'new' END WHERE id = ? AND status = 'new'").bind(p.id).run();
    return "error";
  }
}
// During class: a piece that was just uploaded.
export async function transcribePiece(env: Env, key: string) {
  if (!env.AI) return;
  const p = await env.DB.prepare("SELECT id, r2_key FROM class_audio WHERE r2_key = ? AND status = 'new'").bind(key).first<Row>();
  if (p) await transcribeOne(env, p);
}
// The timer: pieces the live step missed (anything newer than 2 minutes is still being done live).
export async function transcribePieces(env: Env): Promise<number> {
  if (!env.AI) return 0;
  const { results } = await env.DB.prepare("SELECT id, r2_key FROM class_audio WHERE status = 'new' AND created_at < datetime('now', '-2 minutes') ORDER BY id LIMIT ?").bind(PIECES_PER_RUN).all<Row>();
  let done = 0;
  for (const p of results) { const r = await transcribeOne(env, p); if (r === "stop") break; if (r === "done") done++; }
  return done;
}

const SYSTEM = `You review one online maths tutoring class from its transcript. Lines are "[mm:ss] Teacher|Student (name): words".
The transcript comes from speech recognition, so expect small errors in spoken maths. Base everything only on the transcript; never invent scores or facts.
Reply with JSON only, no other text, with these keys:
"summary": 3-5 warm, plain sentences for the student and parents: what was learned, how the student did, one thing to practise. Use the student's first name.
"topics": the maths topics covered, comma-separated, short.
"strengths": 1-4 short points the student did well.
"weaknesses": 1-4 short points the student found hard or got wrong (kind wording).
"recommendations": 1-4 short next steps for the student.
"homework": homework the teacher gave, or "" if none was mentioned.
"engagement": "high", "medium" or "low", then " - " and one short reason.
"teacherFeedback": for the teacher only, gentle and encouraging, never harsh: 1-2 things that went well and 1-2 friendly suggestions (e.g. let the student talk more, check understanding, recap at the end).
"possibleViolations": a list of {"rule": ..., "evidence": short quote with its [mm:ss]} ONLY for clear cases of these Satya Academy teacher rules: rude, harsh or discouraging words to the student; sharing personal phone numbers or social media, or asking to teach, meet or be paid outside Satya Academy; long off-topic personal chat; ending the class early; recording or sharing student information themselves; unsafe or inappropriate content. Otherwise [].
If more than one student name appears, it is a group class and every family reads the same notes: write "summary", "strengths", "weaknesses", "recommendations", "homework" and "engagement" about the group as a whole and never name or single out a student there. Put anything about one named student only in "teacherFeedback".`;

// One analysis at a time per class: stats.busy holds when someone started. A claim older than this was cut off.
const CLAIM_MS = 90000;
// Not analysed yet, cut off half way, or more was said after a pending analysis (stats.lastId = the last piece it used).
const NEEDS = `(x.session_id IS NULL OR (x.status = 'pending' AND COALESCE(json_extract(x.stats, '$.busy'), 0) < ?1
  AND COALESCE(json_extract(x.stats, '$.lastId'), CASE WHEN json_extract(x.stats, '$.busy') IS NULL THEN 9e15 ELSE 0 END) < MAX(a.id)))`;

export async function analyseClasses(env: Env): Promise<number> {
  if (!env.AI) return 0;
  // A class is ready when it has pieces, none still waiting, and either it is past its end time with nothing new for
  // 2 minutes, or nothing new for 45 minutes. If today's free AI allowance runs out, the rest waits for a later run.
  // The newest 800 pieces are grouped first, on their own: joined directly, the database walked every piece ever recorded (every 5 minutes).
  const ready = await env.DB.prepare(`WITH recent AS MATERIALIZED (
      SELECT session_id, MAX(id) AS id, SUM(status = 'new') AS waiting, SUM(status = 'done') AS done, MAX(created_at) AS created_at
      FROM class_audio NOT INDEXED WHERE id > (SELECT COALESCE(MAX(id), 0) - 800 FROM class_audio) GROUP BY session_id)
    SELECT a.session_id FROM recent a LEFT JOIN class_analysis x ON x.session_id = a.session_id
    LEFT JOIN class_sessions s ON s.id = a.session_id
    GROUP BY a.session_id
    HAVING MAX(a.waiting) = 0 AND MAX(a.done) > 0 AND ${NEEDS}
      AND (MAX(a.created_at) < datetime('now', '-45 minutes')
        OR (MAX(a.created_at) < datetime('now', '-2 minutes') AND MAX(s.end_at) < strftime('%Y-%m-%dT%H:%M:%fZ', 'now')))
    ORDER BY MAX(a.created_at) LIMIT 1`).bind(Date.now() - CLAIM_MS).first<{ session_id: number }>();
  return ready && await analyseClass(env, ready.session_id) === "ready" ? 1 : 0;
}

// The class is over (the teacher left, or opened the glimpse): finish the transcript and make the analysis now.
//   ready = there is an analysis · working = another request is making it · none = nothing was recorded
//   live = the class is still going on · later = the AI is busy or over today's free allowance (the timer tries again)
export type AiState = "ready" | "working" | "none" | "live" | "later";
export async function finishClass(env: Env, sid: number, endAt: string, graceMs = 0): Promise<AiState> {
  if (!env.AI) return "none";
  const a = await env.DB.prepare(`SELECT COUNT(*) AS n, MAX(started_at) AS last FROM class_audio WHERE session_id = ?`).bind(sid).first<{ n: number; last: string }>().catch(() => null);
  if (!a?.n) return "none";
  // Before the end time it only counts as over when nobody has spoken for 3 minutes (a class that finished early).
  if (Date.now() < Date.parse(endAt) - graceMs && Date.now() - Date.parse(a.last) < 180000) return "live";
  for (let pass = 0; pass < 3; pass++) {
    const { results } = await env.DB.prepare("SELECT id, r2_key FROM class_audio WHERE session_id = ? AND status = 'new' ORDER BY id LIMIT 60").bind(sid).all<Row>();
    if (!results.length) break;
    for (let i = 0; i < results.length; i += 5) {
      const r = await Promise.all(results.slice(i, i + 5).map((p) => transcribeOne(env, p)));
      if (r.includes("stop")) return "later";
    }
  }
  const c = await env.DB.prepare(`SELECT SUM(a.status = 'new') AS waiting, SUM(a.status = 'done') AS done, x.analysis, json_extract(x.stats, '$.busy') AS busy, ${NEEDS} AS needs
    FROM class_audio a LEFT JOIN class_analysis x ON x.session_id = a.session_id WHERE a.session_id = ?2`).bind(Date.now() - CLAIM_MS, sid).first<Row>();
  if (!c || (!c.waiting && !c.done)) return "none";
  if (c.waiting) return "later";
  if (!c.needs) return c.busy ? "working" : c.analysis === "{}" ? "none" : "ready";
  return analyseClass(env, sid);
}

async function analyseClass(env: Env, sid: number): Promise<AiState> {
  // Claim it, so the teacher leaving, the glimpse and the timer don't all ask the AI for the same class.
  const now = Date.now();
  await env.DB.prepare("INSERT OR IGNORE INTO class_analysis (session_id, transcript) VALUES (?, '')").bind(sid).run();
  const claim = await env.DB.prepare("UPDATE class_analysis SET stats = json_set(stats, '$.busy', ?1) WHERE session_id = ?2 AND status = 'pending' AND COALESCE(json_extract(stats, '$.busy'), 0) < ?3")
    .bind(now, sid, now - CLAIM_MS).run();
  if (!claim.meta.changes) return "working";
  const release = async () => {
    await env.DB.prepare("DELETE FROM class_analysis WHERE session_id = ? AND analysis = '{}'").bind(sid).run();
    await env.DB.prepare("UPDATE class_analysis SET stats = json_remove(stats, '$.busy') WHERE session_id = ?").bind(sid).run();
  };
  const save = (tr: string, stats: Row, analysis: Row) => env.DB.prepare("UPDATE class_analysis SET transcript = ?, stats = ?, analysis = ? WHERE session_id = ? AND status = 'pending'")
    .bind(tr, JSON.stringify(stats), JSON.stringify(analysis), sid).run();
  const { results } = await env.DB.prepare(`SELECT id, speaker, speaker_name, started_at, duration_ms, transcript FROM class_audio
    WHERE session_id = ? AND status = 'done' ORDER BY started_at`).bind(sid).all<Row>();
  if (!results.length) { await release(); return "none"; }
  const t0 = Date.parse(String(results[0].started_at)), talk: Record<string, number> = {};
  const lines: string[] = [];
  for (const r of results) {
    const who = r.speaker === "teacher" ? "Teacher" : "Student", key = `${who} (${r.speaker_name})`;
    talk[key] = (talk[key] || 0) + Number(r.duration_ms || 0);
    const text = String(r.transcript || "").trim();
    if (text) lines.push(`[${mmss(Date.parse(String(r.started_at)) - t0)}] ${key}: ${text}`);
  }
  const last = results[results.length - 1];
  const stats = { lastId: Math.max(...results.map((x) => Number(x.id))), talkMs: talk, firstSpeech: results[0].started_at, lastSpeech: new Date(Date.parse(String(last.started_at)) + Number(last.duration_ms || 0)).toISOString() };
  let tr = lines.join("\n");
  if (!tr) { // only silence or noise: keep a record so it isn't tried again
    await save("", stats, {});
    return "none";
  }
  const forAi = tr.length > 45000 ? tr.slice(0, 22000) + "\n…\n" + tr.slice(-22000) : tr;
  try {
    const r = await env.AI!.run(LLM_MODEL as any, { messages: [{ role: "system", content: SYSTEM }, { role: "user", content: "Transcript:\n" + forAi }], max_tokens: 1200 } as any) as { response?: unknown };
    const raw = typeof r.response === "string" ? r.response : JSON.stringify(r.response || {});
    const m = raw.match(/\{[\s\S]*\}/);
    let o: Row; try { o = m ? JSON.parse(m[0]) : {}; } catch { o = {}; }
    if (!o.summary) throw new Error("no summary in AI reply");
    await save(tr, stats, o);
    return "ready";
  } catch (e) {
    console.error("Class analysis failed", sid, e);
    await release();
    return "later"; // tried again on a later run
  }
}

export async function classAiQueue(env: Env) {
  const ok = await env.DB.prepare("SELECT 1 FROM sqlite_master WHERE name = 'class_analysis'").first().catch(() => null);
  if (!ok) return;
  await transcribePieces(env);
  await analyseClasses(env);
}

const parse = (v: unknown) => { try { return JSON.parse(String(v || "{}")); } catch { return {}; } };

// For the teacher's glimpse form: the analysis without the possible violations (those go to the admin first).
export async function teacherAnalysis(env: Env, sessionId: number) {
  const r = await env.DB.prepare("SELECT stats, analysis, status FROM class_analysis WHERE session_id = ?").bind(sessionId).first<Row>().catch(() => null);
  if (!r) return null;
  const { possibleViolations: _v, ...analysis } = parse(r.analysis);
  return { stats: parse(r.stats), analysis, status: r.status };
}

// Admin → Class AI tab.
//   GET  /api/admin/classai             latest analysed classes
//   GET  /api/admin/classai/<id>        one class: analysis and full transcript
//   POST /api/admin/classai/<id>        { action: "reviewed" } or { action: "send", note } (a bell note to the class's teacher)
export async function handleClassAi(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname;
  if (!p.startsWith("/api/admin/classai")) return null;
  const user = await currentUser(request, env);
  if (!user) return fail("Please log in.", 401, "login_required");
  if (user.role !== "admin") return fail("Admin only.", 403);
  const ok = await env.DB.prepare("SELECT 1 FROM sqlite_master WHERE name = 'class_analysis'").first().catch(() => null);
  if (!ok) return fail("Not set up yet: run cloudflare/migrations/0050_class_recordings.sql in the D1 console.", 503);
  const SEL = `SELECT x.session_id AS id, x.stats, x.analysis, x.status, x.approved_at AS approvedAt, x.admin_reviewed_at AS reviewedAt,
      x.violation_sent_at AS sentAt, x.created_at AS createdAt, s.title, s.start_at AS startAt, t.id AS teacherId, t.display_name AS teacher,
      (SELECT GROUP_CONCAT(u.display_name, ', ') FROM calendar_students st JOIN users u ON u.id = st.user_id WHERE st.calendar_id = s.calendar_id) AS students
    FROM class_analysis x LEFT JOIN class_sessions s ON s.id = x.session_id LEFT JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id
    LEFT JOIN teachers t ON t.id = cs.teacher_id`;
  const shape = (r: Row) => { const a = parse(r.analysis); return { ...r, stats: parse(r.stats), analysis: a,
    violations: Array.isArray(a.possibleViolations) ? a.possibleViolations.length : 0, title: r.title || "Demo / trial class" }; };
  try {
    if (request.method === "GET" && p === "/api/admin/classai") {
      const [list, waiting] = await Promise.all([
        env.DB.prepare(SEL + " WHERE x.analysis <> '{}' OR json_extract(x.stats, '$.busy') IS NULL ORDER BY x.created_at DESC LIMIT 60").all<Row>(),
        env.DB.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(duration_ms), 0) AS ms FROM class_audio WHERE status = 'new'").first<Row>(),
      ]);
      return json({ classes: list.results.map(shape), waiting });
    }
    const m = p.match(/^\/api\/admin\/classai\/(\d+)$/);
    if (!m) return fail("Not found.", 404);
    const r = await env.DB.prepare(SEL + " WHERE x.session_id = ?").bind(Number(m[1])).first<Row>();
    if (!r) return fail("Not found.", 404);
    if (request.method === "GET") {
      const tr = await env.DB.prepare("SELECT transcript FROM class_analysis WHERE session_id = ?").bind(r.id).first<{ transcript: string }>();
      return json({ ...shape(r), transcript: tr?.transcript || "" });
    }
    if (request.method !== "POST") return fail("Not found.", 404);
    const b = await readJson(request);
    if (b.action === "reviewed") {
      await env.DB.prepare("UPDATE class_analysis SET admin_reviewed_at = datetime('now') WHERE session_id = ?").bind(r.id).run();
      return json({ ok: true });
    }
    if (b.action === "send") {
      const note = text(b.note, 2000);
      if (!note) return fail("Write the note for the teacher first.");
      if (!r.teacherId) return fail("This class has no assigned teacher to send to.");
      await env.DB.prepare("INSERT INTO teacher_notifications (teacher_id, title, body, link) VALUES (?, ?, ?, ?)")
        .bind(r.teacherId, `Note from the admin about your class (${String(r.startAt || "").slice(0, 10)})`, note, "/teach#/glimpse").run();
      await env.DB.prepare("UPDATE class_analysis SET violation_sent_at = datetime('now'), admin_reviewed_at = COALESCE(admin_reviewed_at, datetime('now')) WHERE session_id = ?").bind(r.id).run();
      return json({ ok: true });
    }
    return fail("Unknown action.");
  } catch (e) {
    console.error("Class AI admin error", e);
    return fail("Something went wrong. Please try again.", 500);
  }
}
