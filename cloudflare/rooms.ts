// Study rooms for Math Tools: start a room, join it with a code, and see the host's tool change live.
//   POST /api/rooms                 start a room for a tool      (any logged-in user; a student may have one open room)
//   GET  /api/rooms/<code>          check a code before joining  (logged in)
//   GET  /api/rooms/<code>/ws       the live connection          (logged in; WebSocket)
//   POST /api/rooms/<code>/end      end the room                 (its host or the teacher)
// Each room is one Durable Object ("ToolRoom") named after its code. The list of rooms and who joined is kept in D1
// (tables in cloudflare/migrations/0012_tool_rooms.sql). The rules for each message are in room-logic.ts.
import { DurableObject } from "cloudflare:workers";
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher } from "./teachers";
import {
  ROOM_TOOLS, LIMITS, newCode, normalizeCode, peopleList, joinRefusal, roomMessage, afterLeave, nextCheck,
  type Person, type RoomMeta, type Out,
} from "./room-logic";
import { maySee, onDesk, sheetMessage, sheetPeople, type Drafts, type SheetTag } from "./sheet-live";

interface RoomRow { code: string; host_user_id: number; host_teacher_id: number | null; host_name: string; tool_path: string; tool_name: string; open: number; expires_ms: number }

// A teacher login's room keeps the teacher in host_teacher_id (host_user_id is then only a placeholder).
const ROOM_SQL = `SELECT r.code, r.host_user_id, r.host_teacher_id, COALESCE(t.display_name, u.display_name) AS host_name, r.tool_path, r.tool_name,
    (r.status = 'open' AND r.expires_at > datetime('now')) AS open,
    CAST(strftime('%s', r.expires_at) AS INTEGER) * 1000 AS expires_ms
  FROM tool_rooms r JOIN users u ON u.id = r.host_user_id LEFT JOIN teachers t ON t.id = r.host_teacher_id`;
export const roomHostId = (r: { host_user_id: number; host_teacher_id: number | null }) => (r.host_teacher_id ? -r.host_teacher_id : r.host_user_id);

const roomStub = (env: Env, code: string) => env.ROOMS.get(env.ROOMS.idFromName(code));
const publicRoom = (r: RoomRow) => ({ code: r.code, toolPath: r.tool_path, toolName: r.tool_name, hostName: r.host_name, expiresAt: r.expires_ms });
const NO_ROOM = "No open room with that code. Check the code, or ask for a new one.";

async function endRoom(env: Env, code: string, reason: string) {
  await env.DB.prepare("UPDATE tool_rooms SET status = 'closed', closed_at = datetime('now'), end_reason = ? WHERE code = ? AND status = 'open'")
    .bind(reason, code).run();
  await roomStub(env, code).fetch("https://room/end", { method: "POST", body: JSON.stringify({ reason }) });
}

export async function handleRooms(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (p !== "/api/rooms" && !p.startsWith("/api/rooms/")) return null;
  // Only pages on this site may start, join or end rooms (this also covers the live connection).
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  try {
    // Students and the admin log in as users; other teachers have their own login (id negative here, as on the class board).
    let user: { id: number; display_name: string; role: string; web?: number } | null = await currentUser(request, env);
    let teacherId = 0;
    if (!user) { const t = await currentTeacher(request, env); if (t) { user = { id: -t.id, display_name: t.display_name, role: "teacher" }; teacherId = t.id; } }
    if (!user) return fail("Please log in to start or join a study room.", 401, "login");
    if (user.web === 1) return fail("Study rooms are for Satya Academy tutoring students.", 403, "web"); // no rooms with strangers for open accounts
    const me: Person = { id: user.id, name: user.display_name, role: user.role };

    if (method === "POST" && p === "/api/rooms") {
      const b = await readJson(request);
      const toolPath = text(b.tool, 200), toolName = ROOM_TOOLS[toolPath];
      if (!toolName) return fail("This tool does not have study rooms yet.");
      if (user.role !== "admin") {
        const live = "r.status = 'open' AND r.expires_at > datetime('now')";
        const open = await (teacherId ? env.DB.prepare(`${ROOM_SQL} WHERE r.host_teacher_id = ? AND ${live}`).bind(teacherId)
          : env.DB.prepare(`${ROOM_SQL} WHERE r.host_user_id = ? AND r.host_teacher_id IS NULL AND ${live}`).bind(user.id)).first<RoomRow>();
        if (open && b.replace !== true) return json({ error: `You already have room ${open.code} open.`, code: "has_room", room: publicRoom(open) }, 409);
        if (open) await endRoom(env, open.code, "host started a new room");
      }
      if (teacherId && toolPath !== "/tools/geometry/whiteboard") return fail("Teachers can start practice boards (Whiteboard) here.");
      const placeholder = teacherId ? (await env.DB.prepare("SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1").first<{ id: number }>())?.id : user.id;
      if (!placeholder) return fail("Could not start the room. Please try again.", 500);
      let code = "";
      for (let i = 0; i < 6 && !code; i++) {
        const c = newCode((n) => crypto.getRandomValues(new Uint8Array(n)));
        const r = await env.DB.prepare(`INSERT OR IGNORE INTO tool_rooms (code, host_user_id, host_teacher_id, tool_path, tool_name, expires_at)
          VALUES (?, ?, ?, ?, ?, datetime('now', '+${LIMITS.roomHours} hours'))`).bind(c, placeholder, teacherId || null, toolPath, toolName).run();
        if (r.meta.changes) code = c;
      }
      if (!code) return fail("Could not make a room code. Please try again.", 503);
      const row = await env.DB.prepare(`${ROOM_SQL} WHERE r.code = ?`).bind(code).first<RoomRow>();
      if (!row) return fail("Could not start the room. Please try again.", 500);
      const meta: RoomMeta = { code, hostId: user.id, hostName: user.display_name, toolPath, toolName, expiresAt: row.expires_ms, controllerId: user.id, state: null, v: 0 };
      await roomStub(env, code).fetch("https://room/init", { method: "POST", body: JSON.stringify(meta) });
      return json({ room: publicRoom(row) }, 201);
    }

    const m = p.match(/^\/api\/rooms\/([^/]+)(\/ws|\/end)?$/);
    if (!m) return fail("Not found.", 404);
    const code = normalizeCode(decodeURIComponent(m[1]));
    if (!code) return fail("A room code has 6 letters and numbers, like K7M2QX.", 400);
    const row = await env.DB.prepare(`${ROOM_SQL} WHERE r.code = ?`).bind(code).first<RoomRow>();
    if (!row || !row.open) return fail(NO_ROOM, 404, "no_room");

    if (method === "GET" && !m[2]) return json({ room: publicRoom(row) });

    if (method === "GET" && m[2] === "/ws") {
      if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") return fail("Expected a live connection.", 426);
      // Who is joining is decided here, from the login cookie; the room trusts only this header, which browsers cannot reach.
      return roomStub(env, code).fetch("https://room/ws", { headers: { Upgrade: "websocket", "X-SA-Person": JSON.stringify(me) } });
    }

    if (method === "POST" && m[2] === "/end") {
      const hostId = roomHostId(row);
      if (user.id !== hostId && user.role !== "admin") return fail("Only the room's host or the teacher can end it.", 403);
      await endRoom(env, code, user.role === "admin" && user.id !== hostId ? "ended by the teacher" : "ended by the host");
      return json({ ok: true });
    }
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Rooms API error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// ---------- the live room ----------
interface Tag extends Person { lastReact?: number }

export class ToolRoom extends DurableObject<Env> {
  private meta: RoomMeta | null | undefined;  // undefined = not read from storage yet
  private savedAt = 0;

  private async load(): Promise<RoomMeta | null> {
    if (this.meta === undefined) this.meta = (await this.ctx.storage.get<RoomMeta>("meta")) ?? null;
    return this.meta;
  }
  private async store(meta: RoomMeta, when: "now" | "soon" | undefined) {
    this.meta = meta;
    if (!when) return;
    const now = Date.now();
    if (when === "now" || now - this.savedAt >= LIMITS.saveGapMs) { this.savedAt = now; await this.ctx.storage.put("meta", meta); }
  }
  private sockets(except?: WebSocket) {
    return this.ctx.getWebSockets().filter((ws) => ws !== except && ws.readyState === WebSocket.OPEN);
  }
  private present(except?: WebSocket): Tag[] {
    return this.sockets(except).map((ws) => ws.deserializeAttachment() as Tag).filter(Boolean);
  }
  private send(ws: WebSocket, msg: Record<string, unknown>) { try { ws.send(JSON.stringify(msg)); } catch { /* already gone */ } }
  private deliver(out: Out[], sender?: WebSocket, except?: WebSocket) {
    const all = this.sockets(except);
    for (const o of out) {
      if (o.to === "me") { if (sender) this.send(sender, o.msg); continue; }
      for (const ws of all) if (o.to === "all" || ws !== sender) this.send(ws, o.msg);
    }
  }
  private sayPeople(meta: RoomMeta, except?: WebSocket) {
    this.deliver([{ to: "all", msg: { t: "people", people: peopleList(meta, this.present(except)), controller: meta.controllerId } }], undefined, except);
  }

  // ----- live worksheets (sheet-live.ts): objects named "sheet:<id>" hold only these connections and each student's unsent answers -----
  private desks = new Map<number, Drafts>();
  private async drafts(desk: number): Promise<Drafts> {
    if (!this.desks.has(desk)) this.desks.set(desk, (await this.ctx.storage.get<Drafts>("d:" + desk)) ?? {});
    return this.desks.get(desk)!;
  }
  private async saveDrafts(desk: number, d: Drafts) {
    this.desks.set(desk, d);
    if (Object.keys(d).length) await this.ctx.storage.put("d:" + desk, d); else await this.ctx.storage.delete("d:" + desk);
  }
  private sheetTags(except?: WebSocket) { return this.sockets(except).map((ws) => [ws, ws.deserializeAttachment() as SheetTag | null] as const).filter((x): x is readonly [WebSocket, SheetTag] => !!x[1]?.sheet); }
  private sheetPresence(except?: WebSocket) { const all = this.sheetTags(except), tags = all.map((x) => x[1]); for (const [ws, t] of all) this.send(ws, sheetPeople(t, tags)); }
  private toDesk(desk: number, msg: Record<string, unknown>, except?: WebSocket) { for (const [ws, t] of this.sheetTags(except)) if (onDesk(t, desk)) this.send(ws, msg); }
  private async sheetFetch(path: string, request: Request): Promise<Response> {
    if (path === "/sheet/say") { // a result from learn-sheets.ts: right or wrong, one answer cleared, or the whole sheet started again
      const { desk, msg } = await request.json<{ desk: number; msg: Record<string, unknown> }>();
      if (msg.t === "reload") await this.saveDrafts(desk, {});
      else if (msg.t === "clear" || msg.correct) { const d = { ...(await this.drafts(desk)) }; delete d[String(msg.b)]; await this.saveDrafts(desk, d); }
      this.toDesk(desk, { ...msg, s: desk });
      return new Response("ok");
    }
    const tag = JSON.parse(decodeURIComponent(request.headers.get("X-SA-Sheet") || "null")) as SheetTag | null;
    if (!tag) return new Response("Missing person", { status: 400 });
    const pair = new WebSocketPair(), [client, server] = [pair[0], pair[1]];
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment(tag);
    if (!tag.teacher) this.send(server, { t: "desk", s: tag.id, drafts: await this.drafts(tag.id) });
    this.sheetPresence();
    await this.ctx.storage.deleteAlarm();
    return new Response(null, { status: 101, webSocket: client });
  }
  private async sheetSocketMessage(ws: WebSocket, tag: SheetTag, message: string) {
    const desk = tag.teacher ? tag.watch || 0 : tag.id; let want = 0;
    if (tag.teacher) { try { want = Number(JSON.parse(message).s) || 0; } catch { return; } }
    for (const d of new Set([desk, want])) if (d && maySee(tag, d)) await this.drafts(d);
    const r = sheetMessage(tag, message, (d) => this.desks.get(d) ?? {});
    if (r.tag) ws.serializeAttachment(r.tag);
    if (r.save) await this.saveDrafts(r.save.desk, r.save.drafts);
    for (const o of r.out) if (o.to === "me") this.send(ws, o.msg); else this.toDesk(o.desk!, o.msg, ws);
    if (r.people) this.sheetPresence();
  }

  async fetch(request: Request): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (path.startsWith("/sheet/")) return this.sheetFetch(path, request);
    if (path === "/init" && request.method === "POST") {
      const meta = await request.json<RoomMeta>();
      await this.store(meta, "now");
      await this.ctx.storage.setAlarm(meta.expiresAt);
      return new Response("ok");
    }
    if (path === "/end" && request.method === "POST") {
      const { reason } = await request.json<{ reason: string }>();
      await this.close(reason);
      return new Response("ok");
    }
    if (path === "/ws") {
      const person = JSON.parse(request.headers.get("X-SA-Person") || "null") as Person | null;
      if (!person) return new Response("Missing person", { status: 400 });
      const pair = new WebSocketPair(), [client, server] = [pair[0], pair[1]];
      const meta = await this.load();
      const refusal = joinRefusal(meta, person, this.present(), Date.now());
      if (refusal || !meta) {
        // Accept, explain, close: browsers cannot read the reason from a refused connection.
        server.accept();
        this.send(server, { t: "refused", reason: refusal || "missing" });
        server.close(4000, refusal || "missing");
        return new Response(null, { status: 101, webSocket: client });
      }
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment({ id: person.id, name: person.name, role: person.role } satisfies Tag);
      this.send(server, {
        t: "welcome", code: meta.code, toolPath: meta.toolPath, toolName: meta.toolName, hostId: meta.hostId, hostName: meta.hostName,
        expiresAt: meta.expiresAt, controller: meta.controllerId, v: meta.v, state: meta.state ? JSON.parse(meta.state) : null,
        you: { id: person.id, name: person.name, lead: person.id === meta.hostId || person.role === "admin" },
      });
      this.sayPeople(meta);
      await this.ctx.storage.setAlarm(nextCheck(meta, 1, Date.now()));
      const count = new Set(this.present().map((p) => p.id)).size;
      try {
        await this.env.DB.batch([
          this.env.DB.prepare("INSERT OR IGNORE INTO tool_room_visits (code, user_id) SELECT ?, ? WHERE ? > 0").bind(meta.code, person.id, person.id), // teacher logins (negative ids) aren't users
          this.env.DB.prepare("UPDATE tool_rooms SET peak_people = MAX(peak_people, ?) WHERE code = ?").bind(count, meta.code),
        ]);
      } catch (e) { console.error("Room visit not recorded", e); }
      return new Response(null, { status: 101, webSocket: client });
    }
    return new Response("Not found", { status: 404 });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    if (typeof message !== "string") return;
    if (message === "ping") { this.send(ws, { t: "pong" }); return; }
    const sheetTag = ws.deserializeAttachment() as SheetTag | null;
    if (sheetTag?.sheet) return this.sheetSocketMessage(ws, sheetTag, message);
    const meta = await this.load();
    const tag = ws.deserializeAttachment() as Tag | null;
    if (!meta || !tag) return;
    const result = roomMessage(meta, tag, message, this.present());
    if (result.react) {
      const now = Date.now();
      if (now - (tag.lastReact || 0) < LIMITS.reactGapMs) return; // one reaction every 1.5 seconds
      ws.serializeAttachment({ ...tag, lastReact: now });
    }
    if (result.end) { await this.closeAndRecord(tag.role === "admin" && tag.id !== meta.hostId ? "ended by the teacher" : "ended by the host"); return; }
    await this.store(result.meta, result.save);
    this.deliver(result.out, ws);
  }

  async webSocketClose(ws: WebSocket) { await this.left(ws); }
  async webSocketError(ws: WebSocket) { await this.left(ws); }

  private async left(ws: WebSocket) {
    const wasSheet = (ws.deserializeAttachment() as SheetTag | null)?.sheet;
    try { ws.close(1000, "bye"); } catch { /* already closed */ }
    if (wasSheet) { this.sheetPresence(ws); if (!this.sheetTags(ws).length) await this.ctx.storage.setAlarm(Date.now() + 7 * 86400000); return; } // unsent answers are kept for a week
    const meta = await this.load();
    if (!meta) return;
    const present = this.present(ws);
    const result = afterLeave(meta, present);
    await this.store(result.meta, result.save);
    this.deliver(result.out, undefined, ws);
    this.sayPeople(result.meta, ws);
    if (!present.length) await this.store(result.meta, "now"); // nobody left: keep the latest drawing for whoever comes back
    await this.ctx.storage.setAlarm(nextCheck(result.meta, present.length, Date.now()));
  }

  async alarm() {
    const meta = await this.load();
    if (!meta) { if (!this.ctx.getWebSockets().length) { this.desks.clear(); await this.ctx.storage.deleteAll(); } return; } // an old worksheet room
    const now = Date.now();
    if (now >= meta.expiresAt) return this.closeAndRecord("time ran out");
    if (!this.present().length) return this.closeAndRecord("everyone left");
    await this.ctx.storage.setAlarm(meta.expiresAt);
  }

  private async closeAndRecord(reason: string) {
    const meta = await this.load();
    if (meta) await this.env.DB.prepare("UPDATE tool_rooms SET status = 'closed', closed_at = datetime('now'), end_reason = ? WHERE code = ? AND status = 'open'")
      .bind(reason, meta.code).run();
    await this.close(reason);
  }

  private async close(reason: string) {
    for (const ws of this.ctx.getWebSockets()) {
      this.send(ws, { t: "ended", reason });
      try { ws.close(4000, "ended"); } catch { /* already closed */ }
    }
    this.meta = null;
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
}
