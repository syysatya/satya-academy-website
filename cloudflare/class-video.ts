// Class video for revision: the clean board, the cameras and the voices, put together on the class page
// (public/class-record.js) and kept privately in R2 in pieces of about 12 seconds, so a crash loses only the last piece.
//   POST /api/classvideo/class/<sessionId>/start          teacher: a new recording (only when every student's parent agreed)
//   POST /api/classvideo/<id>/part?n=<n>&ms=<ms>          teacher: one piece (n = 0: the header)
//   POST /api/classvideo/<id>/stop                        teacher
//   GET  /api/classvideo/class/<sessionId>                what this person can watch for one class
//   GET  /api/classvideo/class/<sessionId>/index.m3u8     the whole class as one video (HLS: works in every browser and on iPhone)
//   GET  /api/classvideo/<id>/<n>.mp4                     one piece
//   GET  /api/classvideo/<id>/download                    admin (and the family, when the class options allow it; one-to-one classes only): one normal .mp4 file, to keep in Google Drive or anywhere else
//   GET/POST /api/admin/classvideos                       admin: list and parents' agreement · { action, ... }
//   GET/POST /api/parent/child/<id>/video-consent         parent: see, give or withdraw the agreement
// Videos are deleted after 90 days (cleanClassVideos, daily) unless the admin pressed Keep.
import type { Env } from "./worker";
import { currentUser, fail, json, readJson } from "./platform";
import { currentTeacher, TEACHES } from "./teachers";
import { currentParent } from "./billing";
import { optionsFor } from "./class-options";
import { DEMO_BOARD } from "./trials"; // class ids from here on are demo classes: never on video

type Row = Record<string, unknown>;
export const KEEP_DAYS = 90;
const MAX_PART = 16 * 1024 * 1024, MAX_PARTS = 2500;
const keyOf = (id: unknown, n: unknown) => `classvideo/${id}/${n}`;
const ids = (v: unknown): number[] => { try { const a = JSON.parse(String(v || "[]")); return Array.isArray(a) ? a.map(Number) : []; } catch { return []; } };
const ready = (db: D1Database) => db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'class_videos'").first().catch(() => null);

// Can this class be recorded? Everyone in it (switched-on students) needs a parent's agreement to video.
async function permission(db: D1Database, s: Row) {
  if (Number(s.id) >= DEMO_BOARD || /^training:/i.test(String(s.title || ""))) return { ok: false, why: "Demo and training sessions are not recorded on video. Choose the type Class when creating the session.", students: [] as number[], missing: [] as string[], options: null };
  const { results } = await db.prepare(`SELECT u.id, u.display_name AS name, COALESCE(v.agreed, 0) AS agreed FROM calendar_students st JOIN users u ON u.id = st.user_id AND u.active = 1
    LEFT JOIN video_consent v ON v.user_id = u.id WHERE st.calendar_id = ? ORDER BY u.display_name`).bind(s.calendar_id ?? "").all<Row>();
  const missing = results.filter((r) => !r.agreed).map((r) => String(r.name));
  const { options } = await optionsFor(db, s.id, s.calendar_id);
  const why = !options.record ? "Recording is switched off for this class (Admin → Sessions → Edit)." : !results.length ? "No student is linked to this class." : missing.length ? `Video needs a parent's agreement first: ${missing.join(", ")} (Admin → Class videos).` : "";
  return { ok: !why, why, students: results.map((r) => Number(r.id)), missing, options };
}
// For the teacher's class board (class-board.ts).
export async function videoInfo(env: Env, s: Row) {
  if (!(await ready(env.DB))) return null;
  const p = await permission(env.DB, s);
  const ask = p.ok ? await env.DB.prepare("SELECT 1 AS x FROM class_video_asks WHERE session_id = ?").bind(s.id).first() : null;
  return { ok: p.ok, why: p.why, asked: !!ask, auto: p.ok && !!p.options?.ask, faces: p.options?.faces !== false };
}
const tell = (env: Env, sid: unknown, body: Row) => env.BOARDS.get(env.BOARDS.idFromName("class-" + sid))
  .fetch("https://board/tell", { method: "POST", body: JSON.stringify(body) }).then(() => undefined, (e) => console.error("Board not told", e));

// The classes this student can watch now: recorded with them in it, not hidden, and every family still agrees.
export async function watchable(db: D1Database, userId: number, sessionId = 0): Promise<Set<number>> {
  const { results } = await db.prepare(`SELECT v.id, v.session_id FROM class_videos v WHERE v.hidden = 0 AND v.ms > 0 AND (?2 = 0 OR v.session_id = ?2)
      AND EXISTS (SELECT 1 FROM json_each(v.students) j WHERE j.value = ?1)
      AND NOT EXISTS (SELECT 1 FROM json_each(v.students) j LEFT JOIN video_consent c ON c.user_id = j.value WHERE COALESCE(c.agreed, 0) = 0)`)
    .bind(userId, sessionId).all<Row>().catch(() => ({ results: [] as Row[] }));
  return new Set(results.map((r) => Number(sessionId ? r.id : r.session_id)));
}

// May the family download this recording? Only when the admin allowed it, and never for a group: it holds other children's voices.
async function familyDownload(db: D1Database, v: Row) {
  if (ids(v.students).length !== 1) return false;
  const s = await db.prepare("SELECT id, calendar_id FROM class_sessions WHERE id = ?").bind(v.session_id).first<Row>();
  return !!s && (await optionsFor(db, s.id, s.calendar_id)).options.download;
}

// Who is asking, for one class: the recordings they may watch.
async function allowed(request: Request, env: Env, sid: number): Promise<{ admin: boolean; family: Set<number>; videos: Row[] } | null> {
  const db = env.DB, all = (await db.prepare("SELECT * FROM class_videos WHERE session_id = ? AND ms > 0 ORDER BY id").bind(sid).all<Row>()).results;
  const user = await currentUser(request, env);
  if (user?.role === "admin") return { admin: true, family: new Set(), videos: all };
  let known = !!user; const see = new Set<number>();
  if (user) for (const id of await watchable(db, user.id, sid)) see.add(id);
  const parent = await currentParent(request, env);
  if (parent) { known = true;
    const kids = (await db.prepare("SELECT ps.user_id AS id FROM parent_students ps JOIN users u ON u.id = ps.user_id AND u.active = 1 WHERE ps.parent_id = ?").bind(parent.id).all<Row>()).results;
    for (const k of kids) for (const id of await watchable(db, Number(k.id), sid)) see.add(id); }
  const family = new Set(see);
  const t = await currentTeacher(request, env);
  if (t) { known = true;
    if (await db.prepare(`SELECT 1 AS x FROM class_sessions s JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id WHERE s.id = ?2 AND ${TEACHES}`).bind(t.id, sid).first())
      for (const v of all) if (!v.hidden) see.add(Number(v.id)); }
  return known ? { admin: false, family, videos: all.filter((v) => see.has(Number(v.id))) } : null;
}
// The teacher (or admin) who may record this class.
async function recorder(request: Request, env: Env, sid: number) {
  const user = await currentUser(request, env), cols = "s.id, s.title, s.start_at, s.end_at, s.gcal_status, s.calendar_id";
  if (user?.role === "admin") { const s = await env.DB.prepare(`SELECT ${cols} FROM class_sessions s WHERE s.id = ? AND s.hidden = 0 AND s.gcal_status <> 'removed'`).bind(sid).first<Row>(); return s && { s, name: user.display_name }; }
  const t = await currentTeacher(request, env); if (!t) return null;
  const s = await env.DB.prepare(`SELECT ${cols} FROM class_sessions s JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id
    WHERE s.id = ? AND s.hidden = 0 AND s.gcal_status <> 'removed' AND cs.teacher_id = ?`).bind(sid, t.id).first<Row>();
  return s && { s, name: t.display_name };
}

export function playlist(videos: { id: number; live: boolean; parts: { n: number; ms: number }[] }[]): string {
  const all = videos.flatMap((v) => v.parts.filter((p) => p.n > 0)), out = ["#EXTM3U", "#EXT-X-VERSION:7", `#EXT-X-TARGETDURATION:${Math.max(1, ...all.map((p) => Math.ceil(p.ms / 1000)))}`,
    "#EXT-X-MEDIA-SEQUENCE:0", "#EXT-X-PLAYLIST-TYPE:VOD", "#EXT-X-INDEPENDENT-SEGMENTS"];
  videos.forEach((v, i) => {
    if (i) out.push("#EXT-X-DISCONTINUITY");
    out.push(`#EXT-X-MAP:URI="/api/classvideo/${v.id}/0.mp4"`);
    let last = 0; // a piece that never arrived leaves a gap in the times: tell the player
    for (const p of v.parts) { if (!p.n) continue; if (last && p.n !== last + 1) out.push("#EXT-X-DISCONTINUITY"); last = p.n; out.push(`#EXTINF:${(p.ms / 1000).toFixed(3)},`, `/api/classvideo/${v.id}/${p.n}.mp4`); }
  });
  return out.concat("#EXT-X-ENDLIST", "").join("\n");
}
const partsOf = async (db: D1Database, id: unknown) => (await db.prepare("SELECT n, ms, bytes FROM class_video_parts WHERE video_id = ? ORDER BY n").bind(id).all<{ n: number; ms: number; bytes: number }>()).results;

// Files first, then the rows: if storage fails, the row stays and the next daily run tries again.
export async function deleteVideo(env: Env, id: number) {
  for (;;) { const l = await env.FILES.list({ prefix: `classvideo/${id}/`, limit: 1000 }); if (!l.objects.length) break; await env.FILES.delete(l.objects.map((o) => o.key)); if (!l.truncated) break; }
  await env.DB.batch([env.DB.prepare("DELETE FROM class_video_parts WHERE video_id = ?").bind(id), env.DB.prepare("DELETE FROM class_videos WHERE id = ?").bind(id)]);
}
export async function cleanClassVideos(env: Env, now = Date.now()): Promise<number> {
  if (!(await ready(env.DB))) return 0;
  const { results } = await env.DB.prepare("SELECT id FROM class_videos WHERE keep = 0 AND started_at < ? ORDER BY id LIMIT 60").bind(new Date(now - KEEP_DAYS * 86400000).toISOString()).all<{ id: number }>();
  let n = 0;
  for (const v of results) try { await deleteVideo(env, v.id); n++; } catch (e) { console.error("Class video not deleted", v.id, e); }
  return n;
}
// A student is being deleted for good: every class video they are in, and the files of their own class audio.
export async function forgetStudentMedia(env: Env, userId: number) {
  const vids = (await env.DB.prepare("SELECT v.id FROM class_videos v WHERE EXISTS (SELECT 1 FROM json_each(v.students) j WHERE j.value = ?)").bind(userId).all<{ id: number }>().catch(() => ({ results: [] }))).results;
  for (const v of vids) await deleteVideo(env, v.id);
  const keys = (await env.DB.prepare("SELECT r2_key FROM class_audio WHERE user_id = ?").bind(userId).all<{ r2_key: string }>().catch(() => ({ results: [] }))).results.map((r) => r.r2_key);
  for (let i = 0; i < keys.length; i += 1000) await env.FILES.delete(keys.slice(i, i + 1000));
}

async function setConsent(env: Env, userId: number, agreed: boolean, by: string) {
  await env.DB.prepare(`INSERT INTO video_consent (user_id, agreed, set_by) VALUES (?1, ?2, ?3)
    ON CONFLICT (user_id) DO UPDATE SET agreed = ?2, set_by = ?3, updated_at = datetime('now')`).bind(userId, agreed ? 1 : 0, by.slice(0, 120)).run();
}

export async function handleClassVideo(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method, db = env.DB;
  const pc = p.match(/^\/api\/parent\/child\/(\d+)\/video-consent$/), isAdmin = p === "/api/admin/classvideos";
  if (!pc && !isAdmin && !p.startsWith("/api/classvideo/")) return null;
  if (method !== "GET" && method !== "POST") return fail("Method not allowed.", 405);
  const origin = request.headers.get("Origin");
  if (method === "POST" && origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  try {
    if (!(await ready(db))) return fail("Not set up yet: run cloudflare/migrations/0086_class_videos.sql in the D1 console.", 503);

    if (pc) {
      const parent = await currentParent(request, env); if (!parent) return fail("Please log in.", 401, "login_required");
      const uid = Number(pc[1]);
      if (!(await db.prepare("SELECT 1 AS x FROM parent_students ps JOIN users u ON u.id = ps.user_id AND u.active = 1 WHERE ps.parent_id = ? AND ps.user_id = ?").bind(parent.id, uid).first())) return fail("Not found.", 404);
      if (method === "POST") { const b = await readJson(request); if (typeof b.agree !== "boolean") return fail("Choose yes or no."); await setConsent(env, uid, b.agree, "parent:" + parent.display_name); }
      const c = await db.prepare("SELECT agreed, updated_at AS at FROM video_consent WHERE user_id = ?").bind(uid).first<Row>();
      return json({ agreed: !!c?.agreed, at: c?.at || null, days: KEEP_DAYS });
    }

    if (isAdmin) {
      const user = await currentUser(request, env);
      if (!user) return fail("Please log in.", 401, "login_required");
      if (user.role !== "admin") return fail("Admin only.", 403);
      if (method === "GET") {
        const [videos, students, total] = await Promise.all([
          db.prepare(`SELECT v.id, v.session_id AS sessionId, v.started_by AS startedBy, v.started_at AS startedAt, v.last_at AS lastAt, v.ended_at AS endedAt, v.ms, v.bytes, v.hidden, v.keep, s.title,
            (SELECT GROUP_CONCAT(u.display_name, ', ') FROM json_each(v.students) j JOIN users u ON u.id = j.value) AS students
            FROM class_videos v LEFT JOIN class_sessions s ON s.id = v.session_id ORDER BY v.id DESC LIMIT 200`).all<Row>(),
          db.prepare(`SELECT u.id, u.display_name AS name, COALESCE(c.agreed, 0) AS agreed, c.set_by AS setBy, c.updated_at AS at FROM users u LEFT JOIN video_consent c ON c.user_id = u.id
            WHERE u.role = 'student' AND u.web = 0 AND u.active = 1 ORDER BY u.display_name`).all<Row>(),
          db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(bytes), 0) AS bytes FROM class_videos").first<Row>(),
        ]);
        return json({ videos: videos.results, students: students.results, total, days: KEEP_DAYS });
      }
      const b = await readJson(request), id = Number(b.id) || 0;
      if (b.action === "consent") {
        if (typeof b.agree !== "boolean" || !(await db.prepare("SELECT 1 AS x FROM users WHERE id = ? AND role = 'student'").bind(id).first())) return fail("Student not found.", 404);
        await setConsent(env, id, b.agree, "admin:" + user.display_name); return json({ ok: true });
      }
      if (b.action === "ask") { // the admin switches recording on for a class: it starts on the teacher's page at once, or when they join the video
        const s = await db.prepare("SELECT id, title, calendar_id, end_at FROM class_sessions WHERE id = ? AND hidden = 0").bind(id).first<Row>();
        if (!s) return fail("Class not found.", 404);
        if (Date.parse(String(s.end_at)) + 60 * 60000 < Date.now()) return fail("This class is over.");
        const ok = await permission(db, s); if (!ok.ok) return fail(ok.why, 409);
        await db.prepare("INSERT OR REPLACE INTO class_video_asks (session_id) VALUES (?)").bind(id).run();
        await tell(env, id, { to: "teachers", msg: { t: "vask" } });
        return json({ ok: true });
      }
      const v = await db.prepare("SELECT * FROM class_videos WHERE id = ?").bind(id).first<Row>(); if (!v) return fail("Video not found.", 404);
      if (b.action === "hide" || b.action === "show") await db.prepare("UPDATE class_videos SET hidden = ? WHERE id = ?").bind(b.action === "hide" ? 1 : 0, id).run();
      else if (b.action === "keep" || b.action === "unkeep") await db.prepare("UPDATE class_videos SET keep = ? WHERE id = ?").bind(b.action === "keep" ? 1 : 0, id).run();
      else if (b.action === "delete") {
        if (!v.ended_at && Date.now() - Date.parse(String(v.last_at)) < 60000) return fail("This class is still being recorded. Stop it first.", 409);
        await deleteVideo(env, id);
      } else return fail("Unknown action.");
      return json({ ok: true });
    }

    const c = p.match(/^\/api\/classvideo\/class\/(\d+)(\/start|\/index\.m3u8)?$/);
    if (c) {
      const sid = Number(c[1]);
      if (c[2] === "/start") {
        if (method !== "POST") return fail("Method not allowed.", 405);
        const r = await recorder(request, env, sid); if (!r) return fail("Teachers of this class only.", 403);
        const now = Date.now(), end = Date.parse(String(r.s.end_at));
        if (r.s.gcal_status !== "confirmed" || now < Date.parse(String(r.s.start_at)) - 30 * 60000 || now > end + 2 * 3600000) return fail("Recording opens 30 minutes before class.", 403);
        const ok = await permission(db, r.s); if (!ok.ok) return fail(ok.why, 409);
        const iso = new Date(now).toISOString();
        const x = await db.prepare("INSERT INTO class_videos (session_id, students, started_by, started_at, last_at, hidden) VALUES (?, ?, ?, ?, ?, ?)").bind(sid, JSON.stringify(ok.students), r.name, iso, iso, ok.options?.hide ? 1 : 0).run();
        // Parts recorded before (the page was loaded again, or the computer went to sleep): closed now, and their time counts in the clock.
        await db.prepare("UPDATE class_videos SET ended_at = last_at WHERE session_id = ? AND id <> ? AND ended_at IS NULL AND last_at < ?").bind(sid, x.meta.last_row_id, new Date(now - 60000).toISOString()).run();
        const before = Number(await db.prepare("SELECT COALESCE(SUM(ms), 0) AS ms FROM class_videos WHERE session_id = ?").bind(sid).first("ms")) || 0;
        await tell(env, sid, { to: "all", msg: { t: "vrec", on: true } });
        return json({ id: x.meta.last_row_id, before });
      }
      if (method !== "GET") return fail("Method not allowed.", 405);
      const a = await allowed(request, env, sid); if (!a) return fail("Please log in to watch this class.", 401, "login_required");
      if (!a.videos.length) return fail("There is no class video to watch here.", 404);
      if (c[2]) {
        const list = []; for (const v of a.videos) { const parts = await partsOf(db, v.id); if (parts[0]?.n === 0 && parts.length > 1) list.push({ id: Number(v.id), live: !v.ended_at, parts }); }
        if (!list.length) return fail("There is no class video to watch here.", 404);
        return new Response(playlist(list), { headers: { "Content-Type": "application/vnd.apple.mpegurl", "Cache-Control": "private, no-store" } });
      }
      const s = await db.prepare("SELECT title, start_at AS startAt FROM class_sessions WHERE id = ?").bind(sid).first<Row>();
      const board = await db.prepare("SELECT 1 AS x FROM class_boards WHERE session_id = ?").bind(sid).first();
      const downloads: number[] = []; for (const v of a.videos) if (a.admin || (a.family.has(Number(v.id)) && await familyDownload(db, v))) downloads.push(Number(v.id));
      const keep = a.videos.every((v) => v.keep);
      return json({ title: s?.title || "Class", startAt: s?.startAt || a.videos[0].started_at, hasBoard: !!board, downloads, ms: a.videos.reduce((n, v) => n + Number(v.ms), 0),
        until: keep ? null : new Date(Date.parse(String(a.videos[0].started_at)) + KEEP_DAYS * 86400000).toISOString() });
    }

    const m = p.match(/^\/api\/classvideo\/(\d+)\/(part|stop|download|(\d+)\.mp4)$/); if (!m) return fail("Not found.", 404);
    const v = await db.prepare("SELECT * FROM class_videos WHERE id = ?").bind(Number(m[1])).first<Row>(); if (!v) return fail("Not found.", 404);
    const id = Number(v.id), sid = Number(v.session_id);
    if (m[2] === "part" || m[2] === "stop") {
      if (method !== "POST") return fail("Method not allowed.", 405);
      if (!(await recorder(request, env, sid))) return fail("Teachers of this class only.", 403);
      if (m[2] === "stop") {
        await db.prepare("UPDATE class_videos SET ended_at = ? WHERE id = ? AND ended_at IS NULL").bind(new Date().toISOString(), id).run();
        if (!Number(v.ms)) await deleteVideo(env, id); // nothing was recorded
        await tell(env, sid, { to: "all", msg: { t: "vrec", on: false } });
        return json({ ok: true });
      }
      if (v.ended_at || Date.now() - Date.parse(String(v.started_at)) > 6 * 3600000) return fail("This recording is closed.", 409);
      const n = Number(url.searchParams.get("n")), ms = Math.round(Number(url.searchParams.get("ms")) || 0);
      if (!Number.isInteger(n) || n < 0 || n > MAX_PARTS || ms < 0 || ms > 120000 || (n > 0 && !ms)) return fail("Bad piece.");
      const body = await request.arrayBuffer();
      if (body.byteLength < 100 || body.byteLength > MAX_PART) return fail("Piece is empty or too big.", 413);
      await env.FILES.put(keyOf(id, n), body, { httpMetadata: { contentType: "video/mp4" }, customMetadata: { session: String(sid) } });
      await db.batch([db.prepare("INSERT OR REPLACE INTO class_video_parts (video_id, n, ms, bytes) VALUES (?, ?, ?, ?)").bind(id, n, ms, body.byteLength),
        db.prepare(`UPDATE class_videos SET last_at = ?2, ms = (SELECT COALESCE(SUM(ms), 0) FROM class_video_parts WHERE video_id = ?1), bytes = (SELECT COALESCE(SUM(bytes), 0) FROM class_video_parts WHERE video_id = ?1) WHERE id = ?1`)
          .bind(id, new Date().toISOString())]);
      const t = tell(env, sid, { to: "all", msg: { t: "vrec", on: true } }); if (ctx) ctx.waitUntil(t); else await t; // keeps the badge on for everyone, also those who join late
      return json({ ok: true });
    }
    if (method !== "GET") return fail("Method not allowed.", 405);
    const a = await allowed(request, env, sid); if (!a) return fail("Please log in.", 401, "login_required");
    if (!a.videos.some((x) => Number(x.id) === id)) return fail("Not found.", 404);
    if (m[2] !== "download") {
      const o = await env.FILES.get(keyOf(id, Number(m[3]))); if (!o) return fail("Not found.", 404);
      return new Response(o.body, { headers: { "Content-Type": "video/mp4", "Content-Length": String(o.size), "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600" } });
    }
    if (!a.admin && !(a.family.has(id) && await familyDownload(db, v))) return fail("This video can be watched here but not downloaded.", 403);
    const parts = await partsOf(db, id); if (parts[0]?.n !== 0) return fail("This video has no header, so it can't be downloaded.", 409);
    const size = parts.reduce((n, x) => n + Number(x.bytes), 0), { readable, writable } = new FixedLengthStream(size);
    const pump = (async () => { try { for (const x of parts) { const o = await env.FILES.get(keyOf(id, x.n)); if (!o) throw new Error("piece " + x.n + " missing"); await o.body.pipeTo(writable, { preventClose: true }); } await writable.close(); }
      catch (e) { console.error("Class video download stopped", id, e); await writable.abort(e).catch(() => {}); } })();
    ctx?.waitUntil(pump);
    return new Response(readable, { headers: { "Content-Type": "video/mp4", "Content-Disposition": `attachment; filename="satya-class-${String(v.started_at).slice(0, 10)}-${id}.mp4"`, "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Class video error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
