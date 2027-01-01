// Live class board: one shared whiteboard per class for the teacher and the class's students.
//   GET /api/classboard/<sessionId>      class details and what this person may do   (teacher, or a student of that class)
//   GET /api/classboard/<sessionId>/ws   the live connection                          (WebSocket)
//   POST /api/classboard/<sessionId>/av  class audio/video (live-av.ts)
//   POST /api/classboard/<sessionId>/finish   the teacher left the class: make the AI glimpse now
//   POST /api/classboard/<sessionId>/rec      one piece (a stretch of speaking) of this person's own mic audio (?start=<ms>&dur=<ms>) -> R2 + class_audio
//   POST /api/classboard/<sessionId>/consent  a student agrees to audio recording (once, for all classes)
//   POST /api/classboard/<sessionId>/feedback after class: the thank-you note's rating and suggestions (class_feedback)
// Each board is one Durable Object ("ClassBoard") named "class-<sessionId>". Message rules: board-logic.ts.
import { DurableObject } from "cloudflare:workers";
import type { Env } from "./worker";
import { currentUser, fail, json, type User, sha256Hex } from "./platform";
import { currentTeacher } from "./teachers";
import { scoreLessonQuiz } from "./learn";
import { DEMO_BOARD, demoFor, demoGuest, demoKey } from "./trials";
import { liveAv } from "./live-av";
import { roomHostId } from "./rooms";
import { recordJoin, recordLeave } from "./attendance";
import { praiseList, teacherOfClass } from "./teacher-feedback";
import { videoInfo } from "./class-video";
import { optionsFor } from "./class-options";
import { finishClass, transcribePiece } from "./class-ai";
import { classLinkKey } from "./session-links";
import { annMessage, joinSnaps, type Snap, canChat, canDraw, permsOf, type Ann, avMessage, netMessage, chatMessage, CHAT_KEEP, type ChatMsg, boardMessage, newMeta, studentWritable, type BoardMeta, type BoardTag, type Stroke, type Out } from "./board-logic";

type Row = Record<string, unknown>;
// per: seconds for each question (0 = no limit); at: when each question was opened (instructor-paced: for the class; own pace: per student); more: extra seconds given.
interface SetPlayer { name: string; p: Record<number, number>; sub?: boolean; at?: Record<number, number> }
// lesson: a topic's quiz from a course (full = every question, so it counts as a try at that topic; saved = whose result is stored).
interface LiveSet { title: string; lesson?: number; full?: boolean; saved?: number[]; qs: { id: number; stem: string; choices: string[]; correct: number; ex?: string }[]; mode: "inst" | "self"; feedback: boolean; lb: boolean; cur: number; shown: number[]; ended: boolean; ans: Record<number, SetPlayer>; tp?: Record<number, number>; tsub?: boolean; rid?: string; per?: number; at?: Record<number, number>; more?: Record<number, number> }
interface LiveQuiz { q: { stem: string; choices: string[]; correct: number | null; qid: number }; ans: { id: number; name: string; i: number }[]; open: boolean; saved?: boolean }
const INIT_CHUNK = 400; // strokes per message when someone joins
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // a piece is at most ~90 seconds of voice (well under 1 MB)
const AUDIO_TYPES: Record<string, string> = { "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "m4a" };

// Whiteboard study rooms (Math Tools → Whiteboard → Start a room): the room's code comes from tool_rooms (rooms.ts);
// the host (and the admin) get the teacher's controls; everyone in the room draws. Board name "room-<code>".
async function boardRoom(request: Request, env: Env, code: string, url: URL) {
  try {
    // Students and the admin log in as users; other teachers have their own login (negative id, as on class boards).
    let user: { id: number; display_name: string; role: string } | null = await currentUser(request, env);
    if (!user) { const t = await currentTeacher(request, env); if (t) user = { id: -t.id, display_name: t.display_name, role: "teacher" }; }
    if (!user) return fail("Please log in to join the room.", 401, "login_required");
    const row = await env.DB.prepare(`SELECT host_user_id, host_teacher_id FROM tool_rooms WHERE code = ? AND status = 'open' AND expires_at > datetime('now') AND tool_path = '/tools/geometry/whiteboard'`)
      .bind(code).first<{ host_user_id: number; host_teacher_id: number | null }>();
    if (!row) return fail("No open whiteboard room with that code.", 404, "no_room");
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") return fail("Expected a live connection.", 426);
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
    const tag: BoardTag = { id: user.id, name: user.display_name, teacher: user.role === "admin" || user.id === roomHostId(row), writable: true };
    return env.BOARDS.get(env.BOARDS.idFromName("room-" + code)).fetch("https://board/ws?session=0", { headers: { Upgrade: "websocket", "X-SA-Board": JSON.stringify(tag) } });
  } catch (error) {
    console.error("Board room error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// Board pictures: any logged-in person (names are random and only appear on boards they can open),
// or a guest holding a valid no-login board link (?c=<board>&k=<key>[&u=<student>]).
async function boardGuestOk(env: Env, url: URL) {
  const c = Number(url.searchParams.get("c")) || 0, k = url.searchParams.get("k") || "", u = Number(url.searchParams.get("u")) || 0;
  if (!c || !k) return false;
  if (c >= DEMO_BOARD) return !!(await demoGuest(env, c, k));
  return !!u && k === await classLinkKey(env, c, u);
}
// Opening a course lesson in a class lets that class's people read it there, also in a course they are not enrolled in.
const lessonKey = async (env: Env, session: number, lesson: number) => (await sha256Hex(`class-lesson:${session}:${lesson}:${env.REALTIME_APP_SECRET || env.TURNSTILE_SECRET || ""}`)).slice(0, 20);
async function boardImage(request: Request, env: Env, name: string) {
  if (!(await currentUser(request, env)) && !(await currentTeacher(request, env)) && !(await boardGuestOk(env, new URL(request.url)))) return fail("Please log in.", 401);
  const obj = await env.FILES.get("boardimg/" + name);
  if (!obj) return fail("Not found.", 404);
  return new Response(obj.body, { headers: { "Content-Type": obj.httpMetadata?.contentType || "image/webp",
    "Cache-Control": "private, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}

async function sessionFor(env: Env, user: User, id: number) {
  const s = await env.DB.prepare(`SELECT s.id, s.title, s.start_at, s.end_at, s.gcal_status, s.meet_url, s.calendar_id FROM class_sessions s
    WHERE s.id = ? AND s.hidden = 0 AND s.gcal_status <> 'removed'`).bind(id).first<Row>();
  if (!s) return null;
  if (user.role === "admin") return s;
  const linked = await env.DB.prepare("SELECT 1 AS ok FROM calendar_students WHERE calendar_id = ? AND user_id = ?").bind(s.calendar_id, user.id).first();
  return linked ? s : null;
}

export async function handleClassBoard(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response | null> {
  const url = new URL(request.url);
  // Short student link to a class: /class/<id> opens its class board (the board asks to log in if needed).
  const short = url.pathname.match(/^\/class\/(\d+)$/);
  if (short && request.method === "GET") return Response.redirect(`${url.origin}/class-board?c=${short[1]}`, 302);
  const room = url.pathname.match(/^\/api\/boardroom\/([A-Z0-9]{6})\/ws$/);
  if (room) return await boardRoom(request, env, room[1], url);
  const img = url.pathname.match(/^\/api\/classboard\/img\/([0-9a-f-]{36}\.(?:webp|png|jpg))$/);
  if (img) return await boardImage(request, env, img[1]);
  const m = url.pathname.match(/^\/api\/classboard\/(\d+)(\/ws|\/snap|\/image|\/av|\/rec|\/consent|\/qbank|\/qsets|\/qcourses|\/invite|\/lessons|\/lesson|\/lesson-file|\/feedback|\/finish)?$/);
  if (!m) return null;
  if (request.method !== (m[2] === "/image" || m[2] === "/av" || m[2] === "/rec" || m[2] === "/consent" || m[2] === "/feedback" ? "POST" : "GET")) return fail("Not found.", 404);
  try {
    let user = await currentUser(request, env);
    let s: Row | null = null, teacher = false;
    const guestKey = url.searchParams.get("k") || "";
    // A valid demo link wins over any other (student/parent) login in the same browser; an admin login keeps the admin view.
    const guest = (!user || user.role !== "admin") && guestKey && Number(m[1]) >= DEMO_BOARD ? await demoGuest(env, Number(m[1]), guestKey) : null;
    // A student's invite link to a regular class (Admin -> Sessions): opens the board as that student without logging in.
    const linkUid = Number(url.searchParams.get("u")) || 0;
    if (!user && guestKey && linkUid && Number(m[1]) < DEMO_BOARD && guestKey === await classLinkKey(env, Number(m[1]), linkUid))
      user = await env.DB.prepare("SELECT id, username, display_name, role, 0 AS must_change_password FROM users WHERE id = ? AND role = 'student'").bind(linkUid).first<User>();
    if (guest) { // a demo student with the class board link (no login)
      s = guest.s;
      user = { id: -(2000000000 + Number(m[1]) - DEMO_BOARD), username: "", display_name: guest.name, role: "student", must_change_password: 0 } as User;
    } else if (!user) {
      // A teacher login (not the admin): only classes in calendars assigned to them. Their board id is negative.
      const t = await currentTeacher(request, env);
      if (!t) return fail("Please log in to open the class board.", 401, "login_required");
      s = Number(m[1]) >= DEMO_BOARD ? await demoFor(env, Number(m[1]), t.id, null) : await env.DB.prepare(`SELECT s.id, s.title, s.start_at, s.end_at, s.gcal_status, s.meet_url, s.calendar_id FROM class_sessions s
        JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id WHERE s.id = ? AND s.hidden = 0 AND s.gcal_status <> 'removed' AND cs.teacher_id = ?`)
        .bind(Number(m[1]), t.id).first<Row>();
      user = { id: -t.id, username: t.username || "", display_name: t.display_name, role: "admin", must_change_password: 0 } as User;
      teacher = true;
    } else {
      s = Number(m[1]) >= DEMO_BOARD ? await demoFor(env, Number(m[1]), null, user) : await sessionFor(env, user, Number(m[1]));
      teacher = user.role === "admin";
    }
    if (!s) return fail("That class was not found.", 404);
    const writable = teacher || studentWritable(String(s.start_at), String(s.end_at), String(s.gcal_status));
    if (m[2] === "/qsets") { // teacher: saved quizzes (made by a teacher or with the quiz builder) to run live
      if (!teacher) return fail("Teachers only.", 403);
      const r = await env.DB.prepare(`SELECT MAX(z.id) AS id, z.title, c.title AS course, z.question_ids AS qids, COUNT(*) AS uses FROM bank_quizzes z JOIN courses c ON c.id = z.course_id
        GROUP BY z.title, z.question_ids ORDER BY MAX(z.id) DESC LIMIT 60`).all<Row>();
      return json({ sets: r.results.map((x) => ({ id: x.id, title: x.title || "Quiz", course: x.course, count: (JSON.parse(String(x.qids || "[]")) as unknown[]).length })) });
    }
    if (m[2] === "/lessons") { // teacher: courses with lessons to open in the class; ?course=<id>: that course's lessons
      if (!teacher) return fail("Teachers only.", 403);
      const has = "l.published = 1 AND (l.content <> '' OR COALESCE(l.file_key, '') <> '')", cid = Number(url.searchParams.get("course")) || 0;
      if (cid) return json({ lessons: (await env.DB.prepare(`SELECT l.id, l.title, l.unit_title AS unit FROM lessons l WHERE l.course_id = ? AND ${has} ORDER BY l.position, l.id`).bind(cid).all<Row>()).results });
      return json({ courses: (await env.DB.prepare(`SELECT c.id, c.title, c.published, EXISTS (SELECT 1 FROM enrollments e JOIN calendar_students st ON st.user_id = e.user_id WHERE e.course_id = c.id AND st.calendar_id = ?1) AS mine
        FROM courses c WHERE COALESCE(c.archived_at, '') = '' AND EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND ${has}) ORDER BY mine DESC, c.published DESC, c.title`).bind(s.calendar_id || "").all<Row>()).results });
    }
    if (m[2] === "/lesson" || m[2] === "/lesson-file") { // one lesson's text. Students read it only with the key in the tab their teacher opened.
      const id = Number(url.searchParams.get("l")) || 0, key = await lessonKey(env, Number(s.id), id);
      if (!teacher && (m[2] === "/lesson-file" || url.searchParams.get("key") !== key)) return fail("Your teacher has not opened this lesson.", 403);
      const l = await env.DB.prepare(`SELECT l.id, l.title, l.unit_title AS unit, l.content, l.objectives, l.position, l.file_key AS fileKey, l.file_name AS fileName, l.video_url AS video, l.course_id AS courseId, c.title AS course,
        (SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id = l.id) AS questions FROM lessons l JOIN courses c ON c.id = l.course_id WHERE l.id = ? AND l.published = 1 AND COALESCE(c.archived_at, '') = ''`).bind(id).first<Row>();
      if (!l) return fail("That lesson was not found.", 404);
      if (m[2] === "/lesson-file") {
        const f = l.fileKey ? await env.FILES.get(String(l.fileKey)) : null;
        if (!f || f.httpMetadata?.contentType !== "application/pdf") return fail("This lesson has no PDF notes.", 404);
        return new Response(f.body, { headers: { "Content-Type": "application/pdf", "Content-Disposition": "attachment", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" } });
      }
      const { fileKey, position, ...rest } = l, near = async (op: string, dir: string) => (await env.DB.prepare(`SELECT id FROM lessons WHERE course_id = ?1 AND published = 1 AND (content <> '' OR COALESCE(file_key, '') <> '') AND (position ${op} ?2 OR (position = ?2 AND id ${op} ?3)) ORDER BY position ${dir}, id ${dir} LIMIT 1`).bind(l.courseId, position, id).first<Row>())?.id || 0;
      return json({ lesson: { ...rest, pdf: /\.pdf$/i.test(String(l.fileName || "")) && !!fileKey, ...(teacher ? { key, prev: await near("<", "DESC"), next: await near(">", "ASC") } : {}) } });
    }
    if (m[2] === "/invite") { // links to share from the class: the login link, plus no-login links (demo classes; for the admin, one per student)
      if (!teacher) return fail("Teachers only.", 403);
      const id = Number(s.id), admin = user.role === "admin" && user.id > 0;
      if (id >= DEMO_BOARD) {
        const d = await env.DB.prepare("SELECT id, student_name AS name, demo_at FROM trial_requests WHERE id = ?").bind(id - DEMO_BOARD).first<Row>();
        return json({ links: d ? [{ name: String(d.name || "Demo student"), note: "Demo class. Opens without logging in.", url: `${url.origin}/demo/${d.id}-${(await demoKey(env, Number(d.id), d.demo_at)).slice(0, 12)}` }] : [] });
      }
      const links = [{ name: "Class link", note: "For this class's students. They log in to join.", url: `${url.origin}/class/${id}` }];
      if (admin) {
        const st = s.calendar_id ? (await env.DB.prepare("SELECT u.id, u.display_name AS name FROM calendar_students st JOIN users u ON u.id = st.user_id AND u.active = 1 WHERE st.calendar_id = ? ORDER BY u.display_name").bind(s.calendar_id).all<Row>()).results : [];
        for (const x of st) links.push({ name: String(x.name), note: "Opens as this student, no login. Send it only to them.", url: `${url.origin}/class-board?c=${id}&u=${x.id}&k=${await classLinkKey(env, id, Number(x.id))}` });
        links.push({ name: "Teacher link", note: "The teacher logs in with their own account.", url: `${url.origin}/class-board?c=${id}&as=teacher` });
      }
      return json({ links });
    }
    if (m[2] === "/qcourses") { // teacher: courses with topic quizzes; ?course=<id>: that course's topics
      if (!teacher) return fail("Teachers only.", 403);
      const cid = Number(url.searchParams.get("course")) || 0;
      if (cid) {
        const r = await env.DB.prepare(`SELECT l.id, l.title, l.unit_title AS unit, COUNT(q.id) AS count FROM lessons l JOIN lesson_questions q ON q.lesson_id = l.id
          WHERE l.course_id = ? AND l.published = 1 GROUP BY l.id ORDER BY l.position, l.id`).bind(cid).all<Row>();
        return json({ topics: r.results });
      }
      const pupilsOf = s.calendar_id ? (await env.DB.prepare("SELECT u.id, u.display_name AS name FROM calendar_students st JOIN users u ON u.id = st.user_id AND u.active = 1 WHERE st.calendar_id = ? ORDER BY u.display_name").bind(s.calendar_id).all<Row>()).results : [];
      // The courses of this class's students come first.
      const r = await env.DB.prepare(`SELECT c.id, c.title, c.published, EXISTS (SELECT 1 FROM enrollments e JOIN calendar_students st ON st.user_id = e.user_id WHERE e.course_id = c.id AND st.calendar_id = ?1) AS mine
        FROM courses c WHERE COALESCE(c.archived_at, '') = '' AND EXISTS (SELECT 1 FROM lessons l JOIN lesson_questions q ON q.lesson_id = l.id WHERE l.course_id = c.id AND l.published = 1)
        ORDER BY mine DESC, c.published DESC, c.title`).bind(s.calendar_id || "").all<Row>();
      return json({ courses: r.results, students: pupilsOf });
    }
    if (m[2] === "/qbank") { // teacher: search multiple-choice questions to ask live
      if (!teacher) return fail("Teachers only.", 403);
      const q = "%" + (url.searchParams.get("q") || "").trim().slice(0, 80) + "%";
      const r = await env.DB.prepare(`SELECT q.id, q.stem, q.choices, q.correct_index AS correct, k.title AS skill, c.title AS course FROM bank_questions q
        JOIN bank_skills k ON k.id = q.skill_id JOIN courses c ON c.id = k.course_id
        WHERE q.type = 'mcq' AND q.tags NOT LIKE '%mock%' AND (q.stem LIKE ? OR k.title LIKE ? OR c.title LIKE ?) ORDER BY c.title, k.position, q.position LIMIT 25`).bind(q, q, q).all<Row>();
      return json({ questions: r.results.map((x) => ({ ...x, choices: JSON.parse(String(x.choices || "[]")) })) });
    }
    if (m[2] === "/av") {
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
      if (!writable) return fail("Video opens 30 minutes before class.", 403);
      return await liveAv(request, env, Number(s.id), user);
    }
    if (m[2] === "/feedback") {
      // After class everyone sees a thank-you note with an optional rating and suggestions; one answer per person per class.
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
      if (Date.parse(String(s.start_at)) > Date.now()) return fail("Feedback opens after the class.");
      const b = await request.json<Row>().catch(() => ({} as Row));
      const rating = Number(b.rating), text = typeof b.text === "string" ? b.text.trim().slice(0, 2000) : "";
      const praise = teacher ? [] : praiseList(b.praise);
      if (!(rating >= 1 && rating <= 5) && !text && !praise.length) return fail("Choose a rating or write a note.");
      // A student's feedback is about the teacher and goes to the admin first (share = 0; cloudflare/teacher-feedback.ts).
      const about = teacher ? null : await teacherOfClass(env.DB, Number(s.id), DEMO_BOARD);
      await env.DB.prepare(`INSERT INTO class_feedback (session_id, person_id, role, name, rating, text, teacher_id, praise) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
        ON CONFLICT (session_id, person_id) DO UPDATE SET rating = ?5, text = ?6, teacher_id = ?7, praise = ?8, share = 0, created_at = datetime('now')`)
        .bind(Number(s.id), user.id, teacher ? "teacher" : "student", user.display_name, rating >= 1 && rating <= 5 ? Math.round(rating) : null, text, about, JSON.stringify(praise)).run();
      return json({ ok: true });
    }
    // Recording: own voice only, after consent (demo guests tick the box on the board; the parent agreed on the trial form).
    const recordable = !/^training:/i.test(String(s.title || "")); // teacher training and meetings are never recorded
    // (If the recording tables are not in the database yet, nobody is recorded and the board still opens.)
    const agreed = async () => teacher || !!(await env.DB.prepare("SELECT 1 AS ok FROM recording_consent WHERE user_id = ?").bind(user!.id).first().catch(() => null));
    if (m[2] === "/consent") {
      if (teacher || !recordable) return json({ ok: true });
      await env.DB.prepare("INSERT OR IGNORE INTO recording_consent (user_id) VALUES (?)").bind(user.id).run();
      return json({ ok: true });
    }
    if (m[2] === "/rec") {
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
      if (!recordable || !writable) return fail("This class is not being recorded.", 403);
      if (!(await agreed())) return fail("Recording was not agreed.", 403);
      const type = (request.headers.get("Content-Type") || "").split(";")[0].trim(), ext = AUDIO_TYPES[type];
      if (!ext) return fail("Unsupported audio type.", 415);
      const start = Number(url.searchParams.get("start")), dur = Math.round(Number(url.searchParams.get("dur")) || 0);
      if (!Number.isFinite(start) || Math.abs(Date.now() - start) > 6 * 3600000 || dur < 0 || dur > 15 * 60000) return fail("Bad timing.");
      const body = await request.arrayBuffer();
      if (body.byteLength < 500 || body.byteLength > MAX_AUDIO_BYTES) return fail("Audio piece is empty or too big.", 413);
      const key = `recordings/${s.id}/${user.id}/${start}.${ext}`;
      await env.FILES.put(key, body, { httpMetadata: { contentType: type }, customMetadata: { session: String(s.id), user: String(user.id) } });
      await env.DB.prepare(`INSERT OR IGNORE INTO class_audio (session_id, user_id, speaker, speaker_name, r2_key, mime, started_at, duration_ms, bytes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(s.id, user.id, teacher ? "teacher" : "student", user.display_name, key, type, new Date(start).toISOString(), dur, body.byteLength).run();
      ctx?.waitUntil(transcribePiece(env, key).catch((e) => console.error("Live transcription failed", e))); // so the summary is quick after class
      return json({ ok: true });
    }
    if (m[2] === "/finish") { // the teacher left: near or after the end time this makes the AI glimpse straight away
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
      if (!teacher || request.method !== "POST") return fail("Teachers only.", 403);
      const sid = Number(s.id), end = String(s.end_at);
      ctx?.waitUntil((async () => { await new Promise((r) => setTimeout(r, 2000)); await finishClass(env, sid, end, 10 * 60000); })() // 2 s: the last words are still uploading
        .catch((e) => console.error("Class AI after class failed", e)));
      return json({ ok: true });
    }
    if (m[2] === "/image") {
      // A picture for the board (a PDF page or a graph), stored once in R2; the board keeps only its name.
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
      if (!writable) return fail("This board is read-only now.", 403);
      const type = (request.headers.get("Content-Type") || "").split(";")[0].trim();
      const ext = ({ "image/webp": "webp", "image/png": "png", "image/jpeg": "jpg" } as Record<string, string>)[type];
      if (!ext) return fail("Send a WEBP, PNG or JPG picture.", 415);
      const body = await request.arrayBuffer();
      if (!body.byteLength || body.byteLength > MAX_IMAGE_BYTES) return fail("That picture is too big (limit 3 MB).", 413);
      const key = `boardimg/${crypto.randomUUID()}.${ext}`;
      await env.FILES.put(key, body, { httpMetadata: { contentType: type }, customMetadata: { session: String(s.id) } });
      return json({ key });
    }
    // Everyone in a class (the teacher and one or many students) meets on one board, "class-<id>": the same video, chat,
    // quiz and pages. In a group class (a calendar with several students) each student also has their own board,
    // "class-<id>-u<student>", opened with ?s=<student id>: a student opens only their own, the teacher anyone's.
    const pupils = Number(s.id) >= DEMO_BOARD || !s.calendar_id ? [] : (await env.DB.prepare(`SELECT u.id, u.display_name AS name, u.active FROM calendar_students st JOIN users u ON u.id = st.user_id
      WHERE st.calendar_id = ? ORDER BY u.display_name`).bind(s.calendar_id).all<Row>()).results;
    const isGroup = pupils.length > 1, want = Number(url.searchParams.get("s")) || 0;
    if (isGroup && want && !(teacher ? pupils.some((x) => Number(x.id) === want) : want === user.id)) return fail("That board belongs to another student.", 403);
    const who = isGroup ? want : 0;
    if (!m[2]) {
      const { options: co } = await optionsFor(env.DB, s.id, s.calendar_id); // chosen by the admin (class-options.ts)
      return json({ options: { layout: co.layout, mic: co.mic, cam: co.cam }, session: { id: s.id, title: s.title, startAt: s.start_at, endAt: s.end_at, status: s.gcal_status, meetUrl: teacher ? s.meet_url || "" : "" },
        teacher, writable, me: { id: user.id, name: user.display_name },
        rec: recordable ? { agreed: await agreed(), ready: !!(await env.DB.prepare("SELECT 1 FROM sqlite_master WHERE name = 'class_audio'").first().catch(() => null)) } : null,
        video: teacher ? await videoInfo(env, s).catch(() => null) : null, // may this class be recorded on video? (class-video.ts)
        student: who ? { id: who, name: String(pupils.find((x) => Number(x.id) === who)?.name || "") } : null,
        // Group class: "no" gives each student their own pen colour; only the teacher gets the list of students.
        group: isGroup ? { size: pupils.length, no: Math.max(0, pupils.findIndex((x) => Number(x.id) === user!.id)),
          pupils: teacher ? pupils.filter((x) => x.active).map((x) => ({ id: x.id, name: x.name })) : null } : null });
    }
    // Notebook: a past board as one read-only snapshot (no live connection, video or chat), so pages open fast.
    if (m[2] === "/snap") {
      const snap = async (name: string) => (await env.BOARDS.get(env.BOARDS.idFromName(name)).fetch("https://board/snap", { headers: { "X-SA-Board": JSON.stringify({ id: user!.id, name: user!.display_name, teacher, writable: false }) } })).json<Snap>();
      const shared = snap("class-" + s.id); // a student of a group class: the class board, then their own board's pages
      const body = JSON.stringify(who ? joinSnaps(await shared, await snap("class-" + s.id + "-u" + who)) : await shared);
      return new Response(body, { headers: { "Content-Type": "application/json", "Cache-Control": "private, max-age=60" } });
    }
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") return fail("Expected a live connection.", 426);
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
    const tag: BoardTag = { id: user.id, name: user.display_name, teacher, writable };
    // ?kind=graph: the class graph (a shared graphing calculator with an annotation layer), a separate board.
    const graph = url.searchParams.get("kind") === "graph";
    // Who came to class, and when (first time only): the 5-minute job marks a no-show when the teacher waited 14 minutes
    // and no student joined (cloudflare/attendance.ts). A student who joins late clears that automatic mark.
    if (!graph && Number(s.id) < DEMO_BOARD && writable) await recordJoin(env, Number(s.id), user.id, teacher).catch((e) => console.error("Join record failed", e));
    const co = !graph && !who && Number(s.id) < DEMO_BOARD ? await optionsFor(env.DB, s.id, s.calendar_id) : null;
    const optQ = co && co.from !== "usual" ? "&opts=" + [co.options.draw, co.options.chat, co.options.files].map(Number).join("") : "";
    const stub = env.BOARDS.get(env.BOARDS.idFromName((graph ? "graph-" : "class-") + s.id + (who ? "-u" + who : "")));
    const endQ = (who ? "&own=1" : "") + (isGroup && !who ? "&group=1" : "") + (!graph && s.end_at ? "&end=" + encodeURIComponent(String(s.end_at)) : "");
    return stub.fetch("https://board/ws?session=" + (graph || Number(s.id) >= DEMO_BOARD ? 0 : s.id) + endQ + optQ + "&meet=" + encodeURIComponent(graph ? "" : String(s.meet_url || "")), { headers: { Upgrade: "websocket", "X-SA-Board": JSON.stringify(tag) } });
  } catch (error) {
    console.error("Class board error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// Drawings on a live quiz that this person may see: the teacher sees all, a student the teacher's and their own.
const quizInk = (list: Ann[], tag: BoardTag) => (tag.teacher ? list : list.filter((x) => x.t || x.by === tag.id));

export class ClassBoard extends DurableObject<Env> {
  private meta: BoardMeta | null = null;
  private strokes = new Map<string, Stroke>();
  private session = 0;
  // Class end: the calendar end time plus the teacher's extensions (5 minutes each).
  private endBase = ""; private ext = 0;
  private endAt() { const t = Date.parse(this.endBase); return isNaN(t) ? "" : new Date(t + this.ext * 60000).toISOString(); }
  private chat: ChatMsg[] | null = null;
  private quiz: LiveQuiz | null = null;
  private netAt = new WeakMap<WebSocket, number>(); // last connection numbers per connection (flood guard)
  private sent = new Map<WebSocket, number[]>(); // recent chat times per connection (flood guard)
  private async chatLog() { return this.chat ??= (await this.ctx.storage.get<ChatMsg[]>("chat")) ?? []; }

  private async load() {
    if (this.meta) return this.meta;
    this.meta = (await this.ctx.storage.get<BoardMeta>("meta")) ?? newMeta();
    this.session = (await this.ctx.storage.get<number>("session")) ?? 0;
    const all = await this.ctx.storage.list<Stroke>({ prefix: "s:" });
    for (const st of all.values()) this.strokes.set(st.id, st);
    return this.meta;
  }
  private meetUrl = "";
  private meetOpen: boolean | null = null;
  // Google Meet is only a backup: students get the link only after the teacher unlocks it.
  private async meetMsg(tag: BoardTag) {
    this.meetUrl ||= (await this.ctx.storage.get<string>("meetUrl")) ?? "";
    this.meetOpen ??= (await this.ctx.storage.get<boolean>("meetOpen")) ?? false;
    return { t: "meet", open: this.meetOpen, url: tag.teacher || this.meetOpen ? this.meetUrl : "" };
  }
  private avOld = new Set<string>(); // videos replaced by the same person's newer one
  private sockets(except?: WebSocket) { return this.ctx.getWebSockets().filter((ws) => ws !== except && ws.readyState === WebSocket.OPEN); }
  private send(ws: WebSocket, msg: Record<string, unknown>) { try { ws.send(JSON.stringify(msg)); } catch { /* gone */ } }
  private people(except?: WebSocket) {
    const seen = new Map<number, { id: number; name: string; teacher: boolean; hand: boolean; handAt: number; av: boolean; mic: boolean; cam: boolean }>();
    for (const ws of this.sockets(except)) {
      const t = ws.deserializeAttachment() as (BoardTag & { av?: Row; hand?: boolean; handAt?: number }) | null; if (!t) continue;
      const p = seen.get(t.id) || { id: t.id, name: t.name, teacher: t.teacher, hand: false, handAt: 0, av: false, mic: false, cam: false };
      p.hand ||= !!t.hand; if (t.hand) p.handAt ||= t.handAt || 0; if (t.av) { p.av = true; p.mic ||= !!t.av.mic; p.cam ||= !!t.av.cam; }
      seen.set(t.id, p);
    }
    return [...seen.values()];
  }

  private deliver(out: Out[], sender?: WebSocket) {
    const all = this.sockets();
    for (const o of out) {
      if (o.to === "me") { if (sender) this.send(sender, o.msg); continue; }
      if (o.to === "teachers") { for (const ws of all) if (ws !== sender && (ws.deserializeAttachment() as BoardTag | null)?.teacher) this.send(ws, o.msg); continue; }
      for (const ws of all) if (o.to === "all" || ws !== sender) this.send(ws, o.msg);
    }
  }

  async fetch(request: Request): Promise<Response> {
    if (new URL(request.url).pathname === "/tell") { // from our own server code only (class-video.ts): a message for the people on the board
      const o = await request.json<Out>(); this.deliver([o]); return new Response("ok");
    }
    const tag = JSON.parse(request.headers.get("X-SA-Board") || "null") as BoardTag | null;
    if (!tag) return new Response("Missing person", { status: 400 });
    const meta = await this.load();
    if (new URL(request.url).pathname === "/snap") {
      const list = [...this.strokes.values()].sort((a, b) => a.n - b.n);
      return new Response(JSON.stringify({ paper: meta.paper, pages: meta.pages, strokes: list }), { headers: { "Content-Type": "application/json" } });
    }
    if (new URL(request.url).searchParams.get("own")) { meta.follow = false; meta.view = null; } // a student's own board never follows the teacher's screen
    meta.group = !!new URL(request.url).searchParams.get("group");
    // What students may do at the start (the admin's class options): set once, so the teacher's own changes in class are kept.
    const opts = new URL(request.url).searchParams.get("opts") || "";
    if (/^[01]{3}$/.test(opts) && opts !== ((await this.ctx.storage.get<string>("opts")) ?? "")) {
      meta.locked = opts[0] === "0"; meta.chatOff = opts[1] === "0"; meta.filesOff = opts[2] === "0";
      await this.ctx.storage.put({ opts, meta }); this.deliver([{ to: "all", msg: { t: "perm", locked: meta.locked, ...permsOf(meta) } }]);
    }
    const session = Number(new URL(request.url).searchParams.get("session")) || 0;
    if (session && session !== this.session) { this.session = session; await this.ctx.storage.put("session", session); }
    const meetUrl = new URL(request.url).searchParams.get("meet") || "";
    if (meetUrl && meetUrl !== this.meetUrl) { this.meetUrl = meetUrl; await this.ctx.storage.put("meetUrl", meetUrl); }
    const end = new URL(request.url).searchParams.get("end") || "";
    if (end && end !== this.endBase) {
      const e = await this.ctx.storage.get<{ base: string; ext: number }>("end");
      this.endBase = end; this.ext = e?.base === end ? e.ext || 0 : 0;
      if (e?.base !== end) await this.ctx.storage.put("end", { base: end, ext: 0 });
    }
    const pair = new WebSocketPair(), [client, server] = [pair[0], pair[1]];
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment(tag);
    const list = [...this.strokes.values()].sort((a, b) => a.n - b.n);
    this.send(server, { t: "perm", locked: meta.locked, ...permsOf(meta) });
    this.send(server, { t: "init", me: tag, endAt: this.endAt(), ext: this.ext, paper: meta.paper, pages: meta.pages, locked: meta.locked, follow: meta.follow, cursors: !meta.curOff, view: meta.view, total: list.length, graph: meta.graph || null, tabs: meta.tabs || null, tab: meta.tab || "", tp: meta.tp || 0, timer: meta.timer || null, now: Date.now(), calc: meta.calc || null });
    for (let i = 0; i < list.length; i += INIT_CHUNK) this.send(server, { t: "strokes", strokes: list.slice(i, i + INIT_CHUNK) });
    this.send(server, { t: "ready" });
    this.send(server, await this.meetMsg(tag));
    this.send(server, { t: "chatlog", msgs: await this.chatLog() });
    for (const ws of this.sockets(server)) { const a = ws.deserializeAttachment() as (BoardTag & { av?: Row }) | null; if (a?.av) this.send(server, { t: "av", id: a.id, name: a.name, teacher: a.teacher, av: a.av }); }
    this.deliver([{ to: "all", msg: { t: "people", people: this.people() } }]);
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    if (typeof message !== "string") return;
    if (message === "ping") { this.send(ws, { t: "pong" }); return; }
    const tag = ws.deserializeAttachment() as BoardTag | null;
    if (!tag) return;
    if (message.startsWith('{"t":"meet"')) { // teacher locks / unlocks the Google Meet backup link for students
      if (!tag.teacher) return;
      let open = false; try { open = !!(JSON.parse(message) as { open?: boolean }).open; } catch { return; }
      this.meetOpen = open; await this.ctx.storage.put("meetOpen", open);
      for (const s of this.sockets()) { const a = s.deserializeAttachment() as BoardTag | null; if (a) this.send(s, await this.meetMsg(a)); }
      return;
    }
    if (message === '{"t":"extend"}') { // the teacher adds 5 minutes (up to 2 hours in all)
      if (!this.endBase) { const e = await this.ctx.storage.get<{ base: string; ext: number }>("end"); if (e) { this.endBase = e.base; this.ext = e.ext || 0; } }
      if (!tag.teacher || !this.endBase) return;
      if (this.ext >= 120) { this.send(ws, { t: "error", message: "The class is already extended by 2 hours." }); return; }
      this.ext += 5; await this.ctx.storage.put("end", { base: this.endBase, ext: this.ext });
      this.deliver([{ to: "all", msg: { t: "endat", endAt: this.endAt(), ext: this.ext } }]); return;
    }
    if (message.startsWith('{"t":"qs')) { await this.quizSet(ws, tag, message); return; } // saved quiz run live
    if (message.startsWith('{"t":"q')) { // live quiz / poll
      let m: Row; try { m = JSON.parse(message); } catch { return; }
      const Q = this.quiz ??= (await this.ctx.storage.get<LiveQuiz>("quiz")) ?? null;
      const stat = () => { const counts = Q!.q.choices.map((_, i) => Q!.ans.filter((a) => a.i === i).length);
        return { t: "qstat", counts, n: Q!.ans.length, who: Q!.ans.map((a) => a.name) }; };
      if (m.t === "qstart" && tag.teacher) {
        const q = m.q as Row, choices = (Array.isArray(q?.choices) ? q.choices : []).map((c: unknown) => String(c).slice(0, 300)).filter(Boolean).slice(0, 8);
        if (!q || typeof q.stem !== "string" || !q.stem.trim() || choices.length < 2) return;
        const correct = Number.isInteger(q.correct) && (q.correct as number) >= 0 && (q.correct as number) < choices.length ? (q.correct as number) : null;
        this.quiz = { q: { stem: q.stem.slice(0, 2000), choices, correct, qid: Number(q.qid) || 0 }, ans: [], open: true };
        await this.ctx.storage.put("quiz", this.quiz);
        this.deliver([{ to: "all", msg: { t: "qstart", q: { stem: this.quiz.q.stem, choices, graded: correct !== null } } }]);
        return;
      }
      if (!Q) return;
      if (m.t === "qans" && !tag.teacher && Q.open) {
        const i = Number(m.i); if (!Number.isInteger(i) || i < 0 || i >= Q.q.choices.length) return;
        Q.ans = Q.ans.filter((a) => a.id !== tag.id); Q.ans.push({ id: tag.id, name: tag.name, i });
        await this.ctx.storage.put("quiz", Q);
        for (const s2 of this.sockets()) { const a = s2.deserializeAttachment() as BoardTag | null; if (a?.teacher) this.send(s2, stat()); }
        this.send(ws, { t: "qmine", i });
        return;
      }
      if (m.t === "qreveal" && tag.teacher) {
        Q.open = false; await this.ctx.storage.put("quiz", Q);
        this.deliver([{ to: "all", msg: { ...stat(), t: "qreveal", correct: Q.q.correct } }]);
        if (Q.q.qid && Q.q.correct !== null && !Q.saved) { // results go to each student's record (mastery)
          Q.saved = true; await this.ctx.storage.put("quiz", Q);
          const stmts = Q.ans.filter((a) => a.id > 0).map((a) => this.env.DB.prepare(`INSERT INTO bank_answers (user_id, question_id, context, chosen_index, is_correct, points, max_points)
            VALUES (?, ?, 'quiz', ?, ?, ?, 1)`).bind(a.id, Q.q.qid, a.i, a.i === Q.q.correct ? 1 : 0, a.i === Q.q.correct ? 1 : 0));
          try { if (stmts.length) await this.env.DB.batch(stmts); } catch (e) { console.error("Live quiz not saved", e); }
        }
        return;
      }
      if (m.t === "qend" && tag.teacher) { this.quiz = null; await this.ctx.storage.delete("quiz"); this.deliver([{ to: "all", msg: { t: "qend" } }]); return; }
      if (m.t === "qget") { this.send(ws, { t: "qstart", q: { stem: Q.q.stem, choices: Q.q.choices, graded: Q.q.correct !== null } });
        if (tag.teacher) this.send(ws, stat()); else { const mine = Q.ans.find((a) => a.id === tag.id); if (mine) this.send(ws, { t: "qmine", i: mine.i }); }
        if (!Q.open) this.send(ws, { ...stat(), t: "qreveal", correct: Q.q.correct }); }
      return;
    }
    if (message.startsWith('{"t":"ann') && !message.startsWith('{"t":"annget"')) { // drawing over Slides / screen shares
      const a = annMessage(message, tag);
      if (!a) return;
      const meta = await this.load();
      if (!canDraw(meta, tag)) { this.send(ws, { t: "error", message: "The teacher has turned drawing off for you." }); return; }
      // On a live quiz the teacher's ink goes to everyone; a student's only to the teacher, so nobody copies an answer.
      const quiz = a.layer.startsWith("qz:");
      if (quiz) { await this.loadSet(); if (!this.set?.rid || !a.layer.startsWith(`qz:${this.set.rid}:`)) return; if (a.st && tag.teacher) a.st.t = true; }
      const key = "ann:" + a.layer, list = (await this.ctx.storage.get<Ann[]>(key)) ?? [];
      let next = list;
      if (a.st) { if (list.length >= 1500) { this.send(ws, { t: "error", message: "This page is full — clear it first." }); return; } next = [...list, a.st]; }
      else if (a.del) next = list.filter((x) => !(a.del!.includes(x.id) && (tag.teacher || x.by === tag.id))); // eraser: your own strokes (the teacher: anyone's)
      else next = a.clear === "all" ? [] : list.filter((x) => x.by !== tag.id);
      await this.ctx.storage.put(key, next);
      if (quiz) {
        for (const s2 of this.sockets()) { const t2 = s2.deserializeAttachment() as BoardTag | null; if (!t2) continue;
          if (!a.st) this.send(s2, { t: "annset", layer: a.layer, list: quizInk(next, t2) });
          else if (s2 !== ws && quizInk([a.st], t2).length) this.send(s2, { t: "ann", layer: a.layer, st: a.st }); }
        return;
      }
      this.deliver([{ to: a.st ? "others" : "all", msg: a.st ? { t: "ann", layer: a.layer, st: a.st } : { t: "annset", layer: a.layer, list: next } }], ws);
      return;
    }
    if (message.startsWith('{"t":"annget"')) {
      let m: Row; try { m = JSON.parse(message); } catch { return; }
      const layer = String(m.layer || ""); if (!/^[a-z0-9:]{1,40}$/.test(layer)) return;
      const ink = (await this.ctx.storage.get<Ann[]>("ann:" + layer)) ?? [];
      this.send(ws, { t: "annset", layer, list: layer.startsWith("qz:") ? quizInk(ink, tag) : ink });
      return;
    }
    if (message.startsWith('{"t":"hostav"')) { // teacher: { mic?: false, cam?: false, id?: one student }
      if (!tag.teacher) return;
      let m: Row; try { m = JSON.parse(message); } catch { return; }
      const id = Number(m.id) || 0, msg = { t: "hostav", mic: m.mic === false ? false : undefined, cam: m.cam === false ? false : undefined };
      for (const s of this.sockets(ws)) { const a = s.deserializeAttachment() as BoardTag | null; if (a && !a.teacher && (!id || a.id === id)) this.send(s, msg); }
      return;
    }
    if (message.startsWith('{"t":"net"')) { // ping, jitter, loss (about every 10 s): students' go to the teacher only, the teacher's to everyone. Not stored.
      const net = netMessage(message), now = Date.now(); if (!net || now - (this.netAt.get(ws) || 0) < 4000) return;
      this.netAt.set(ws, now);
      for (const s of this.sockets(ws)) { const a = s.deserializeAttachment() as BoardTag | null; if (s !== ws && a && (a.teacher || tag.teacher)) this.send(s, { ...net, t: "net", id: tag.id, name: tag.name, teacher: tag.teacher }); }
      return;
    }
    if (message.startsWith('{"t":"chat"')) {
      const now = Date.now(), times = (this.sent.get(ws) || []).filter((x) => now - x < 10000);
      if (times.length >= 8) { this.send(ws, { t: "error", message: "Slow down a little — too many messages." }); return; }
      if (!canChat(await this.load(), tag)) { this.send(ws, { t: "error", message: "The teacher has turned chat off for you." }); return; }
      const c = chatMessage(message, tag, now);
      if (!c) return;
      if (typeof c === "string") { this.send(ws, { t: "error", message: c }); return; }
      times.push(now); this.sent.set(ws, times);
      const log = await this.chatLog(); log.push(c); if (log.length > CHAT_KEEP) log.splice(0, log.length - CHAT_KEEP);
      await this.ctx.storage.put("chat", log);
      this.deliver([{ to: "all", msg: { t: "chat", msg: c } }]);
      return;
    }
    if (message.startsWith('{"t":"hand"')) { // raise / lower hand; the teacher can lower anyone's
      let m: Row; try { m = JSON.parse(message); } catch { return; }
      if (m.all === true) { // the teacher lowers every hand
        if (!tag.teacher) return;
        for (const s2 of this.sockets()) { const a = s2.deserializeAttachment() as (BoardTag & { hand?: boolean }) | null; if (a?.hand) s2.serializeAttachment({ ...a, hand: false, handAt: 0 }); }
        this.deliver([{ to: "all", msg: { t: "people", people: this.people() } }]);
        return;
      }
      const on = m.on === true, who = Number(m.id) || tag.id, handAt = on ? Date.now() : 0;
      if (who !== tag.id && (!tag.teacher || on)) return;
      for (const s2 of this.sockets()) { const a = s2.deserializeAttachment() as (BoardTag & { hand?: boolean }) | null; if (a && a.id === who) s2.serializeAttachment({ ...a, hand: on, handAt }); }
      this.deliver([{ to: "all", msg: { t: "hand", id: who, name: who === tag.id ? tag.name : "", on, by: tag.id } }, { to: "all", msg: { t: "people", people: this.people() } }]);
      return;
    }
    if (message.startsWith('{"t":"av')) { // who is on video: kept on this connection so people who join later see it
      const av = avMessage(message);
      if (!av) return;
      if (av.av && this.avOld.has(String(av.av.key))) { this.send(ws, { t: "avmoved", key: av.av.key }); return; } // this video already moved to a newer tab or device
      const prev = (ws.deserializeAttachment() as { av?: Row } | null)?.av;
      ws.serializeAttachment({ ...tag, av: av.av });
      // One video per person: joining again (a reload, a dropped connection the server has not noticed yet, a second device) replaces the older one.
      if (av.av) for (const s2 of this.sockets(ws)) {
        const a = s2.deserializeAttachment() as (BoardTag & { av?: Row | null }) | null; if (!a?.av || a.id !== tag.id || !!a.teacher !== !!tag.teacher) continue;
        s2.serializeAttachment({ ...a, av: null });
        if (a.av.key === av.av.key) continue; // the same page, back on a new connection
        this.avOld.add(String(a.av.key)); this.send(s2, { t: "avmoved", key: a.av.key });
        this.deliver([{ to: "all", msg: { t: "avgone", key: a.av.key } }]);
      }
      if (prev && prev.key !== av.av?.key) this.deliver([{ to: "others", msg: { t: "avgone", key: prev.key } }], ws);
      this.deliver([{ to: "others", msg: av.av ? { t: "av", id: tag.id, name: tag.name, teacher: tag.teacher, av: av.av } : { t: "avgone", key: prev?.key } }], ws);
      this.deliver([{ to: "all", msg: { t: "people", people: this.people() } }]);
      return;
    }
    const meta = await this.load();
    const hadStrokes = this.strokes.size > 0;
    const r = boardMessage(meta, this.strokes, tag, message);
    if (r.put?.length || r.del?.length || r.meta) {
      const puts: Record<string, unknown> = {};
      for (const st of r.put || []) puts["s:" + st.id] = st;
      if (r.meta || r.put?.length) puts.meta = meta;
      if (Object.keys(puts).length) await this.ctx.storage.put(puts);
      if (r.del?.length) for (let i = 0; i < r.del.length; i += 128) await this.ctx.storage.delete(r.del.slice(i, i + 128).map((id) => "s:" + id));
    }
    this.deliver(r.out, ws);
    if (!hadStrokes && r.put?.length && this.session) {
      try { await this.env.DB.prepare("INSERT OR IGNORE INTO class_boards (session_id) VALUES (?)").bind(this.session).run(); }
      catch (e) { console.error("Board not recorded", e); }
    }
  }
  // ---------- Saved quiz run live: instructor-paced (teacher moves everyone) or learner-paced ----------
  private set: LiveSet | null | undefined;
  private async loadSet() { if (this.set === undefined) this.set = (await this.ctx.storage.get<LiveSet>("qset")) ?? null; return this.set; }
  private async newSet(set: LiveSet, per: unknown) {
    await this.dropInk();
    const n = Math.round(Number(per) || 0);
    this.set = { ...set, rid: Date.now().toString(36), per: n > 0 ? Math.max(10, Math.min(1800, n)) : 0, at: set.mode === "inst" ? { 0: Date.now() } : {}, more: {} };
    await this.ctx.storage.put("qset", this.set); this.setPush();
  }
  private async dropInk() { const S = this.set; if (S?.rid) await this.ctx.storage.delete(S.qs.map((_, i) => `ann:qz:${S.rid}:${i}`)); } // drawings on a finished quiz
  // Is the time for question q over? (1.5 s grace: the answer may have been on its way.)
  private late(S: LiveSet, u: SetPlayer | undefined, q: number) { const at = (S.mode === "inst" ? S.at : u?.at)?.[q]; return !!S.per && !!at && Date.now() > at + (S.per + (S.more?.[q] || 0)) * 1000 + 1500; }
  private setView(tag: BoardTag) {
    const S = this.set!; const score = (u: SetPlayer) => S.qs.reduce((a, q, i) => a + (u.p[i] === q.correct ? 1 : 0), 0);
    const board = Object.values(S.ans).map((u) => ({ name: u.name, score: score(u), done: Object.keys(u.p).length, sub: !!u.sub })).sort((a, b) => b.score - a.score || b.done - a.done).slice(0, 50);
    const base = { t: "qsstate", md: !!S.lesson, rec: !S.lesson || !!S.full, title: S.title, mode: S.mode, feedback: S.feedback, lb: S.lb, cur: S.cur, n: S.qs.length, ended: S.ended, shown: S.shown, rid: S.rid || "", per: S.per || 0, more: S.more || {}, now: Date.now(), at: S.mode === "inst" ? S.at || {} : S.ans[tag.id]?.at || {} };
    if (tag.teacher) return { ...base, mine: S.tp || {}, sub: !!S.tsub, qs: S.qs, counts: S.qs.map((q, i) => q.choices.map((_, c) => Object.values(S.ans).filter((u) => u.p[i] === c).length)), board };
    const me = S.ans[tag.id] || { name: tag.name, p: {} }, see = (i: number) => S.ended || S.shown.includes(i) || (S.feedback && me.p[i] !== undefined);
    const vis = S.mode === "self" || S.ended ? S.qs.map((_, i) => i) : [S.cur];
    return { ...base, qs: S.qs.map((q, i) => vis.includes(i) ? { stem: q.stem, choices: q.choices, correct: see(i) ? q.correct : undefined, ex: see(i) ? q.ex : undefined } : null), mine: me.p, sub: !!me.sub,
      score: S.ended || S.feedback ? score(me) : undefined, board: S.ended || (S.lb && S.shown.includes(S.cur)) ? board : undefined };
  }
  private setPush() { for (const s2 of this.sockets()) { const a = s2.deserializeAttachment() as BoardTag | null; if (a) this.send(s2, this.set ? this.setView(a) : { t: "qsstate", none: true }); } }
  private async quizSet(ws: WebSocket, tag: BoardTag, raw: string) {
    let m: Row; try { m = JSON.parse(raw); } catch { return; }
    const S = await this.loadSet(), save = () => this.ctx.storage.put("qset", this.set);
    if (m.t === "qsget") { this.send(ws, S ? this.setView(tag) : { t: "qsstate", none: true }); return; }
    // A whole topic quiz counts as one try at that topic: saved once per student, when they submit or when the quiz ends.
    const record = (id: number) => {
      const u = S!.ans[id]; if (!S!.lesson || !S!.full || !u || id <= 0 || (S!.saved ??= []).includes(id)) return;
      if (!u.sub && !S!.qs.every((_, i) => u.p[i] !== undefined || (S!.mode === "self" && this.late(S!, u, i)))) return; // left halfway: not a finished try
      S!.saved.push(id); const right = S!.qs.filter((q, i) => u.p[i] === q.correct).length;
      this.ctx.waitUntil(scoreLessonQuiz(this.env.DB, id, S!.lesson, right, S!.qs.length, true).catch((e) => console.error("Topic quiz result not saved", e)));
    };
    if (m.t === "qsstart" && tag.teacher && m.lesson) {
      const id = Number(m.lesson) || 0, db = this.env.DB;
      const [l, r] = await Promise.all([db.prepare("SELECT title FROM lessons WHERE id = ? AND published = 1").bind(id).first<Row>(),
        db.prepare("SELECT id, stem, choices, correct_index AS c, explanation AS ex FROM lesson_questions WHERE lesson_id = ? ORDER BY position, id LIMIT 60").bind(id).all<Row>()]);
      const all = r.results.map((x) => ({ id: Number(x.id), stem: String(x.stem), choices: JSON.parse(String(x.choices || "[]")) as string[], correct: Number(x.c), ex: String(x.ex || "") }));
      if (!l || !all.length) return this.send(ws, { t: "error", message: "That topic has no quiz." });
      // A shorter quiz takes questions evenly from start to end, so easy and hard ones stay mixed.
      const n = Math.round(Number(m.n) || 0), qs = n > 0 && n < all.length ? Array.from({ length: n }, (_, i) => all[Math.floor((i * all.length) / n)]) : all;
      await this.newSet({ title: String(l.title), lesson: id, full: qs.length === all.length, saved: [], qs, mode: m.mode === "self" ? "self" : "inst", feedback: m.feedback !== false, lb: m.lb === true, cur: 0, shown: [], ended: false, ans: {} }, m.per); return;
    }
    if (m.t === "qsstart" && tag.teacher) {
      const z = await this.env.DB.prepare("SELECT title, question_ids FROM bank_quizzes WHERE id = ?").bind(Number(m.id) || 0).first<Row>();
      if (!z) return this.send(ws, { t: "error", message: "Quiz not found." });
      const ids = (JSON.parse(String(z.question_ids || "[]")) as unknown[]).map(Number).filter(Boolean).slice(0, 60);
      const rows = ids.length ? (await this.env.DB.prepare(`SELECT id, stem, choices, correct_index AS c FROM bank_questions WHERE type = 'mcq' AND id IN (${ids.map(() => "?").join(",")})`).bind(...ids).all<Row>()).results : [];
      const qs = ids.map((id) => rows.find((r) => r.id === id)).filter(Boolean).map((r) => ({ id: Number(r!.id), stem: String(r!.stem), choices: JSON.parse(String(r!.choices || "[]")) as string[], correct: Number(r!.c) }));
      if (!qs.length) return this.send(ws, { t: "error", message: "That quiz has no multiple-choice questions to run live." });
      await this.newSet({ title: String(z.title || "Quiz"), qs, mode: m.mode === "self" ? "self" : "inst", feedback: m.feedback !== false, lb: m.lb === true, cur: 0, shown: [], ended: false, ans: {} }, m.per); return;
    }
    if (!S) return;
    if (m.t === "qssubmit" && !S.ended) {
      if (tag.teacher) S.tsub = true; else { const u = S.ans[tag.id] ??= { name: tag.name, p: {} }; u.sub = true; record(tag.id); }
      await save(); this.setPush(); return;
    }
    if (m.t === "qsopen" && !tag.teacher && !S.ended && S.mode === "self") { // own pace: this student's time on the question starts
      const q = Number(m.q); if (!S.qs[q]) return;
      const u = S.ans[tag.id] ??= { name: tag.name, p: {} };
      if (!u.sub && !(u.at ??= {})[q]) { u.at[q] = Date.now(); await save(); }
      this.send(ws, this.setView(tag)); return;
    }
    if (m.t === "qsans" && tag.teacher && !S.ended && !S.tsub) { // the teacher answers along (not counted)
      const q = Number(m.q), i = Number(m.i); if (!S.qs[q] || !Number.isInteger(i) || i < 0 || i >= S.qs[q].choices.length) return;
      (S.tp ??= {})[q] = i; await save();
      for (const s2 of this.sockets()) { const a = s2.deserializeAttachment() as BoardTag | null; if (a?.teacher) this.send(s2, this.setView(a)); }
      return;
    }
    if (m.t === "qsans" && !tag.teacher && !S.ended) {
      const q = Number(m.q), i = Number(m.i), Q = S.qs[q];
      if (!Q || !Number.isInteger(i) || i < 0 || i >= Q.choices.length || (S.mode === "inst" && (q !== S.cur || S.shown.includes(q)))) return;
      const u = S.ans[tag.id] ??= { name: tag.name, p: {} };
      if (this.late(S, u, q)) { this.send(ws, this.setView(tag)); return; } // the page showed the choice at once: put it back
      if (u.sub || (u.p[q] !== undefined && S.feedback)) return; // answer locked once feedback is shown
      const first = u.p[q] === undefined; u.p[q] = i;
      this.setPush(); // answer shows for everyone first; saving happens after
      await save();
      if (first && tag.id > 0 && !S.lesson) this.ctx.waitUntil(this.env.DB.prepare(`INSERT INTO bank_answers (user_id, question_id, context, chosen_index, is_correct, points, max_points) VALUES (?, ?, 'quiz', ?, ?, ?, 1)`)
        .bind(tag.id, Q.id, i, i === Q.correct ? 1 : 0, i === Q.correct ? 1 : 0).run().catch((e) => console.error("Live quiz answer not saved", e)));
      return;
    }
    if (!tag.teacher) return;
    if (m.t === "qsgo" && S.mode === "inst") { S.cur = Math.max(0, Math.min(S.qs.length - 1, Number(m.q) || 0)); (S.at ??= {})[S.cur] ??= Date.now(); }
    else if (m.t === "qsshow" && !S.shown.includes(S.cur)) S.shown.push(S.cur);
    else if (m.t === "qsmore" && S.mode === "inst" && S.per && S.at?.[S.cur]) { // 30 more seconds, counted from now if the time was already over
      const used = (Date.now() - S.at[S.cur]) / 1000, had = S.per + (S.more?.[S.cur] || 0);
      (S.more ??= {})[S.cur] = Math.round(Math.max(used, had) - S.per) + 30;
    }
    else if (m.t === "qslb") S.lb = !!m.on;
    else if (m.t === "qsend") { S.ended = true; Object.keys(S.ans).forEach((id) => record(Number(id))); }
    else if (m.t === "qsclose") { await this.dropInk(); this.set = null; await this.ctx.storage.delete("qset"); this.setPush(); return; }
    else return;
    await save(); this.setPush();
  }

  async webSocketClose(ws: WebSocket) {
    this.sent.delete(ws);
    const a = ws.deserializeAttachment() as (BoardTag & { av?: Row }) | null;
    if (a?.teacher && a.writable) { // when the teacher left: the no-show fee needs a 15-minute wait (cloudflare/pay.ts)
      const session = this.session || (await this.ctx.storage.get<number>("session")) || 0;
      if (session) this.ctx.waitUntil(recordLeave(this.env.DB, session, a.id).catch((e) => console.error("Leave record failed", e)));
    }
    if (a?.av) this.deliver([{ to: "all", msg: { t: "avgone", key: a.av.key } }], ws);
    this.deliver([{ to: "all", msg: { t: "people", people: this.people(ws) } }]);
  }
  async webSocketError(ws: WebSocket) { await this.webSocketClose(ws); }
}
