// Options for one class or for every class of a calendar: recording, layout and what students may do when they join.
// Chosen in Admin → Sessions (Create session, or Edit). One class's own options win over its calendar's; with neither, the usual settings apply.
//   GET  /api/admin/sessions/<id>/options           { options, from: "class" | "calendar" | "usual" }
//   POST /api/admin/sessions/<id>/options           { options, all: boolean }   all = every class of this calendar from now on
import type { Env } from "./worker";
import { currentUser, fail, json, readJson } from "./platform";

type Row = Record<string, unknown>;
export interface ClassOptions { record: boolean; ask: boolean; faces: boolean; hide: boolean; download: boolean; layout: "" | "board" | "gallery"; mic: boolean; cam: boolean; draw: boolean; chat: boolean; files: boolean }
// The usual settings. ask = recording starts by itself when the teacher joins (only when every parent agreed to video); faces = the cameras are in the picture.
export const USUAL: ClassOptions = { record: true, ask: true, faces: true, hide: false, download: false, layout: "", mic: true, cam: true, draw: true, chat: true, files: true };

export function cleanOptions(v: unknown): ClassOptions {
  let o: Row = {}; try { o = ((typeof v === "string" ? JSON.parse(v) : v) || {}) as Row; } catch { /* the usual settings */ }
  const out = { ...USUAL } as Record<string, unknown>;
  for (const k of Object.keys(USUAL)) if (k !== "layout" && typeof o[k] === "boolean") out[k] = o[k];
  if (o.layout === "board" || o.layout === "gallery") out.layout = o.layout;
  if (!out.record) out.ask = false;
  if (out.hide) out.download = false;
  return out as unknown as ClassOptions;
}
export async function optionsFor(db: D1Database, sessionId: unknown, calendarId: unknown): Promise<{ options: ClassOptions; from: "class" | "calendar" | "usual" }> {
  const r = (await db.prepare("SELECT scope, opts FROM class_options WHERE scope IN (?, ?) ORDER BY scope DESC").bind("s:" + sessionId, "c:" + calendarId).all<Row>().catch(() => ({ results: [] as Row[] }))).results[0]; // "s:" sorts after "c:"
  return r ? { options: cleanOptions(r.opts), from: String(r.scope).startsWith("s:") ? "class" : "calendar" } : { options: { ...USUAL }, from: "usual" };
}
const PUT = "ON CONFLICT (scope) DO UPDATE SET opts = excluded.opts, updated_at = datetime('now')";
/** New sessions made together: one row each. */
export const saveForNew = (db: D1Database, cal: string, eventBase: string, v: unknown) =>
  db.prepare(`INSERT INTO class_options (scope, opts) SELECT 's:' || id, ?1 FROM class_sessions WHERE calendar_id = ?2 AND substr(event_id, 1, ?4) = ?3 ${PUT}`).bind(JSON.stringify(cleanOptions(v)), cal, eventBase, eventBase.length).run();

export async function handleClassOptions(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), m = url.pathname.match(/^\/api\/admin\/sessions\/(\d+)\/options$/); if (!m) return null;
  try {
    const user = await currentUser(request, env), db = env.DB;
    if (!user || user.role !== "admin") return fail("Admin only.", 403);
    const s = await db.prepare("SELECT id, calendar_id FROM class_sessions WHERE id = ? AND hidden = 0").bind(Number(m[1])).first<Row>(); if (!s) return fail("Session not found.", 404);
    if (!(await db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'class_options'").first())) return fail("Not set up yet: run cloudflare/migrations/0087_class_options.sql in the D1 console.", 503);
    if (request.method === "GET") return json(await optionsFor(db, s.id, s.calendar_id));
    if (request.method !== "POST") return fail("Method not allowed.", 405);
    const origin = request.headers.get("Origin"); if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
    const b = await readJson(request), opts = JSON.stringify(cleanOptions(b.options)), all = b.all === true;
    await db.batch([...(all ? [db.prepare("DELETE FROM class_options WHERE scope IN (SELECT 's:' || id FROM class_sessions WHERE calendar_id = ? AND (start_at > ? OR id = ?))").bind(s.calendar_id, new Date().toISOString(), s.id)] : []),
      db.prepare(`INSERT INTO class_options (scope, opts) VALUES (?, ?) ${PUT}`).bind(all ? "c:" + s.calendar_id : "s:" + s.id, opts)]);
    return json({ ok: true });
  } catch (e) { console.error("Class options error", e); return fail("Something went wrong. Please try again.", 500); }
}
