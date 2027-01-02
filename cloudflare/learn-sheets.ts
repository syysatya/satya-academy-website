// Interactive lesson sheets: blanks the student fills in, checked on the server so answers never reach the student's browser.
//   POST /api/teach/lsheets            save { id?, title, source } -> { id, token }
//   GET  /api/teach/lsheets            { sheets, canAdd } the teacher's sheets (admin: all)
//   GET  /api/teach/lsheets/<id>       one sheet's source, to edit
//   GET  /api/lsheet/<token>           the sheet for the signed-in person: text without answers, blanks, own progress; the owner/admin also get the key
//   POST /api/lsheet/<token>/check     { blankId, value } -> { correct, tries, answer? }  (the answer comes back only when it is right)
//   POST /api/lsheet/<token>/reveal    { blankId } -> { text }  for click-to-reveal words
//                                     on a question: { answer } after the number of wrong tries set in the sheet (revealAfter in sheet-check.ts); never on homework
//   GET  /api/lsheet/<token>/live      live connection (WebSocket): teacher and student on the student's one copy (sheet-live.ts)
//   GET  /api/lsheet/<token>?s=<id>    the owner/admin opens that student's copy; check with { student } answers on it (never counts as right first time)
//   GET  /api/lsheet/<token>/students  the owner/admin's students, to choose whose copy to open
//   POST /api/lsheet/<token>/clear     { student, blankId } the owner/admin clears one answer so the student can do it again
//   GET  /api/lsheet/<token>/ink[?s=<id>]  rough work on a student's copy: { strokes, pads }; the student's own, or the owner/admin with s
//   POST /api/lsheet/<token>/ink       { student?, add: [stroke], del: [id], pads? } saves drawing and erasing; a student can't erase the teacher's strokes
//   POST /api/lsheet/<token>/flag      { n, label, reason, note, on } the student flags question number n as wrong (or takes the flag back); goes to the admin's Bug tracker
//   GET  /api/student/sheets          testing mode (SHEETS_OPEN) only: every sheet with the student's own progress; otherwise { open: false, sheets: [] }
//   POST /api/student/sheets/reset    testing mode only: { token } clears the student's own answers on one sheet
//   GET  /api/teach/lesson-index       courses and their lessons, for attaching sheets
//   POST /api/teach/lsheets/bulk       { text, folder? } many sheets at once: "=== Title | notes | Course | Lesson ===" then the sheet text
//   POST /api/teach/lsheets/folder     { ids, folder } keep these sheets in a folder on My sheets ("" takes them out)
//   DELETE /api/teach/lsheets/<id>     delete a sheet and its progress
//   POST /api/teach/lessons/<id>/unlock { userId, unlocked } open (or lock again) a lesson for one student
//   POST /api/teach/lsheets/<id>/assign { userIds, due, assigned } give a homework sheet to students, with a due date (YYYY-MM-DD)
// Which teacher may see or add what: sheet-rights.ts. What a student can open, and when: sheet-state.ts. The library: worksheet-library.ts.
// A lesson is complete when every class-notes and practice blank is answered (homework is separate). Worksheets have no score.
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher, TEACHES } from "./teachers";
import { cleanPads, cleanStroke, INK, strokeId, type SheetTag } from "./sheet-live";
import { mayUseCourse, mayUseSheet, sheetRights, usableSheets } from "./sheet-rights";
import { scoredCount, sheetStates, WHY } from "./sheet-state";
import { displayAnswer, isCorrect, parseSheet, revealAfter, publicBlanks, SCORED, studentMd, validateSheet } from "./sheet-check";

type Row = Record<string, unknown>;
export const KINDS = ["notes", "practice", "homework"];
const KIND_NAMES: Record<string, string> = { notes: "notes", note: "notes", "class notes": "notes", "class-notes": "notes", practice: "practice", "practice sheet": "practice", homework: "homework", hw: "homework", "home work": "homework" };
// Interactive lesson sheets are switched on per site with the variable LEARN_SHEETS = "on" (wrangler.jsonc, staging only for now).
// Off: no sheet routes, no lesson locking, no sheet cards, and none of the sheet tables are touched, so the live database does not need migrations 0064 to 0066 yet.
export const sheetsOn = (env: { LEARN_SHEETS?: string }) => env.LEARN_SHEETS === "on";
// SHEETS_OPEN = "on" (staging only): testing mode. Every sheet opens for every student with no live class, no assignment, no due date and
// no lesson locking, and the student dashboard lists them all. Never set it on the live site.
export const sheetsOpen = (env: { LEARN_SHEETS?: string; SHEETS_OPEN?: string }) => sheetsOn(env) && env.SHEETS_OPEN === "on";
const TEACHER_COPY = "My own copy"; // a teacher's own saved copy of a worksheet is kept under minus their teacher id
const TEACHES_STUDENT = `SELECT 1 AS ok FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE st.user_id = ?2 AND ${TEACHES} LIMIT 1`;
const sheetRoom = (env: Env, sheetId: unknown) => env.ROOMS.get(env.ROOMS.idFromName("sheet:" + sheetId));
// A flagged question is a row in bug_reports. Its page is the link that opens this student's copy at that question, which also makes it one report per student and question.
const flagPage = (token: string, student: number, n: number | string) => `/learn-sheet?t=${token}&s=${student}&n=${n}`;
async function flagsOf(db: D1Database, token: string, student: number): Promise<number[]> { // flags nobody has dealt with yet
  const r = await db.prepare("SELECT page FROM bug_reports WHERE status IN ('open','in_progress') AND page LIKE ?").bind(flagPage(token, student, "%")).all<Row>().catch(() => ({ results: [] as Row[] }));
  return [...new Set(r.results.map((x) => Number(String(x.page).split("&n=")[1])))].filter((n) => n > 0);
}
// Tell everyone at this student's desk (the student and a teacher working with them). A missed message never breaks answering.
async function sayAtDesk(env: Env, sheetId: unknown, desk: number, msg: Row) {
  if (!env.ROOMS) return;
  try { await sheetRoom(env, sheetId).fetch("https://room/sheet/say", { method: "POST", body: JSON.stringify({ desk, msg }) }); } catch (e) { console.error("Live worksheet message not sent", e); }
}

// Can this student work on this sheet now? null = yes (sheet-state.ts decides). Having the link is never enough.
async function sheetGate(db: D1Database, sheet: Row, userId: number): Promise<{ code: string; message: string } | null> {
  if (sheet.status !== "live") return { code: "not_ready", message: "This worksheet is not ready yet." };
  const x = (await sheetStates(db, userId, { sheetId: Number(sheet.id) })).items[0];
  if (!x) return { code: "locked", message: WHY.locked };
  return x.access === "open" ? null : { code: x.access === "not_given" ? "not_assigned" : x.access, message: x.after ? `This worksheet opens when you finish “${x.after}”, or when your teacher unlocks it.` : WHY[x.access] };
}
// The same question for a student who is in the middle of answering: one small lookup instead of the whole learning plan. True = open for sure
// (opened by the teacher, homework that was given, or class notes and practice already started); false = ask sheetGate.
async function surelyOpen(db: D1Database, sheet: Row, userId: number): Promise<boolean> {
  if (sheet.status !== "live") return false;
  const r = await db.prepare(`SELECT (SELECT open FROM sheet_access WHERE user_id = ?1 AND sheet_id = ?2) AS choice, (SELECT 1 FROM sheet_assignments WHERE user_id = ?1 AND sheet_id = ?2) AS given,
    (SELECT 1 FROM lesson_sheet_progress WHERE user_id = ?1 AND sheet_id = ?2 AND solved = 1 LIMIT 1) AS started`).bind(userId, sheet.id).first<Row>();
  if (!r || (r.choice !== null && !Number(r.choice))) return false;
  return r.choice !== null || !!(sheet.kind === "homework" ? r.given : r.started);
}
// Pictures pasted into a sheet as data: links are saved as files, so the text stays small and the lesson page can show them.
async function savePictures(env: Env, source: string): Promise<string> {
  const re = /!\[([^\]]*)\]\(data:image\/(png|jpe?g|webp|gif);base64,([A-Za-z0-9+/=]+)\)/g, found = [...source.matchAll(re)];
  if (found.length > 40) throw new Error("A sheet can have up to 40 pictures.");
  let out = source;
  for (const m of found) {
    const bytes = Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0));
    if (bytes.length > 4 * 1024 * 1024) throw new Error("A picture is too large (limit 4 MB).");
    const id = crypto.randomUUID(), type = "image/" + (m[2] === "jpg" ? "jpeg" : m[2]);
    await env.FILES.put("images/" + id, bytes, { httpMetadata: { contentType: type }, customMetadata: { name: "graph" } });
    out = out.replace(m[0], `![${m[1]}](/api/images/${id})`);
  }
  return out;
}

// A student's progress on the sheets of one lesson. Notes and practice together make the lesson score; homework is listed separately.
export async function lessonSheetStatus(db: D1Database, userId: number, lessonId: number, open = false, withLocks = false) {
  const sheets = (await db.prepare("SELECT id, token, title, kind, source FROM lesson_sheets WHERE lesson_id = ? AND status = 'live' ORDER BY CASE kind WHEN 'notes' THEN 0 WHEN 'practice' THEN 1 ELSE 2 END, id").bind(lessonId).all<Row>()).results;
  if (!sheets.length) return { sheets: [], learn: null as null | { total: number; solved: number; complete: boolean } };
  const ids = sheets.map((x) => x.id);
  const prog = (await db.prepare(`SELECT sheet_id, blank_id, solved FROM lesson_sheet_progress WHERE user_id = ? AND sheet_id IN (${ids.map(() => "?").join(",")})`).bind(userId, ...ids).all<Row>()).results;
  const by = new Map(prog.map((r) => [`${r.sheet_id}:${r.blank_id}`, r]));
  const can = new Map(withLocks && !open ? (await sheetStates(db, userId, { courseId: Number((await db.prepare("SELECT course_id FROM lessons WHERE id = ?").bind(lessonId).first("course_id")) || 0) })).items.map((x) => [x.id, x.access] as const) : []);
  const asg = new Map((await db.prepare(`SELECT sheet_id, due_date FROM sheet_assignments WHERE user_id = ? AND sheet_id IN (${ids.map(() => "?").join(",")})`).bind(userId, ...ids).all<Row>()).results.map((r) => [Number(r.sheet_id), String(r.due_date || "")]));
  const inked = new Set((await db.prepare("SELECT DISTINCT sheet_id FROM sheet_ink WHERE user_id = ?").bind(userId).all<Row>().catch(() => ({ results: [] as Row[] }))).results.map((r) => Number(r.sheet_id)));
  let total = 0, solved = 0;
  const out = sheets.filter((x) => open || x.kind !== "homework" || asg.has(Number(x.id))).map((x) => {
    const scored = parseSheet(String(x.source)).blanks.filter((b) => SCORED.includes(b.type));
    const sv = scored.filter((b) => by.get(`${x.id}:${b.id}`)?.solved).length;
    if (x.kind !== "homework") { total += scored.length; solved += sv; }
    const due = asg.get(Number(x.id)) || "", state = open || !withLocks ? "open" : can.get(Number(x.id)) || "locked";
    return { token: x.token, title: x.title, kind: x.kind, state, due, saved: sv > 0 || inked.has(Number(x.id)), total: scored.length, solved: sv };
  });
  return { sheets: out, learn: total ? { total, solved, complete: solved === total } : null };
}
async function lessonOf(db: D1Database, lessonId: number): Promise<Row | null> {
  return lessonId ? await db.prepare("SELECT l.id, l.title, l.unit_title AS unitTitle, l.course_id AS courseId, c.title AS courseTitle FROM lessons l JOIN courses c ON c.id = l.course_id WHERE l.id = ?").bind(lessonId).first<Row>() : null;
}
const folderName = (v: unknown) => text(v, 200).replace(/\s+/g, " ").trim().slice(0, 80);
const kindOf = (v: unknown) => KIND_NAMES[String(v || "").trim().toLowerCase()] || "";

// ctx: work nobody has to wait for (telling the other screen) goes on after the answer is sent.
export async function handleLearnSheets(request: Request, env: Env, ctx?: { waitUntil(p: Promise<unknown>): void }): Promise<Response | null> {
  const after = async (p: Promise<unknown>) => { if (ctx) ctx.waitUntil(p); else await p; };
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const pub = p.match(/^\/api\/lsheet\/([0-9a-f]{24})(?:\/(check|reveal|live|students|clear|ink|flag))?$/);
  const mine = p.match(/^\/api\/student\/sheets(\/reset)?$/);
  if (!pub && !mine && !p.startsWith("/api/teach/lsheets") && p !== "/api/teach/lesson-index"  && !/^\/api\/teach\/lessons\/\d+\/unlock$/.test(p)) return null;
  if (mine && method === "GET" && !sheetsOpen(env)) return json({ open: false, sheets: [] });
  if (!sheetsOn(env)) return fail("Interactive sheets are not switched on yet.", 404, "sheets_off");
  if (method !== "GET") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  try {
    const db = env.DB;
    if (pub) {
      const [sheet, user, teacher] = await Promise.all([
        db.prepare("SELECT s.*, l.course_id AS course_id FROM lesson_sheets s LEFT JOIN lessons l ON l.id = s.lesson_id WHERE s.token = ?").bind(pub[1]).first<Row>(), currentUser(request, env), currentTeacher(request, env)]);
      if (!sheet) return fail("Sheet not found.", 404);
      let readOnly = "";
      const staff = !!teacher && user?.role !== "student", rights = staff ? await sheetRights(db, teacher!) : null; // "view as student" sees what a student sees
      const canEdit = !!rights && (rights.admin || (rights.canAdd && rights.id === Number(sheet.teacher_id)));
      const owner = !!rights && mayUseSheet(rights, { status: sheet.status, teacherId: sheet.teacher_id, courseId: sheet.course_id }); // sees the answers and works on it with their own students
      if (!user && !teacher) return fail("Please log in to open this sheet.", 401, "login_required");
      if (staff && !owner) return sheet.status === "live" ? fail("This worksheet belongs to a course you don't teach. Ask the admin to set your class's course.", 403, "not_your_course") : fail("This worksheet is waiting for approval.", 403, "not_ready");
      if (canEdit && sheet.draft && url.searchParams.get("draft") === "1") Object.assign(sheet, JSON.parse(String(sheet.draft))); // look at a change before it is approved
      if (!owner && user?.role === "student" && !sheetsOpen(env)) {
        const g = method === "POST" && (await surelyOpen(db, sheet, user.id)) ? null : await sheetGate(db, sheet, user.id);
        if (g) { // closed: a student who has worked on it can still look at their own work, nothing more
          const mineToo = method === "GET" && (!pub[2] || pub[2] === "ink") && !!(await db.prepare("SELECT 1 AS ok FROM sheet_ink WHERE sheet_id = ?1 AND user_id = ?2 UNION ALL SELECT 1 FROM lesson_sheet_progress WHERE sheet_id = ?1 AND user_id = ?2 LIMIT 1").bind(sheet.id, user.id).first().catch(() => null));
          if (!mineToo) return fail(g.message, 403, g.code);
          readOnly = g.message;
        }
      }
      // The teacher working on one student's copy: ?s=<id>, or { student } in a message.
      const deskFor = async (v: unknown): Promise<{ id: number; name: string } | null> => {
        const id = Number(v) || 0; if (!owner || !id) return null;
        if (id === -teacher!.id) return { id, name: TEACHER_COPY };
        if (!teacher!.isAdmin && !(await db.prepare(TEACHES_STUDENT).bind(teacher!.id, id).first())) return null;
        return await db.prepare("SELECT id, display_name AS name FROM users WHERE id = ? AND role = 'student'").bind(id).first<{ id: number; name: string }>();
      };
      if (pub[2] === "students" && method === "GET") {
        if (!owner) return fail("Only the teacher can see this.", 403);
        const r = teacher!.isAdmin ? await db.prepare("SELECT id, display_name AS name FROM users WHERE role = 'student' AND web = 0 AND active = 1 ORDER BY display_name COLLATE NOCASE LIMIT 500").all<Row>()
          : await db.prepare(`SELECT DISTINCT u.id, u.display_name AS name FROM calendar_students st JOIN users u ON u.id = st.user_id JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE ${TEACHES} ORDER BY u.display_name COLLATE NOCASE LIMIT 200`).bind(teacher!.id).all<Row>();
        return json({ students: r.results });
      }
      if (pub[2] === "live" && method === "GET") {
        if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") return fail("Expected a live connection.", 426);
        const from = request.headers.get("Origin"); if (from && from !== url.origin) return fail("Origin not allowed.", 403);
        if (!owner && user?.role !== "student") return fail("Only the teacher and students can join.", 403);
        // Who is joining is decided here, from the login; the room trusts only this header, which browsers cannot reach.
        const tag: SheetTag = owner ? { sheet: true, id: -teacher!.id, name: String(teacher!.display_name).slice(0, 60), teacher: true, all: teacher!.isAdmin,
            ids: teacher!.isAdmin ? [] : (await db.prepare(`SELECT DISTINCT st.user_id AS id FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE ${TEACHES} LIMIT 150`).bind(teacher!.id).all<Row>()).results.map((r) => Number(r.id)) }
          : { sheet: true, id: user!.id, name: String(user!.display_name).slice(0, 60), teacher: false };
        return sheetRoom(env, sheet.id).fetch("https://room/sheet/ws", { headers: { Upgrade: "websocket", "X-SA-Sheet": encodeURIComponent(JSON.stringify(tag)) } });
      }
      if (pub[2] === "ink") {
        const b = method === "POST" ? await readJson(request) : {}, who = method === "POST" ? b.student : url.searchParams.get("s");
        const copy = owner ? (await deskFor(who))?.id : user?.role === "student" && !who ? user.id : 0;
        if (!copy) return fail("That is not your student.", 403);
        const readPads = (r: Row | null) => { try { return cleanPads(JSON.parse(String(r?.data || "{}"))); } catch { return {}; } };
        if (method === "GET") {
          const rows = (await db.prepare("SELECT id, data FROM sheet_ink WHERE sheet_id = ? AND user_id = ? ORDER BY n").bind(sheet.id, copy).all<Row>()).results;
          return json({ strokes: rows.filter((r) => r.id !== "pads").map((r) => JSON.parse(String(r.data))), pads: readPads(rows.find((r) => r.id === "pads") || null) });
        }
        if (method !== "POST") return fail("Method not allowed.", 405);
        const list = (v: unknown) => (Array.isArray(v) ? v.slice(0, INK.batch) : []);
        const add = list(b.add).map((x) => cleanStroke(x, owner)).filter((x) => !!x), del = list(b.del).map(strokeId).filter((x) => x && x !== "pads");
        if (add.length && Number(await db.prepare("SELECT COUNT(*) AS n FROM sheet_ink WHERE sheet_id = ? AND user_id = ?").bind(sheet.id, copy).first("n")) + add.length > INK.perCopy) return fail("This worksheet is full of drawing. Erase something first.", 413, "ink_full");
        const now = Date.now() * 1000, guard = owner ? "" : " AND by_teacher = 0", jobs = [
          ...del.map((id) => db.prepare(`DELETE FROM sheet_ink WHERE sheet_id = ? AND user_id = ? AND id = ?${guard}`).bind(sheet.id, copy, id)),
          ...add.map((s, i) => db.prepare("INSERT OR IGNORE INTO sheet_ink (sheet_id, user_id, id, by_teacher, n, data) VALUES (?, ?, ?, ?, ?, ?)").bind(sheet.id, copy, s.i, s.o === "t" ? 1 : 0, now + i, JSON.stringify(s))),
        ];
        let pads: Record<string, number> | null = null;
        if (b.pads) {
          pads = { ...readPads(await db.prepare("SELECT data FROM sheet_ink WHERE sheet_id = ? AND user_id = ? AND id = 'pads'").bind(sheet.id, copy).first<Row>()), ...cleanPads(b.pads) };
          jobs.push(db.prepare("INSERT OR REPLACE INTO sheet_ink (sheet_id, user_id, id, by_teacher, n, data) VALUES (?, ?, 'pads', 0, 0, ?)").bind(sheet.id, copy, JSON.stringify(pads)));
        }
        if (jobs.length) { const r = await db.batch(jobs); const gone = del.filter((_, i) => Number(r[i].meta.changes || 0) > 0);
          await sayAtDesk(env, sheet.id, copy, { t: "inked", add, del: gone, pads, cid: text(b.cid, 20) }); }
        return json({ ok: true });
      }
      if (pub[2] === "flag") {
        if (method !== "POST") return fail("Method not allowed.", 405);
        if (owner || user?.role !== "student") return fail("Only students flag questions here.", 403);
        const b = await readJson(request), n = Number(b.n), page = flagPage(String(sheet.token), user.id, n);
        if (!Number.isInteger(n) || n < 1 || n > 200) return fail("That question is not on this sheet.");
        if (b.on === false) await db.prepare("DELETE FROM bug_reports WHERE page = ? AND status = 'open'").bind(page).run(); // once the admin has started on it, it stays
        else {
          const reason = text(b.reason, 80) || "Something is wrong", note = text(b.note, 500), typed = text(b.typed, 500), label = text(b.label, 60) || "Question " + n;
          await db.prepare(`INSERT INTO bug_reports (title, details, page, severity, reporter, reporter_role) SELECT ?1, ?2, ?3, 'medium', ?4, 'student'
            WHERE NOT EXISTS (SELECT 1 FROM bug_reports WHERE page = ?3 AND status IN ('open','in_progress'))`)
            .bind(text(`🚩 ${sheet.title} · ${label}`, 160), [reason, note, typed && "Answers typed: " + typed].filter(Boolean).join("\n"), page, user.display_name).run();
        }
        const flags = await flagsOf(db, String(sheet.token), user.id);
        await sayAtDesk(env, sheet.id, user.id, { t: "flag", flags });
        return json({ flags });
      }
      const { md, blanks } = parseSheet(String(sheet.source));
      const courseOfSheet = sheet.lesson_id && pub[2] !== "check" && pub[2] !== "clear" ? await db.prepare("SELECT c.title FROM lessons l JOIN courses c ON c.id=l.course_id WHERE l.id=?").bind(sheet.lesson_id).first<string>("title") : "";
      const progressOf = async (id: number) => (await db.prepare("SELECT blank_id, tries, first_try, solved FROM lesson_sheet_progress WHERE sheet_id = ? AND user_id = ?").bind(sheet.id, id).all<Row>()).results;
      const progress = async () => user ? (await db.prepare("SELECT blank_id, tries, first_try, solved FROM lesson_sheet_progress WHERE sheet_id = ? AND user_id = ?").bind(sheet.id, user.id).all<Row>()).results : [];
      const scoreOf = (rows: Row[]) => {
        const scored = blanks.filter((b) => SCORED.includes(b.type)), by = new Map(rows.map((r) => [String(r.blank_id), r]));
        const solved = scored.filter((b) => by.get(b.id)?.solved).length;
        return { total: scored.length, solved };
      };
      if (method === "GET" && !pub[2]) {
        const desk = url.searchParams.has("s") ? await deskFor(url.searchParams.get("s")) : null;
        if (url.searchParams.has("s") && owner && !desk) return fail("That is not your student.", 403);
        const rows = desk ? await progressOf(desk.id) : await progress(), done: Record<string, unknown> = {};
        for (const r of rows) { if (!r.solved) continue; const b = blanks.find((x) => x.id === r.blank_id); if (b) done[b.id] = displayAnswer(b); }
        const key: Record<string, string> = {}; if (owner) for (const b of blanks) key[b.id] = b.type === "pick" || b.type === "check" ? displayAnswer(b) : b.answers.join("  |  ");
        const lesson = await lessonOf(db, Number(sheet.lesson_id) || 0), st = lesson && user ? await lessonSheetStatus(db, user.id, Number(lesson.id)) : null;
        return json({ title: sheet.title, kind: sheet.kind, lesson, lessonScore: st?.learn || null, md: owner ? md : studentMd(md), blanks: publicBlanks(blanks), done, tries: Object.fromEntries(rows.map((r) => [String(r.blank_id), r.tries])), score: scoreOf(rows), flags: await flagsOf(db, String(sheet.token), desk ? desk.id : user?.id || 0), revealAfter: sheet.kind === "homework" ? 0 : revealAfter(String(sheet.source), courseOfSheet), owner, desk, readOnly, version: env.VERSION?.id || "", canEdit, staffId: owner ? teacher!.id : 0, me: owner ? 0 : user?.id || 0, ...(owner ? { key, id: sheet.id } : {}) });
      }
      if (method !== "POST") return fail("Method not allowed.", 405);
      const b = await readJson(request), blank = blanks.find((x) => x.id === text(b.blankId, 10));
      if (!blank) return fail("That blank is not on this sheet.", 404);
      if (pub[2] === "reveal" && blank.type !== "show") { // the answer of a question, only after honest tries; it does not count as solved: the student still types it in
        const after = revealAfter(String(sheet.source), courseOfSheet), row = user ? (await progress()).find((r) => r.blank_id === blank.id) : null;
        if (!after) return fail("Nothing to reveal here."); // switched off for this worksheet or course
        if (sheet.kind === "homework") return fail("Homework answers are not shown here. Ask your teacher.", 403);
        if (!owner && Number(row?.tries || 0) < after) return fail(`Try ${after} times first. Then you can see the answer.`, 403);
        return json({ answer: displayAnswer(blank) });
      }
      if (pub[2] === "reveal") return json({ text: blank.answers[0] || "" });
      if (!SCORED.includes(blank.type)) return fail("That blank is not answered by typing.");
      const cid = text(b.cid, 20); // which browser tab asked, so it does not hear its own answer back
      if (pub[2] === "clear" || b.student) {
        const desk = await deskFor(b.student); if (!desk) return fail("That is not your student.", 403);
        if (pub[2] === "clear") {
          await db.prepare("DELETE FROM lesson_sheet_progress WHERE sheet_id = ? AND user_id = ? AND blank_id = ?").bind(sheet.id, desk.id, blank.id).run();
          const score = scoreOf(await progressOf(desk.id));
          await sayAtDesk(env, sheet.id, desk.id, { t: "clear", b: blank.id, score, cid });
          return json({ ok: true, score });
        }
        // The teacher answers on the student's copy: a right answer is saved as solved; a wrong one is not recorded.
        const right = isCorrect(blank, text(b.value, 300));
        if (right) await db.prepare("INSERT INTO lesson_sheet_progress (sheet_id, user_id, blank_id, tries, first_try, solved) VALUES (?, ?, ?, 0, 0, 1) ON CONFLICT (sheet_id, user_id, blank_id) DO UPDATE SET solved = 1, updated_at = datetime('now')").bind(sheet.id, desk.id, blank.id).run();
        const rows = await progressOf(desk.id), tries = Number(rows.find((r) => r.blank_id === blank.id)?.tries || 0), score = scoreOf(rows), extra = right ? { answer: displayAnswer(blank) } : {};
        let lessonScore = null as unknown;
        if (right && desk.id > 0 && sheet.lesson_id && sheet.kind !== "homework" && score.solved === score.total) {
          const st = await lessonSheetStatus(db, desk.id, Number(sheet.lesson_id)); lessonScore = st.learn;
          if (st.learn?.complete) await db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)").bind(desk.id, sheet.lesson_id).run();
        }
        await after(sayAtDesk(env, sheet.id, desk.id, { t: "res", b: blank.id, correct: right, tries, score, lessonScore, by: "teacher", cid, ...extra }));
        return json({ correct: right, tries, score, lessonScore, ...extra });
      }
      const correct = isCorrect(blank, text(b.value, 300));
      if (owner && !user) return json({ correct, tries: 0, ...(correct ? { answer: displayAnswer(blank) } : {}) }); // a teacher trying their own sheet records nothing
      if (!user || user.role !== "student") return json({ correct, tries: 0, ...(correct ? { answer: displayAnswer(blank) } : {}) });
      // One trip to the database: the tries so far, this try, and the worksheet after it (so two answers sent together still finish the worksheet).
      const [was, , now] = await db.batch<Row>([
        db.prepare("SELECT tries, solved FROM lesson_sheet_progress WHERE sheet_id = ? AND user_id = ? AND blank_id = ?").bind(sheet.id, user.id, blank.id),
        db.prepare(`INSERT INTO lesson_sheet_progress (sheet_id, user_id, blank_id, tries, first_try, solved) VALUES (?1, ?2, ?3, 1, ?4, ?4)
          ON CONFLICT (sheet_id, user_id, blank_id) DO UPDATE SET tries = tries + 1, solved = ?4, updated_at = datetime('now') WHERE solved = 0`).bind(sheet.id, user.id, blank.id, correct ? 1 : 0),
        db.prepare("SELECT blank_id, tries, solved FROM lesson_sheet_progress WHERE sheet_id = ? AND user_id = ?").bind(sheet.id, user.id),
      ]);
      const prev = was.results[0];
      if (prev?.solved) return json({ correct: true, tries: Number(prev.tries), answer: displayAnswer(blank) }); // already solved: nothing more to record
      const tries = Number(prev?.tries || 0) + 1, score = scoreOf(now.results);
      let lessonScore = null as unknown;
      if (correct && sheet.lesson_id && score.solved === score.total) { // only the last answer of a worksheet can finish the lesson, so only then is the whole lesson looked at
        const st = await lessonSheetStatus(db, user.id, Number(sheet.lesson_id)); lessonScore = st.learn;
        if (sheet.kind !== "homework" && st.learn?.complete) await db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)").bind(user.id, sheet.lesson_id).run();
      }
      const res = { correct, tries, score, lessonScore, ...(correct ? { answer: displayAnswer(blank) } : {}) };
      await after(sayAtDesk(env, sheet.id, user.id, { t: "res", b: blank.id, by: "student", cid, ...res }));
      return json(res);
    }
    if (mine) {
      if (!sheetsOpen(env)) return fail("Not found.", 404);
      const user = await currentUser(request, env);
      if (!user) return fail("Please log in.", 401, "login_required");
      if (mine[1]) {
        if (method !== "POST") return fail("Method not allowed.", 405);
        const w = await db.prepare("SELECT id FROM lesson_sheets WHERE token = ?").bind(text((await readJson(request)).token, 24)).first<Row>();
        if (!w) return fail("Sheet not found.", 404);
        await db.prepare("DELETE FROM lesson_sheet_progress WHERE sheet_id = ? AND user_id = ?").bind(w.id, user.id).run();
        await sayAtDesk(env, w.id, user.id, { t: "reload" });
        return json({ ok: true });
      }
      if (method !== "GET") return fail("Method not allowed.", 405);
      const [ls, prog] = await Promise.all([
        db.prepare(`SELECT s.id, s.token, s.title, s.kind, s.source, l.title AS lesson, c.title AS course FROM lesson_sheets s LEFT JOIN lessons l ON l.id = s.lesson_id LEFT JOIN courses c ON c.id = l.course_id
          ORDER BY l.id IS NULL, c.title COLLATE NOCASE, l.position, l.id, CASE s.kind WHEN 'notes' THEN 0 WHEN 'practice' THEN 1 ELSE 2 END, s.id LIMIT 200`).all<Row>(),
        db.prepare("SELECT sheet_id, blank_id FROM lesson_sheet_progress WHERE user_id = ? AND solved = 1").bind(user.id).all<Row>(),
      ]);
      return json({ open: true, sheets: ls.results.map((x) => {
        const ids = new Set(parseSheet(String(x.source)).blanks.filter((b) => SCORED.includes(b.type)).map((b) => b.id)), got = prog.results.filter((r) => r.sheet_id === x.id && ids.has(String(r.blank_id)));
        return { token: x.token, title: x.title, kind: x.kind, lesson: x.lesson || "", course: x.course || "", total: ids.size, solved: got.length };
      }) });
    }
    const t = await currentTeacher(request, env);
    if (!t) return fail("Please log in.", 401, "login_required");
    const rights = await sheetRights(db, t);
    // Making, changing and deleting worksheets: the admin, and teachers the admin has allowed.
    if (!rights.canAdd && method !== "GET" && p.startsWith("/api/teach/lsheets") && !/\/assign$/.test(p)) return fail("Only the admin can add or change worksheets.", 403, "cannot_add");
    if (p === "/api/teach/lesson-index" && method === "GET") {
      const r = await db.prepare(`SELECT c.id AS courseId, c.title AS course, l.id, l.title, l.unit_title AS unit FROM lessons l JOIN courses c ON c.id = l.course_id ORDER BY c.title COLLATE NOCASE, l.position, l.id`).all<Row>();
      const map = new Map<number, { id: number; title: string; lessons: Row[] }>();
      for (const x of r.results) { const k = Number(x.courseId); if (!mayUseCourse(rights, k)) continue; if (!map.has(k)) map.set(k, { id: k, title: String(x.course), lessons: [] }); map.get(k)!.lessons.push({ id: x.id, title: x.title, unit: x.unit }); }
      return json({ courses: [...map.values()] });
    }
    if (p === "/api/teach/lsheets" && method === "GET") {
      const r = await db.prepare(`SELECT s.id, s.token, s.title, s.kind, s.folder, s.status, s.draft <> '' AS changed, s.review_note AS note, s.lesson_id AS lessonId, s.updated_at AS updatedAt, l.title AS lessonTitle, l.unit_title AS unitTitle, c.title AS courseTitle, c.id AS courseId
        FROM lesson_sheets s LEFT JOIN lessons l ON l.id = s.lesson_id LEFT JOIN courses c ON c.id = l.course_id WHERE s.teacher_id = ? OR ? = 1 ORDER BY c.title COLLATE NOCASE, l.position, l.id, s.kind, s.id LIMIT 500`).bind(t.id, t.isAdmin ? 1 : 0).all<Row>();
      return json({ sheets: r.results, canAdd: rights.canAdd });
    }
    const toFolder = (id: unknown, folder: string) => db.prepare("UPDATE lesson_sheets SET folder = ? WHERE id = ? AND (teacher_id = ? OR ? = 1)").bind(folder, id, t.id, t.isAdmin ? 1 : 0);
    if (p === "/api/teach/lsheets/folder" && method === "POST") {
      const b = await readJson(request), sheetIds = Array.isArray(b.ids) ? [...new Set(b.ids.map(Number).filter((x) => x > 0))].slice(0, 500) : [];
      if (!sheetIds.length) return fail("Tick at least one sheet.");
      const r = await db.batch(sheetIds.map((x) => toFolder(x, folderName(b.folder))));
      return json({ ok: true, moved: r.reduce((n, x) => n + Number(x.meta.changes || 0), 0) });
    }
    const one = p.match(/^\/api\/teach\/lsheets\/(\d+)$/);
    if (one && method === "GET") {
      const w = await db.prepare("SELECT id, token, title, source, kind, lesson_id AS lessonId, draft FROM lesson_sheets WHERE id = ? AND (teacher_id = ? OR ? = 1)").bind(Number(one[1]), t.id, t.isAdmin ? 1 : 0).first<Row>();
      if (w?.draft) { Object.assign(w, JSON.parse(String(w.draft))); } // go on from the change that is waiting
      return w ? json(w) : fail("Sheet not found.", 404);
    }
    if (one && method === "DELETE") {
      const w = await db.prepare("SELECT id, status FROM lesson_sheets WHERE id = ? AND (teacher_id = ? OR ? = 1)").bind(Number(one[1]), t.id, t.isAdmin ? 1 : 0).first<Row>();
      if (!w) return fail("Sheet not found.", 404);
      if (w.status === "live" && !t.isAdmin) return fail("Students may be using this worksheet. Ask the admin to delete it.", 403);
      const inked = Number(await db.prepare("SELECT COUNT(DISTINCT user_id) AS n FROM sheet_ink WHERE sheet_id = ? AND id <> 'pads'").bind(w.id).first("n").catch(() => 0)) || 0;
      if (inked && url.searchParams.get("force") !== "1") return fail(`${inked} student${inked === 1 ? " has" : "s have"} rough work on this sheet. Deleting the sheet deletes that work for good.`, 409, "has_ink");
      if (inked) await db.prepare("DELETE FROM sheet_ink WHERE sheet_id = ?").bind(w.id).run();
      await db.batch([db.prepare("DELETE FROM lesson_sheet_progress WHERE sheet_id = ?").bind(w.id), db.prepare("DELETE FROM lesson_sheets WHERE id = ?").bind(w.id)]);
      return json({ ok: true });
    }
    // Save one sheet; with the same teacher, title and lesson an existing sheet is updated instead of duplicated.
    const save = async (title: string, source: string, kind: string, lessonId: number, id = 0): Promise<{ id: number; token: string; updated: boolean; waiting: boolean }> => {
      if (!id) { const ex = await db.prepare("SELECT id FROM lesson_sheets WHERE teacher_id = ? AND title = ? AND COALESCE(lesson_id, 0) IN (?, 0) AND kind = ? ORDER BY lesson_id IS NULL LIMIT 1").bind(t.id, title, lessonId, kind).first<Row>(); if (ex) id = Number(ex.id); }
      if (id && !t.isAdmin && (await db.prepare("SELECT status FROM lesson_sheets WHERE id = ? AND teacher_id = ?").bind(id, t.id).first("status")) === "live") { // in use: students keep the approved text until the admin accepts the change
        await db.prepare("UPDATE lesson_sheets SET draft = ?, review_note = '' WHERE id = ?").bind(JSON.stringify({ title, source, kind, lessonId, lesson_id: lessonId || null }), id).run();
        return { id, token: String(await db.prepare("SELECT token FROM lesson_sheets WHERE id = ?").bind(id).first("token")), updated: true, waiting: true };
      }
      const status = t.isAdmin ? "live" : "review";
      if (id) {
        const r = await db.prepare("UPDATE lesson_sheets SET status = ?, draft = '', review_note = '', scored = ?, title = ?, source = ?, kind = ?, lesson_id = ?, updated_at = datetime('now') WHERE id = ? AND (teacher_id = ? OR ? = 1)").bind(status, scoredCount(source), title, source, kind, lessonId || null, id, t.id, t.isAdmin ? 1 : 0).run();
        if (!r.meta.changes) throw new Error("not_found");
        const w = await db.prepare("SELECT token FROM lesson_sheets WHERE id = ?").bind(id).first<{ token: string }>();
        return { id, token: w!.token, updated: true, waiting: !t.isAdmin };
      }
      const token = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");
      const r = await db.prepare("INSERT INTO lesson_sheets (token, teacher_id, title, source, kind, lesson_id, status, scored) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(token, t.id, title, source, kind, lessonId || null, status, scoredCount(source)).run();
      return { id: Number(r.meta.last_row_id), token, updated: false, waiting: !t.isAdmin };
    };
    if (p === "/api/teach/lsheets" && method === "POST") {
      const b = await readJson(request), title = text(b.title, 120), id = Number(b.id) || 0, lessonId = Number(b.lessonId) || 0, kind = kindOf(b.kind || "notes");
      const lesson = lessonId ? await lessonOf(db, lessonId) : null;
      if (lessonId && !lesson) return fail("That lesson was not found.");
      if (lesson && !mayUseCourse(rights, lesson.courseId)) return fail("That lesson belongs to a course you don't teach.", 403);
      let source = "";
      try { source = text(await savePictures(env, String(b.source || "")), 200000); } catch (e) { return fail((e as Error).message); }
      if (!title) return fail("Give the sheet a title.");
      if (!source) return fail("Paste the sheet text first.");
      if (!kind) return fail("Choose Class notes, Practice or Homework.");
      const bad = validateSheet(parseSheet(source).blanks); if (bad) return fail(bad);
      try { const r = await save(title, source, kind, lessonId, id); return json({ ok: true, ...r }, r.updated ? 200 : 201); } catch (e) { if ((e as Error).message === "not_found") return fail("Sheet not found.", 404); throw e; }
    }
    if (p === "/api/teach/lsheets/bulk" && method === "POST") {
      const b = await readJson(request), raw = text(b.text, 2000000), folder = folderName(b.folder);
      const parts = raw.replace(/\r\n?/g, "\n").split(/^===\s*(.+?)\s*===\s*$/m); // [before, header1, body1, header2, body2, ...]
      if (parts.length < 3) return fail("Start each sheet with a line like: === 1.1 Change in Tandem | notes | AP Precalculus | 1.1 ===");
      const lessons = (await db.prepare("SELECT l.id, l.title, l.course_id AS courseId, c.title AS course FROM lessons l JOIN courses c ON c.id = l.course_id").all<Row>()).results.filter((l) => mayUseCourse(rights, l.courseId));
      const results: { title: string; status: string; message?: string }[] = [];
      for (let i = 1; i + 1 < parts.length && results.length < 100; i += 2) {
        const [title = "", kindRaw = "", courseRaw = "", lessonRaw = ""] = parts[i].split("|").map((x) => x.trim()), source = parts[i + 1].trim();
        const kind = kindOf(kindRaw || "notes");
        if (!title) { results.push({ title: "(no title)", status: "skipped", message: "The === line needs a title." }); continue; }
        if (!kind) { results.push({ title, status: "skipped", message: `Type "${kindRaw}" is not notes, practice or homework.` }); continue; }
        let source2 = source; try { source2 = await savePictures(env, source); } catch (e) { results.push({ title, status: "skipped", message: (e as Error).message }); continue; }
        const bad = validateSheet(parseSheet(source2).blanks); if (bad) { results.push({ title, status: "skipped", message: bad }); continue; }
        let lessonId = 0, note = "";
        if (lessonRaw || courseRaw) {
          const lc = lessonRaw.toLowerCase(), cc = courseRaw.toLowerCase();
          const pool = lessons.filter((l) => !cc || String(l.course).toLowerCase().includes(cc));
          const hits = pool.filter((l) => String(l.title).toLowerCase() === lc).concat(pool.filter((l) => String(l.title).toLowerCase().startsWith(lc))).filter((l, k, a) => a.indexOf(l) === k);
          if (lc && hits.length === 1) lessonId = Number(hits[0].id);
          else if (lc && hits.length > 1) note = `Saved without a lesson: "${lessonRaw}" matches ${hits.length} lessons (use the full lesson title).`;
          else note = `Saved without a lesson: no lesson matches "${lessonRaw}"${courseRaw ? ` in "${courseRaw}"` : ""}.`;
        }
        const r = await save(title, source2, kind, lessonId);
        if (folder) await toFolder(r.id, folder).run(); // no folder chosen: an updated sheet stays where it is
        results.push({ title, status: r.updated ? "updated" : "created", ...(note || r.waiting ? { message: [note, r.waiting ? "Waiting for the admin's approval." : ""].filter(Boolean).join(" ") } : {}) });
      }
      return json({ ok: true, results });
    }
    const mayTeach = async (userId: number) => t.isAdmin || !!(await db.prepare(`SELECT 1 AS ok FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE st.user_id = ?2 AND ${TEACHES} LIMIT 1`).bind(t.id, userId).first());
    const ids = (v: unknown) => (Array.isArray(v) ? [...new Set(v.map(Number).filter((x) => x > 0))].slice(0, 60) : []);
    const asg = p.match(/^\/api\/teach\/lsheets\/(\d+)\/assign$/);
    if (asg && method === "POST") {
      const b = await readJson(request), users = ids(b.userIds), due = text(b.due, 10);
      const w = await db.prepare("SELECT id, kind FROM lesson_sheets WHERE id = ? AND status = 'live'").bind(Number(asg[1])).first<Row>();
      if (!w || !(await usableSheets(db, rights, [Number(w.id)])).size) return fail("Sheet not found.", 404);
      if (w.kind !== "homework") return fail("Only homework sheets are assigned. Unlock class notes and practice instead.");
      if (!users.length) return fail("Choose at least one student.");
      if (due && !/^\d{4}-\d{2}-\d{2}$/.test(due)) return fail("Use a due date like 2026-12-31.");
      for (const u of users) if (!(await mayTeach(u))) return fail("That is not your student.", 403);
      for (const u of users) {
        if (b.assigned === false) await db.prepare("DELETE FROM sheet_assignments WHERE sheet_id = ? AND user_id = ?").bind(w.id, u).run();
        else await db.prepare("INSERT INTO sheet_assignments (sheet_id, user_id, teacher_id, due_date) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (sheet_id, user_id) DO UPDATE SET due_date = ?4, teacher_id = ?3").bind(w.id, u, t.id, due).run();
      }
      return json({ ok: true, students: users.length });
    }
    const unl = p.match(/^\/api\/teach\/lessons\/(\d+)\/unlock$/);
    if (unl && method === "POST") {
      const b = await readJson(request), userId = Number(b.userId) || 0, lessonId = Number(unl[1]);
      const lesson = await lessonOf(db, lessonId);
      if (!userId || !lesson) return fail("Choose a student and a lesson.");
      if (!mayUseCourse(rights, lesson.courseId)) return fail("That lesson belongs to a course you don't teach.", 403);
      if (!t.isAdmin && !(await db.prepare(`SELECT 1 AS ok FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE st.user_id = ?2 AND ${TEACHES} LIMIT 1`).bind(t.id, userId).first())) return fail("That is not your student.", 403);
      if (b.unlocked === false) await db.prepare("DELETE FROM lesson_unlocks WHERE user_id = ? AND lesson_id = ?").bind(userId, lessonId).run();
      else await db.prepare("INSERT OR REPLACE INTO lesson_unlocks (user_id, lesson_id, teacher_id) VALUES (?, ?, ?)").bind(userId, lessonId, t.id).run();
      return json({ ok: true });
    }
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Learn sheets error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
