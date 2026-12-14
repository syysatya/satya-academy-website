// Direct chat: a student and each of their teachers (from the class calendars they share).
// The admin can open every chat read-only for safety, and writes only in chats where they are the teacher.
//   GET  /api/chat/threads[?all=1]            { me, isAdmin, threads: [{ s, t, student, teacher, last, lastAt, unread }] }
//   GET  /api/chat/messages?s=&t=&after=      { messages: [{ id, from, body, at }], canSend }
//   POST /api/chat/messages                   { s, t, body }
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher, TEACHES } from "./teachers";

type Row = Record<string, unknown>;
type Who = { role: "student"; id: number } | { role: "teacher"; id: number; isAdmin: boolean };

async function who(request: Request, env: Env): Promise<Who | null> {
  const user = await currentUser(request, env);
  if (user && user.role === "student") return { role: "student", id: user.id };
  const t = await currentTeacher(request, env);
  return t ? { role: "teacher", id: t.id, isAdmin: !!t.isAdmin } : null;
}
// Does teacher t teach student s? (binds ?1 = teacher, ?2 = student)
const LINK = `EXISTS (SELECT 1 FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE st.user_id = ?2 AND cs.ignored = 0 AND ${TEACHES})`;
const linked = async (env: Env, t: number, s: number) => !!(await env.DB.prepare(`SELECT ${LINK} AS ok`).bind(t, s).first<{ ok: number }>())?.ok;

export async function handleChat(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (!p.startsWith("/api/chat/")) return null;
  const me = await who(request, env);
  if (!me) return fail("Please log in.", 401);
  const db = env.DB;

  if (method === "GET" && p === "/api/chat/threads") {
    const all = me.role === "teacher" && me.isAdmin && url.searchParams.get("all") === "1";
    const stats = `(SELECT body FROM chat_messages m WHERE m.student_id = x.s AND m.teacher_id = x.t ORDER BY m.id DESC LIMIT 1) AS last,
      (SELECT created_at FROM chat_messages m WHERE m.student_id = x.s AND m.teacher_id = x.t ORDER BY m.id DESC LIMIT 1) AS lastAt,
      (SELECT COUNT(*) FROM chat_messages m WHERE m.student_id = x.s AND m.teacher_id = x.t AND m.read_at IS NULL AND m.from_role = ?3) AS unread`;
    const names = "u.display_name AS student, COALESCE(tt.display_name, 'Teacher') AS teacher";
    let rows: Row[];
    if (all) {
      rows = (await db.prepare(`SELECT x.s, x.t, ${names}, ${stats} FROM (SELECT DISTINCT student_id AS s, teacher_id AS t FROM chat_messages) x
        JOIN users u ON u.id = x.s LEFT JOIN teachers tt ON tt.id = x.t ORDER BY lastAt DESC`).bind(0, 0, "none").all<Row>()).results;
    } else if (me.role === "student") {
      rows = (await db.prepare(`SELECT x.s, x.t, ${names}, ${stats} FROM (SELECT DISTINCT ?2 AS s, tt.id AS t FROM teachers tt WHERE tt.active = 1 AND ${LINK.replace(/\?1/g, "tt.id")}) x
        JOIN users u ON u.id = x.s LEFT JOIN teachers tt ON tt.id = x.t ORDER BY lastAt DESC, teacher`).bind(0, me.id, "teacher").all<Row>()).results;
    } else {
      rows = (await db.prepare(`SELECT x.s, x.t, ${names}, ${stats} FROM (SELECT DISTINCT st.user_id AS s, ?1 AS t FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id
        JOIN users su ON su.id = st.user_id AND su.active = 1 WHERE cs.ignored = 0 AND ${TEACHES}) x
        JOIN users u ON u.id = x.s LEFT JOIN teachers tt ON tt.id = x.t ORDER BY lastAt DESC, student COLLATE NOCASE`).bind(me.id, 0, "student").all<Row>()).results;
    }
    return json({ me: me.role, isAdmin: me.role === "teacher" && me.isAdmin, threads: rows });
  }

  if (p === "/api/chat/messages") {
    const b = method === "POST" ? await readJson(request) : {};
    const s = Number(method === "POST" ? b.s : url.searchParams.get("s")), t = Number(method === "POST" ? b.t : url.searchParams.get("t"));
    if (!s || !t) return fail("Pick a chat.");
    const own = me.role === "student" ? me.id === s : me.id === t;
    if (!(own && (await linked(env, t, s))) && !(me.role === "teacher" && me.isAdmin)) return fail("Chat not found.", 404);
    const canSend = own; // the admin reads other teachers' chats but cannot write in them
    if (method === "GET") {
      const after = Number(url.searchParams.get("after")) || 0;
      const rows = (await db.prepare(`SELECT id, from_role AS "from", body, created_at AS at FROM chat_messages WHERE student_id = ? AND teacher_id = ? AND id > ? ORDER BY id DESC LIMIT 200`)
        .bind(s, t, after).all<Row>()).results.reverse();
      if (own && rows.length) await db.prepare("UPDATE chat_messages SET read_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE student_id = ? AND teacher_id = ? AND from_role = ? AND read_at IS NULL")
        .bind(s, t, me.role === "student" ? "teacher" : "student").run();
      return json({ messages: rows, canSend });
    }
    if (method === "POST") {
      if (!canSend) return fail("You can read this chat but not write in it.", 403);
      const body = text(b.body, 2000);
      if (!body) return fail("Type a message.");
      const r = await db.prepare("INSERT INTO chat_messages (student_id, teacher_id, from_role, body) VALUES (?, ?, ?, ?)").bind(s, t, me.role, body).run();
      return json({ ok: true, id: r.meta.last_row_id }, 201);
    }
  }
  return fail("Not found.", 404);
}
