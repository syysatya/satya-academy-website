// Interactive lesson sheets: blanks the student fills in, checked on the server so answers never reach the student's browser.
//   POST /api/teach/lsheets            save { id?, title, source } -> { id, token }
//   GET  /api/teach/lsheets            the teacher's sheets (admin: all)
//   GET  /api/teach/lsheets/<id>       one sheet's source, to edit
//   GET  /api/lsheet/<token>           the sheet for the signed-in person: text without answers, blanks, own progress; the owner/admin also get the key
//   POST /api/lsheet/<token>/check     { blankId, value } -> { correct, tries, answer? }  (the answer comes back only when it is right)
//   POST /api/lsheet/<token>/reveal    { blankId } -> { text }  for click-to-reveal words
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher } from "./teachers";
import { displayAnswer, isCorrect, parseSheet, publicBlanks, SCORED, studentMd, validateSheet } from "./sheet-check";

type Row = Record<string, unknown>;

export async function handleLearnSheets(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const pub = p.match(/^\/api\/lsheet\/([0-9a-f]{24})(?:\/(check|reveal))?$/);
  if (!pub && !p.startsWith("/api/teach/lsheets")) return null;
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
        return json({ title: sheet.title, md: owner ? md : studentMd(md), blanks: publicBlanks(blanks), done, tries: Object.fromEntries(rows.map((r) => [String(r.blank_id), r.tries])), score: scoreOf(rows), owner, ...(owner ? { key } : {}) });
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
      return json({ correct, tries, score: scoreOf(await progress()), ...(correct ? { answer: displayAnswer(blank) } : {}) });
    }
    const t = await currentTeacher(request, env);
    if (!t) return fail("Please log in.", 401, "login_required");
    if (p === "/api/teach/lsheets" && method === "GET") {
      const r = await db.prepare("SELECT id, token, title, updated_at AS updatedAt FROM lesson_sheets WHERE teacher_id = ? OR ? = 1 ORDER BY updated_at DESC LIMIT 100").bind(t.id, t.isAdmin ? 1 : 0).all<Row>();
      return json({ sheets: r.results });
    }
    const one = p.match(/^\/api\/teach\/lsheets\/(\d+)$/);
    if (one && method === "GET") {
      const w = await db.prepare("SELECT id, token, title, source FROM lesson_sheets WHERE id = ? AND (teacher_id = ? OR ? = 1)").bind(Number(one[1]), t.id, t.isAdmin ? 1 : 0).first<Row>();
      return w ? json(w) : fail("Sheet not found.", 404);
    }
    if (p === "/api/teach/lsheets" && method === "POST") {
      const b = await readJson(request), title = text(b.title, 120), source = text(b.source, 200000), id = Number(b.id) || 0;
      if (!title) return fail("Give the sheet a title.");
      if (!source) return fail("Paste the sheet text first.");
      const bad = validateSheet(parseSheet(source).blanks); if (bad) return fail(bad);
      if (id) {
        const r = await db.prepare("UPDATE lesson_sheets SET title = ?, source = ?, updated_at = datetime('now') WHERE id = ? AND (teacher_id = ? OR ? = 1)").bind(title, source, id, t.id, t.isAdmin ? 1 : 0).run();
        if (!r.meta.changes) return fail("Sheet not found.", 404);
        const w = await db.prepare("SELECT token FROM lesson_sheets WHERE id = ?").bind(id).first<{ token: string }>();
        return json({ ok: true, id, token: w!.token });
      }
      const token = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");
      const r = await db.prepare("INSERT INTO lesson_sheets (token, teacher_id, title, source) VALUES (?, ?, ?, ?)").bind(token, t.id, title, source).run();
      return json({ ok: true, id: r.meta.last_row_id, token }, 201);
    }
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Learn sheets error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
