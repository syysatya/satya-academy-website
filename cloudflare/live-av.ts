// Live class audio/video through Cloudflare Realtime (SFU). The browser never sees the app secret:
//   POST /api/classboard/<sessionId>/av  { op, ... }   (same access as the class board; students only in the class window)
//   op "new"          -> { sessionId, token, iceServers }        a Realtime session for this person
//   op "tracks"       { sessionId, token, sdp?, tracks }        push own tracks (local) or pull others' (remote)
//   op "renegotiate"  { sessionId, token, sdp }                 answer after a pull
//   op "close"        { sessionId, token, mids }                stop pulling tracks
// Who is on video (Realtime session ids and track names) is shared through the class board connection ("av" messages).
// Secrets: REALTIME_APP_ID, REALTIME_APP_SECRET; optional TURN for strict networks: REALTIME_TURN_KEY_ID, REALTIME_TURN_KEY_TOKEN.
import type { Env } from "./worker";
import { fail, json, readJson, type User } from "./platform";

type Row = Record<string, unknown>;
const API = "https://rtc.live.cloudflare.com/v1";
const NAME = /^[A-Za-z0-9_-]{1,100}$/;

async function hmac(secret: string, msg: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg)))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
// A Realtime session may only be used by the person (and class) it was made for.
export const avToken = (secret: string, sid: string, userId: number, classId: number) => hmac(secret, `${sid}.${userId}.${classId}`);

export async function liveAv(request: Request, env: Env, classId: number, user: User, fetcher: typeof fetch = fetch): Promise<Response> {
  const appId = env.REALTIME_APP_ID, secret = env.REALTIME_APP_SECRET;
  if (!appId || !secret) return fail("Video is not switched on yet.", 503, "av_off");
  const b = await readJson(request), op = String(b.op || "");
  const cf = async (method: string, path: string, body?: unknown) => {
    const r = await fetcher(`${API}/apps/${appId}${path}`, { method, headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
    const data = (await r.json().catch(() => ({}))) as Row;
    if (!r.ok || data.errorCode) { console.error("Realtime error", r.status, data.errorCode, data.errorDescription); throw new Error("realtime"); }
    return data;
  };
  try {
    if (op === "new") {
      const s = await cf("POST", "/sessions/new");
      const sid = String(s.sessionId || "");
      let iceServers: unknown[] = [{ urls: "stun:stun.cloudflare.com:3478" }];
      if (env.REALTIME_TURN_KEY_ID && env.REALTIME_TURN_KEY_TOKEN) {
        const t = await fetcher(`${API}/turn/keys/${env.REALTIME_TURN_KEY_ID}/credentials/generate-ice-servers`, { method: "POST",
          headers: { Authorization: `Bearer ${env.REALTIME_TURN_KEY_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ ttl: 4 * 3600 }) });
        const td = (await t.json().catch(() => ({}))) as Row;
        if (t.ok && Array.isArray(td.iceServers)) iceServers = td.iceServers;
      }
      return json({ sessionId: sid, token: await avToken(secret, sid, user.id, classId), iceServers });
    }
    const sid = String(b.sessionId || "");
    if (!NAME.test(sid) || String(b.token || "") !== (await avToken(secret, sid, user.id, classId))) return fail("Video session not recognised. Rejoin.", 403);
    const sdp = typeof b.sdp === "string" && b.sdp.length < 100000 ? b.sdp : "";
    if (op === "tracks") {
      const tracks = (Array.isArray(b.tracks) ? b.tracks : []).slice(0, 16).map((t: Row) => t.location === "local"
        ? { location: "local", mid: String(t.mid || ""), trackName: String(t.trackName || "") }
        : { location: "remote", sessionId: String(t.sessionId || ""), trackName: String(t.trackName || "") })
        .filter((t: Row) => NAME.test(String(t.trackName)) && (t.location === "local" ? /^\d{1,3}$/.test(String(t.mid)) : NAME.test(String(t.sessionId))));
      if (!tracks.length) return fail("No tracks.");
      if (tracks.some((t: Row) => t.location === "local") && !sdp) return fail("Missing offer.");
      return json(await cf("POST", `/sessions/${sid}/tracks/new`, { ...(sdp ? { sessionDescription: { type: "offer", sdp } } : {}), tracks }));
    }
    if (op === "renegotiate") {
      if (!sdp) return fail("Missing answer.");
      return json(await cf("PUT", `/sessions/${sid}/renegotiate`, { sessionDescription: { type: "answer", sdp } }));
    }
    if (op === "close") {
      const mids = (Array.isArray(b.mids) ? b.mids : []).map(String).filter((m: string) => /^\d{1,3}$/.test(m)).slice(0, 16);
      if (!mids.length) return json({ ok: true });
      return json(await cf("PUT", `/sessions/${sid}/tracks/close`, { tracks: mids.map((mid: string) => ({ mid })), force: true }));
    }
    return fail("Unknown request.");
  } catch (error) {
    return fail("The video service did not answer. Try again.", 502);
  }
}
