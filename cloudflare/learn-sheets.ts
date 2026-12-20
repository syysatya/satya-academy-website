// Interactive lesson sheets: blanks the student fills in, checked on the server so answers never reach the student's browser.
//   POST /api/teach/lsheets            save { id?, title, source } -> { id, token }
//   GET  /api/teach/lsheets            the teacher's sheets (admin: all)
//   GET  /api/teach/lsheets/<id>       one sheet's source, to edit
//   GET  /api/lsheet/<token>           the sheet for the signed-in person: text without answers, blanks, own progress; the owner/admin also get the key
//   POST /api/lsheet/<token>/check     { blankId, value } -> { correct, tries, answer? }  (the answer comes back only when it is right)
//   POST /api/lsheet/<token>/reveal    { blankId } -> { text }  for click-to-reveal words
//   GET  /api/teach/lesson-index       courses and their lessons, for attaching sheets
//   POST /api/teach/lsheets/bulk       { text } many sheets at once: "=== Title | notes | Course | Lesson ===" then the sheet text
//   DELETE /api/teach/lsheets/<id>     delete a sheet and its progress
//   POST /api/teach/lessons/<id>/unlock { userId, unlocked } open (or lock again) a lesson for one student
// A lesson is complete when every class-notes and practice blank is answered and at least 80% were right first time (homework is scored separately).
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher, TEACHES } from "./teachers";
import { displayAnswer, isCorrect, parseSheet, publicBlanks, SCORED, studentMd, validateSheet } from "./sheet-check";

type Row = Record<string, unknown>;
export const KINDS = ["notes", "practice", "homework"];
const KIND_NAMES: Record<string, string> = { notes: "notes", note: "notes", "class notes": "notes", "class-notes": "notes", practice: "practice", "practice sheet": "practice", homework: "homework", hw: "homework", "home work": "homework" };
export const PASS_PERCENT = 80;

// A student's progress on the sheets of one lesson. Notes and practice together make the lesson score; homework is listed separately.
export async function lessonSheetStatus(db: D1Database, userId: number, lessonId: number) {
  const sheets = (await db.prepare("SELECT id, token, title, kind, source FROM lesson_sheets WHERE lesson_id = ? ORDER BY CASE kind WHEN 'notes' THEN 0 WHEN 'practice' THEN 1 ELSE 2 END, id").bind(lessonId).all<Row>()).results;
  if (!sheets.length) return { sheets: [], learn: null as null | { total: number; solved: number; firstTry: number; percent: number; complete: boolean } };
  const ids = sheets.map((x) => x.id);
  const prog = (await db.prepare(`SELECT sheet_id, blank_id, first_try, solved FROM lesson_sheet_progress WHERE user_id = ? AND sheet_id IN (${ids.map(() => "?").join(",")})`).bind(userId, ...ids).all<Row>()).results;
  const by = new Map(prog.map((r) => [`${r.sheet_id}:${r.blank_id}`, r]));
  let total = 0, solved = 0, first = 0;
  const out = sheets.map((x) => {
    const scored = parseSheet(String(x.source)).blanks.filter((b) => SCORED.includes(b.type));
    const sv = scored.filter((b) => by.get(`${x.id}:${b.id}`)?.solved).length, ft = scored.filter((b) => by.get(`${x.id}:${b.id}`)?.first_try).length;
    if (x.kind !== "homework") { total += scored.length; solved += sv; first += ft; }
    return { token: x.token, title: x.title, kind: x.kind, total: scored.length, solved: sv, firstTry: ft, percent: scored.length ? Math.round((ft / scored.length) * 100) : 0 };
  });
  const percent = total ? Math.round((first / total) * 100) : 0;
  return { sheets: out, learn: total ? { total, solved, firstTry: first, percent, complete: solved === total && percent >= PASS_PERCENT } : null };
}
// "Try again": a student who finished the notes and practice below 80% starts them over.
export async function redoLessonSheets(db: D1Database, userId: number, lessonId: number): Promise<boolean> {
  const st = await lessonSheetStatus(db, userId, lessonId);
  if (!st.learn || st.learn.complete || st.learn.solved !== st.learn.total) return false;
  await db.prepare("DELETE FROM lesson_sheet_progress WHERE user_id = ? AND sheet_id IN (SELECT id FROM lesson_sheets WHERE lesson_id = ? AND kind IN ('notes','practice'))").bind(userId, lessonId).run();
  return true;
}
async function lessonOf(db: D1Database, lessonId: number): Promise<Row | null> {
  return lessonId ? await db.prepare("SELECT l.id, l.title, l.unit_title AS unitTitle, l.course_id AS courseId, c.title AS courseTitle FROM lessons l JOIN courses c ON c.id = l.course_id WHERE l.id = ?").bind(lessonId).first<Row>() : null;
}
const kindOf = (v: unknown) => KIND_NAMES[String(v || "").trim().toLowerCase()] || "";

export async function handleLearnSheets(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const pub = p.match(/^\/api\/lsheet\/([0-9a-f]{24})(?:\/(check|reveal))?$/);
  if (!pub && !p.startsWith("/api/teach/lsheets") && p !== "/api/teach/lesson-index" && !/^\/api\/teach\/lessons\/\d+\/unlock$/.test(p)) return null;
  if (method !== "GET") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  try {
    const db = env.DB;
    if (pub) {
      const sheet = await db.prepare("SELECT * FROM lesson_sheets WHERE token = ?").bind(pub[1]).first<Row>();
      if (!sheet) return fail("Sheet not found.", 404);
      const [user, teacher] = await Promise.all([currentUser(request, env), currentTeacher(request, env)]);
      const owner = !!teacher && (teacher.isAdmin || teacher.id === Number(sheet.teacher_id)) && user?.role !== "student"; // "view as student" sees what a student sees
      if (!user && !teacher) return fail("Please log in to open this sheet.", 401, "login_required");
      const { md, blanks } = parseSheet(String(sheet.source));
      const progress = async () => user ? (await db.prepare("SELECT blank_id, tries, first_try, solved FROM lesson_sheet_progress WHERE sheet_id = ? AND user_id = ?").bind(sheet.id, user.id).all<Row>()).results : [];
      const scoreOf = (rows: Row[]) => {
        const scored = blanks.filter((b) => SCORED.includes(b.type)), by = new Map(rows.map((r) => [String(r.blank_id), r]));
        const solved = scored.filter((b) => by.get(b.id)?.solved).length, first = scored.filter((b) => by.get(b.id)?.first_try).length;
        return { total: scored.length, solved, firstTry: first, percent: scored.length ? Math.round((first / scored.length) * 100) : 0 };
      };
      if (method === "GET" && !pub[2]) {
        const rows = await progress(), done: Record<string, unknown> = {};
        for (const r of rows) { if (!r.solved) continue; const b = blanks.find((x) => x.id === r.blank_id); if (b) done[b.id] = displayAnswer(b); }
        const key: Record<string, string> = {}; if (owner) for (const b of blanks) key[b.id] = b.type === "pick" ? displayAnswer(b) : b.answers.join("  |  ");
        const lesson = await lessonOf(db, Number(sheet.lesson_id) || 0), st = lesson && user ? await lessonSheetStatus(db, user.id, Number(lesson.id)) : null;
        return json({ title: sheet.title, kind: sheet.kind, lesson, lessonScore: st?.learn || null, md: owner ? md : studentMd(md), blanks: publicBlanks(blanks), done, tries: Object.fromEntries(rows.map((r) => [String(r.blank_id), r.tries])), score: scoreOf(rows), owner, ...(owner ? { key, id: sheet.id } : {}) });
      }
      if (method !== "POST") return fail("Method not allowed.", 405);
      const b = await readJson(request), blank = blanks.find((x) => x.id === text(b.blankId, 10));
      if (!blank) return fail("That blank is not on this sheet.", 404);
      if (pub[2] === "reveal") { if (blank.type !== "show") return fail("Nothing to reveal here."); return json({ text: blank.answers[0] || "" }); }
      if (!SCORED.includes(blank.type)) return fail("That blank is not answered by typing.");
      const correct = isCorrect(blank, text(b.value, 300));
      if (owner && !user) return json({ correct, tries: 0, ...(correct ? { answer: displayAnswer(blank) } : {}) }); // a teacher trying their own sheet records nothing
      if (!user || user.role !== "student") return json({ correct, tries: 0, ...(correct ? { answer: displayAnswer(blank) } : {}) });
      const prev = await db.prepare("SELECT tries, solved FROM lesson_sheet_progress WHERE sheet_id = ? AND user_id = ? AND blank_id = ?").bind(sheet.id, user.id, blank.id).first<Row>();
      if (prev?.solved) return json({ correct: true, tries: Number(prev.tries), answer: displayAnswer(blank) }); // already solved: nothing more to record
      const tries = Number(prev?.tries || 0) + 1;
      await db.prepare(`INSERT INTO lesson_sheet_progress (sheet_id, user_id, blank_id, tries, first_try, solved) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
        ON CONFLICT (sheet_id, user_id, blank_id) DO UPDATE SET tries = ?4, solved = ?6, updated_at = datetime('now')`)
        .bind(sheet.id, user.id, blank.id, tries, correct && tries === 1 ? 1 : 0, correct ? 1 : 0).run();
      let lessonScore = null as unknown;
      if (correct && sheet.lesson_id && sheet.kind !== "homework") { // finishing the lesson's notes and practice at 80% completes the lesson and opens the next one
        const st = await lessonSheetStatus(db, user.id, Number(sheet.lesson_id)); lessonScore = st.learn;
        if (st.learn?.complete) await db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)").bind(user.id, sheet.lesson_id).run();
      } else if (sheet.lesson_id) lessonScore = (await lessonSheetStatus(db, user.id, Number(sheet.lesson_id))).learn;
      return json({ correct, tries, score: scoreOf(await progress()), lessonScore, ...(correct ? { answer: displayAnswer(blank) } : {}) });
    }
    const t = await currentTeacher(request, env);
    if (!t) return fail("Please log in.", 401, "login_required");
    if (p === "/api/teach/lesson-index" && method === "GET") {
      const r = await db.prepare(`SELECT c.id AS courseId, c.title AS course, l.id, l.title, l.unit_title AS unit FROM lessons l JOIN courses c ON c.id = l.course_id ORDER BY c.title COLLATE NOCASE, l.position, l.id`).all<Row>();
      const map = new Map<number, { id: number; title: string; lessons: Row[] }>();
      for (const x of r.results) { const k = Number(x.courseId); if (!map.has(k)) map.set(k, { id: k, title: String(x.course), lessons: [] }); map.get(k)!.lessons.push({ id: x.id, title: x.title, unit: x.unit }); }
      return json({ courses: [...map.values()] });
    }
    if (p === "/api/teach/lsheets" && method === "GET") {
      const r = await db.prepare(`SELECT s.id, s.token, s.title, s.kind, s.lesson_id AS lessonId, s.updated_at AS updatedAt, l.title AS lessonTitle, l.unit_title AS unitTitle, c.title AS courseTitle, c.id AS courseId
        FROM lesson_sheets s LEFT JOIN lessons l ON l.id = s.lesson_id LEFT JOIN courses c ON c.id = l.course_id WHERE s.teacher_id = ? OR ? = 1 ORDER BY c.title COLLATE NOCASE, l.position, l.id, s.kind, s.id LIMIT 500`).bind(t.id, t.isAdmin ? 1 : 0).all<Row>();
      return json({ sheets: r.results });
    }
    const one = p.match(/^\/api\/teach\/lsheets\/(\d+)$/);
    if (one && method === "GET") {
      const w = await db.prepare("SELECT id, token, title, source, kind, lesson_id AS lessonId FROM lesson_sheets WHERE id = ? AND (teacher_id = ? OR ? = 1)").bind(Number(one[1]), t.id, t.isAdmin ? 1 : 0).first<Row>();
      return w ? json(w) : fail("Sheet not found.", 404);
    }
    if (one && method === "DELETE") {
      const w = await db.prepare("SELECT id FROM lesson_sheets WHERE id = ? AND (teacher_id = ? OR ? = 1)").bind(Number(one[1]), t.id, t.isAdmin ? 1 : 0).first<Row>();
      if (!w) return fail("Sheet not found.", 404);
      await db.batch([db.prepare("DELETE FROM lesson_sheet_progress WHERE sheet_id = ?").bind(w.id), db.prepare("DELETE FROM lesson_sheets WHERE id = ?").bind(w.id)]);
      return json({ ok: true });
    }
    // Save one sheet; with the same teacher, title and lesson an existing sheet is updated instead of duplicated.
    const save = async (title: string, source: string, kind: string, lessonId: number, id = 0): Promise<{ id: number; token: string; updated: boolean }> => {
      if (!id) { const ex = await db.prepare("SELECT id FROM lesson_sheets WHERE teacher_id = ? AND title = ? AND COALESCE(lesson_id, 0) = ? AND kind = ?").bind(t.id, title, lessonId, kind).first<Row>(); if (ex) id = Number(ex.id); }
      if (id) {
        const r = await db.prepare("UPDATE lesson_sheets SET title = ?, source = ?, kind = ?, lesson_id = ?, updated_at = datetime('now') WHERE id = ? AND (teacher_id = ? OR ? = 1)").bind(title, source, kind, lessonId || null, id, t.id, t.isAdmin ? 1 : 0).run();
        if (!r.meta.changes) throw new Error("not_found");
        const w = await db.prepare("SELECT token FROM lesson_sheets WHERE id = ?").bind(id).first<{ token: string }>();
        return { id, token: w!.token, updated: true };
      }
      const token = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");
      const r = await db.prepare("INSERT INTO lesson_sheets (token, teacher_id, title, source, kind, lesson_id) VALUES (?, ?, ?, ?, ?, ?)").bind(token, t.id, title, source, kind, lessonId || null).run();
      return { id: Number(r.meta.last_row_id), token, updated: false };
    };
    if (p === "/api/teach/lsheets" && method === "POST") {
      const b = await readJson(request), title = text(b.title, 120), source = text(b.source, 200000), id = Number(b.id) || 0, lessonId = Number(b.lessonId) || 0, kind = kindOf(b.kind || "notes");
      if (!title) return fail("Give the sheet a title.");
      if (!source) return fail("Paste the sheet text first.");
      if (!kind) return fail("Choose Class notes, Practice or Homework.");
      if (lessonId && !(await lessonOf(db, lessonId))) return fail("That lesson was not found.");
      const bad = validateSheet(parseSheet(source).blanks); if (bad) return fail(bad);
      try { const r = await save(title, source, kind, lessonId, id); return json({ ok: true, ...r }, r.updated ? 200 : 201); } catch (e) { if ((e as Error).message === "not_found") return fail("Sheet not found.", 404); throw e; }
    }
    if (p === "/api/teach/lsheets/bulk" && method === "POST") {
      const b = await readJson(request), raw = text(b.text, 2000000);
      const parts = raw.replace(/\r\n?/g, "\n").split(/^===\s*(.+?)\s*===\s*$/m); // [before, header1, body1, header2, body2, ...]
      if (parts.length < 3) return fail("Start each sheet with a line like: === 1.1 Change in Tandem | notes | AP Precalculus | 1.1 ===");
      const lessons = (await db.prepare("SELECT l.id, l.title, c.title AS course FROM lessons l JOIN courses c ON c.id = l.course_id").all<Row>()).results;
      const results: { title: string; status: string; message?: string }[] = [];
      for (let i = 1; i + 1 < parts.length && results.length < 100; i += 2) {
        const [title = "", kindRaw = "", courseRaw = "", lessonRaw = ""] = parts[i].split("|").map((x) => x.trim()), source = parts[i + 1].trim();
        const kind = kindOf(kindRaw || "notes");
        if (!title) { results.push({ title: "(no title)", status: "skipped", message: "The === line needs a title." }); continue; }
        if (!kind) { results.push({ title, status: "skipped", message: `Type "${kindRaw}" is not notes, practice or homework.` }); continue; }
        const bad = validateSheet(parseSheet(source).blanks); if (bad) { results.push({ title, status: "skipped", message: bad }); continue; }
        let lessonId = 0, note = "";
        if (lessonRaw || courseRaw) {
          const lc = lessonRaw.toLowerCase(), cc = courseRaw.toLowerCase();
          const pool = lessons.filter((l) => !cc || String(l.course).toLowerCase().includes(cc));
          const hits = pool.filter((l) => String(l.title).toLowerCase() === lc).concat(pool.filter((l) => String(l.title).toLowerCase().startsWith(lc))).filter((l, k, a) => a.indexOf(l) === k);
          if (lc && hits.length === 1) lessonId = Number(hits[0].id);
          else if (lc && hits.length > 1) note = `Saved without a lesson: "${lessonRaw}" matches ${hits.length} lessons (use the full lesson title).`;
          else note = `Saved without a lesson: no lesson matches "${lessonRaw}"${courseRaw ? ` in "${courseRaw}"` : ""}.`;
        }
        const r = await save(title, source, kind, lessonId);
        results.push({ title, status: r.updated ? "updated" : "created", ...(note ? { message: note } : {}) });
      }
      return json({ ok: true, results });
    }
    const unl = p.match(/^\/api\/teach\/lessons\/(\d+)\/unlock$/);
    if (unl && method === "POST") {
      const b = await readJson(request), userId = Number(b.userId) || 0, lessonId = Number(unl[1]);
      if (!userId || !(await lessonOf(db, lessonId))) return fail("Choose a student and a lesson.");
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
