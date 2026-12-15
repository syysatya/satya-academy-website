// AI class analysis (step 2). Runs with the 5-minute timer, a few pieces at a time, so the free Workers AI daily
// allowance is shared out: when it runs out, the rest simply waits for the next day.
//   1. Transcribe new class_audio pieces (Whisper).
//   2. When a class has gone quiet (nothing new for 45 minutes), join its pieces in time order into one transcript with
//      speaker names, count talk time, and ask the language model for the analysis -> class_analysis (status 'pending').
// Parents see the summary only after the teacher approves it; possible violations are for the admin to review first.
import type { Env } from "./worker";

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

export async function transcribePieces(env: Env): Promise<number> {
  if (!env.AI) return 0;
  const { results } = await env.DB.prepare("SELECT id, r2_key FROM class_audio WHERE status = 'new' ORDER BY id LIMIT ?").bind(PIECES_PER_RUN).all<Row>();
  let done = 0;
  for (const p of results) {
    const obj = await env.FILES.get(String(p.r2_key));
    if (!obj) { await env.DB.prepare("UPDATE class_audio SET status = 'error' WHERE id = ?").bind(p.id).run(); continue; }
    try {
      const r = await env.AI.run(STT_MODEL as any, { audio: base64(await obj.arrayBuffer()), language: "en", vad_filter: true } as any) as { text?: string };
      await env.DB.prepare("UPDATE class_audio SET status = 'done', transcript = ? WHERE id = ?").bind(String(r.text || "").trim().slice(0, 8000), p.id).run();
      done++;
    } catch (e) {
      console.error("Transcription failed", p.id, e);
      if (outOfAllowance(e)) break;
      await env.DB.prepare("UPDATE class_audio SET tries = tries + 1, status = CASE WHEN tries + 1 >= 3 THEN 'error' ELSE 'new' END WHERE id = ?").bind(p.id).run();
    }
  }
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
"possibleViolations": a list of {"rule": ..., "evidence": short quote with its [mm:ss]} ONLY for clear cases of these Satya Academy teacher rules: rude, harsh or discouraging words to the student; sharing personal phone numbers or social media, or asking to teach, meet or be paid outside Satya Academy; long off-topic personal chat; ending the class early; recording or sharing student information themselves; unsafe or inappropriate content. Otherwise [].`;

export async function analyseClasses(env: Env): Promise<number> {
  if (!env.AI) return 0;
  // A class is ready when it has pieces, none still waiting, and nothing new for 45 minutes.
  const ready = await env.DB.prepare(`SELECT a.session_id FROM class_audio a LEFT JOIN class_analysis x ON x.session_id = a.session_id
    WHERE x.session_id IS NULL GROUP BY a.session_id
    HAVING SUM(a.status = 'new') = 0 AND SUM(a.status = 'done') > 0 AND MAX(a.created_at) < datetime('now', '-45 minutes') LIMIT 1`).first<{ session_id: number }>();
  if (!ready) return 0;
  const sid = ready.session_id;
  const { results } = await env.DB.prepare(`SELECT speaker, speaker_name, started_at, duration_ms, transcript FROM class_audio
    WHERE session_id = ? AND status = 'done' ORDER BY started_at`).bind(sid).all<Row>();
  const t0 = Date.parse(String(results[0].started_at)), talk: Record<string, number> = {};
  const lines: string[] = [];
  for (const r of results) {
    const who = r.speaker === "teacher" ? "Teacher" : "Student", key = `${who} (${r.speaker_name})`;
    talk[key] = (talk[key] || 0) + Number(r.duration_ms || 0);
    const text = String(r.transcript || "").trim();
    if (text) lines.push(`[${mmss(Date.parse(String(r.started_at)) - t0)}] ${key}: ${text}`);
  }
  const last = results[results.length - 1];
  const stats = { talkMs: talk, firstSpeech: results[0].started_at, lastSpeech: new Date(Date.parse(String(last.started_at)) + Number(last.duration_ms || 0)).toISOString() };
  let tr = lines.join("\n");
  if (!tr) { // only silence or noise: keep a record so it isn't tried again
    await env.DB.prepare("INSERT INTO class_analysis (session_id, transcript, stats, analysis) VALUES (?, '', ?, '{}')").bind(sid, JSON.stringify(stats)).run();
    return 1;
  }
  const forAi = tr.length > 45000 ? tr.slice(0, 22000) + "\n…\n" + tr.slice(-22000) : tr;
  try {
    const r = await env.AI.run(LLM_MODEL as any, { messages: [{ role: "system", content: SYSTEM }, { role: "user", content: "Transcript:\n" + forAi }], max_tokens: 1200 } as any) as { response?: unknown };
    const raw = typeof r.response === "string" ? r.response : JSON.stringify(r.response || {});
    const m = raw.match(/\{[\s\S]*\}/);
    let o: Row; try { o = m ? JSON.parse(m[0]) : {}; } catch { o = {}; }
    if (!o.summary) throw new Error("no summary in AI reply");
    await env.DB.prepare("INSERT INTO class_analysis (session_id, transcript, stats, analysis) VALUES (?, ?, ?, ?)")
      .bind(sid, tr, JSON.stringify(stats), JSON.stringify(o)).run();
    return 1;
  } catch (e) {
    console.error("Class analysis failed", sid, e);
    return 0; // tried again on a later run
  }
}

export async function classAiQueue(env: Env) {
  const ok = await env.DB.prepare("SELECT 1 FROM sqlite_master WHERE name = 'class_analysis'").first().catch(() => null);
  if (!ok) return;
  await transcribePieces(env);
  await analyseClasses(env);
}
