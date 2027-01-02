// Class video for revision (cloudflare/class-video.ts, public/class-record.js). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { register } from "node:module";
import { createHash } from "node:crypto";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { makeD1 } = await import("./helpers/d1.mjs");
const { handleClassVideo, cleanClassVideos, forgetStudentMedia, watchable, playlist, videoInfo } = await import("../cloudflare/class-video.ts");

const sha = (s) => createHash("sha256").update(s).digest("hex"), tokens = { admin: "a".repeat(64), asha: "b".repeat(64), ben: "c".repeat(64), other: "d".repeat(64), parent: "e".repeat(64), teacher: "f".repeat(64), wrong: "1".repeat(64) };
globalThis.FixedLengthStream ??= class extends TransformStream { constructor() { super(); } };
async function setup() {
  const DB = makeD1(), q = (s, ...a) => DB.prepare(s).bind(...a).run(), files = new Map(), told = [];
  const FILES = { put: async (k, b) => void files.set(k, new Uint8Array(b)), get: async (k) => files.has(k) ? { size: files.get(k).length, body: new Blob([files.get(k)]).stream() } : null,
    delete: async (k) => void [].concat(k).forEach((x) => files.delete(x)), list: async ({ prefix }) => ({ objects: [...files.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })), truncated: false }) };
  const BOARDS = { idFromName: (n) => n, get: (n) => ({ fetch: async (u, o) => { told.push([n, JSON.parse(o.body)]); return new Response("ok"); } }) };
  const user = (id, name, role) => q("INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (?, ?, ?, ?, 'x', 'x')", id, name, name, role);
  await user(1, "satya", "admin"); await user(2, "asha", "student"); await user(3, "ben", "student"); await user(4, "other", "student");
  const later = "2099-01-01 00:00:00";
  for (const [id, t] of [[1, "admin"], [2, "asha"], [3, "ben"], [4, "other"]]) await q("INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)", id, sha(tokens[t]), later);
  for (const [id, t] of [[5, "teacher"], [6, "wrong"]]) { await q("INSERT INTO teachers (id, display_name, username, active) VALUES (?, ?, ?, 1)", id, t, t); await q("INSERT INTO teacher_sessions (teacher_id, token_hash, expires_at) VALUES (?, ?, ?)", id, sha(tokens[t]), later); }
  await q("INSERT INTO parents (id, username, display_name, password_hash, password_salt) VALUES (7, 'mum', 'Mum', 'x', 'x')"); await q("INSERT INTO parent_students (parent_id, user_id) VALUES (7, 2)");
  await q("INSERT INTO parent_sessions (parent_id, token_hash, expires_at) VALUES (7, ?, ?)", sha(tokens.parent), later);
  await q("INSERT INTO calendar_sources (calendar_id, name, teacher_id) VALUES ('cal', 'Group', 5)");
  for (const u of [2, 3]) await q("INSERT INTO calendar_students (calendar_id, user_id) VALUES ('cal', ?)", u);
  await q("INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at, gcal_status) VALUES (10, 'cal', 'e', 'Algebra', ?, ?, 'confirmed')", new Date(Date.now() - 600000).toISOString(), new Date(Date.now() + 3000000).toISOString());
  const env = { DB, FILES, BOARDS }, cookie = { admin: "sa_session", asha: "sa_session", ben: "sa_session", other: "sa_session", parent: "sa_parent", teacher: TC, wrong: TC };
  const call = (who, path, body) => handleClassVideo(new Request("https://x.test" + path, { method: body === undefined ? "GET" : "POST", headers: who ? { Cookie: `${cookie[who]}=${tokens[who]}` } : {}, ...(body === undefined ? {} : { body: body instanceof Uint8Array ? body : JSON.stringify(body) }) }), env);
  const agree = (id) => call("admin", "/api/admin/classvideos", { action: "consent", id, agree: true });
  const record = async () => { const { id } = await (await call("teacher", "/api/classvideo/class/10/start", {})).json();
    for (const n of [0, 1, 2]) assert.equal((await call("teacher", `/api/classvideo/${id}/part?n=${n}&ms=${n ? 12000 : 0}`, new Uint8Array(200).fill(n + 1))).status, 200); return id; };
  return { env, call, agree, record, files, told, q };
}
const src = await import("node:fs").then((f) => f.readFileSync(new URL("../cloudflare/teachers.ts", import.meta.url), "utf8")), TC = src.match(/const COOKIE = "(\w+)"/)[1];

test("no recording until every family in the class has agreed", async () => {
  const { call, agree, env } = await setup(), s = await env.DB.prepare("SELECT * FROM class_sessions WHERE id = 10").first();
  let r = await call("teacher", "/api/classvideo/class/10/start", {}); assert.equal(r.status, 409); assert.match((await r.json()).error, /asha, ben/);
  assert.equal((await call("parent", "/api/parent/child/2/video-consent", { agree: true })).status, 200);
  assert.equal((await call("parent", "/api/parent/child/3/video-consent", { agree: true })).status, 404, "only their own child");
  r = await call("teacher", "/api/classvideo/class/10/start", {}); assert.equal(r.status, 409); assert.match((await r.json()).error, /: ben \(/);
  assert.equal((await call("admin", "/api/admin/classvideos", { action: "ask", id: 10 })).status, 409);
  await agree(3);
  assert.equal((await videoInfo(env, s)).ok, true);
  assert.equal((await call("wrong", "/api/classvideo/class/10/start", {})).status, 403);
  assert.equal((await call("asha", "/api/classvideo/class/10/start", {})).status, 403);
  assert.equal((await call("teacher", "/api/classvideo/class/10/start", {})).status, 200);
});

test("only the class's people can watch; withdrawing or hiding closes it", async () => {
  const { call, agree, record, env } = await setup(); await agree(2); await agree(3); const id = await record(), list = "/api/classvideo/class/10/index.m3u8", piece = `/api/classvideo/${id}/1.mp4`;
  for (const who of ["admin", "teacher", "asha", "ben", "parent"]) { assert.equal((await call(who, list)).status, 200, who); assert.equal((await call(who, piece)).status, 200, who); }
  for (const who of ["other", "wrong"]) { assert.equal((await call(who, list)).status, 404, who); assert.equal((await call(who, piece)).status, 404, who); }
  assert.equal((await call(null, list)).status, 401); assert.equal((await call(null, piece)).status, 401);
  assert.deepEqual([...await watchable(env.DB, 2)], [10]);
  await call("parent", "/api/parent/child/2/video-consent", { agree: false });
  for (const who of ["asha", "ben", "parent"]) assert.equal((await call(who, piece)).status, 404, who);
  await agree(2); assert.equal((await call("ben", piece)).status, 200);
  await call("admin", "/api/admin/classvideos", { action: "hide", id });
  for (const who of ["asha", "teacher"]) assert.equal((await call(who, piece)).status, 404, who);
  assert.equal((await call("admin", piece)).status, 200);
});

test("the admin can switch recording on for a class, and the download is the whole file", async () => {
  const { call, agree, record, told, env } = await setup(); await agree(2); await agree(3);
  assert.equal((await call("admin", "/api/admin/classvideos", { action: "ask", id: 10 })).status, 200);
  assert.deepEqual(told.at(-1), ["class-10", { to: "teachers", msg: { t: "vask" } }]);
  assert.equal((await videoInfo(env, await env.DB.prepare("SELECT * FROM class_sessions WHERE id = 10").first())).asked, true);
  const id = await record(), r = await call("admin", `/api/classvideo/${id}/download`), b = new Uint8Array(await r.arrayBuffer());
  assert.equal(b.length, 600); assert.deepEqual([b[0], b[200], b[400]], [1, 2, 3]);
  for (const who of ["teacher", "asha", "parent"]) assert.equal((await call(who, `/api/classvideo/${id}/download`)).status, 403);
  assert.equal((await call("asha", "/api/admin/classvideos")).status, 403);
  await call("teacher", `/api/classvideo/${id}/stop`, {});
  assert.equal((await call("teacher", `/api/classvideo/${id}/part?n=3&ms=9`, new Uint8Array(200))).status, 409);
});

test("videos go after 90 days unless kept, and with a deleted student", async () => {
  const { agree, record, env, files, q, call } = await setup(); await agree(2); await agree(3); const a = await record(), b = await record(), now = Date.now();
  await call("admin", "/api/admin/classvideos", { action: "keep", id: b });
  assert.equal(await cleanClassVideos(env, now + 89 * 86400000), 0);
  assert.equal(await cleanClassVideos(env, now + 91 * 86400000), 1);
  assert.deepEqual([...new Set([...files.keys()].map((k) => k.split("/")[1]))], [String(b)]); assert.notEqual(a, b);
  files.set("recordings/10/2/1.webm", new Uint8Array(1)); files.set("recordings/10/3/1.webm", new Uint8Array(1));
  for (const u of [2, 3]) await q("INSERT INTO class_audio (session_id, user_id, speaker, r2_key, mime, started_at) VALUES (10, ?, 'student', ?, 'audio/webm', 'x')", u, `recordings/10/${u}/1.webm`);
  await forgetStudentMedia(env, 2);
  assert.deepEqual([...files.keys()], ["recordings/10/3/1.webm"]);
});

test("a class recorded in two goes plays as one video", () => {
  const t = playlist([{ id: 1, live: false, parts: [{ n: 0, ms: 0 }, { n: 1, ms: 12150 }] }, { id: 2, live: false, parts: [{ n: 0, ms: 0 }, { n: 1, ms: 5000 }, { n: 3, ms: 5000 }] }]);
  assert.match(t, /TARGETDURATION:13/); assert.equal(t.match(/EXT-X-MAP/g).length, 2); assert.equal(t.match(/DISCONTINUITY/g).length, 2); assert.match(t, /#EXT-X-ENDLIST\n$/);
});

test("a class recorded in two parts: the clock goes on from the first part, which is closed", async () => {
  const { call, agree, record, env, q } = await setup(); await agree(2); await agree(3); const a = await record();
  await q("UPDATE class_videos SET last_at = ? WHERE id = ?", new Date(Date.now() - 120000).toISOString(), a);
  const r = await (await call("teacher", "/api/classvideo/class/10/start", {})).json(); assert.equal(r.before, 24000); assert.notEqual(r.id, a);
  const rows = (await env.DB.prepare("SELECT id, ended_at FROM class_videos ORDER BY id").all()).results; assert.ok(rows[0].ended_at); assert.equal(rows[1].ended_at, null);
});

test("class options: recording off, hidden, family download, and who they apply to", async () => {
  const { call, agree, record, env, q } = await setup(); await agree(2); await agree(3);
  const { handleClassOptions, optionsFor, cleanOptions, saveForNew } = await import("../cloudflare/class-options.ts");
  const opt = (who, body, id = 10) => handleClassOptions(new Request(`https://x.test/api/admin/sessions/${id}/options`, { method: body ? "POST" : "GET", headers: { Cookie: `sa_session=${tokens[who]}` }, ...(body ? { body: JSON.stringify(body) } : {}) }), env);
  const s = await env.DB.prepare("SELECT * FROM class_sessions WHERE id = 10").first();
  assert.equal((await opt("asha", { options: {} })).status, 403);
  assert.equal((await (await opt("admin")).json()).from, "usual");
  assert.equal((await opt("admin", { options: { record: false, ask: true } })).status, 200);
  assert.equal((await videoInfo(env, s)).ok, false); assert.equal((await call("teacher", "/api/classvideo/class/10/start", {})).status, 409);
  await opt("admin", { options: { ask: true, hide: true, download: true }, all: true }); // for the whole calendar: replaces this class's own
  const o = await optionsFor(env.DB, 10, "cal"); assert.equal(o.from, "calendar"); assert.equal(o.options.download, false, "a hidden video can't be downloaded");
  { const v = await videoInfo(env, s); assert.deepEqual([v.auto, v.faces, v.asked], [true, true, false]); }
  let id = await record(); assert.equal((await call("asha", `/api/classvideo/${id}/1.mp4`)).status, 404, "hidden");
  await opt("admin", { options: { download: true } }); id = await record();
  assert.equal((await call("asha", `/api/classvideo/${id}/download`)).status, 403, "never for a group");
  await q("DELETE FROM calendar_students WHERE user_id = 3"); id = await record();
  for (const [who, st] of [["asha", 200], ["parent", 200], ["teacher", 403], ["ben", 404]]) assert.equal((await call(who, `/api/classvideo/${id}/download`)).status, st, who);
  await q("INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (11, 'cal', 'abc_1', 'x', 'x', 'x'), (12, 'cal', 'abd_1', 'x', 'x', 'x')");
  await saveForNew(env.DB, "cal", "abc", { draw: false, layout: "board" });
  assert.deepEqual([(await optionsFor(env.DB, 11, "cal")).options.draw, (await optionsFor(env.DB, 12, "cal")).from], [false, "calendar"]);
  assert.deepEqual(cleanOptions("bad json"), cleanOptions({ layout: "<x>", mic: "no" }));
});

test("the recorder's stream is cut into a header and pieces without losing a byte", () => {
  const { Cutter } = createRequire(import.meta.url)("../public/class-record.js");
  const u = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255], box = (k, ...d) => { const b = d.flat(); return [...u(b.length + 8), ...Buffer.from(k), ...b]; };
  const trak = (id, h, scale) => box("trak", box("tkhd", u(0), u(0), u(0), u(id)), box("mdia", box("mdhd", u(0), u(0), u(0), u(scale)), box("hdlr", u(0), u(0), [...Buffer.from(h)])));
  const frag = (at) => [...box("moof", box("traf", box("tfhd", u(8), u(2), u(100)), box("tfdt", u(0), u(at)), box("trun", u(0), u(3)))), ...box("mdat", Array(50).fill(at & 255))];
  const all = new Uint8Array([...box("ftyp", u(1)), ...box("moov", trak(1, "soun", 48000), trak(2, "vide", 1000)), ...[0, 5000, 10000, 15000, 20000].flatMap(frag)]);
  const c = new Cutter(9000), out = []; for (let i = 0; i < all.length; i += 37) out.push(...c.push(all.subarray(i, i + 37))); out.push(...c.flush());
  assert.deepEqual(out.map((x) => [x.n, x.ms]), [[0, 0], [1, 10000], [2, 10000], [3, 300]]);
  assert.deepEqual(Buffer.concat(out.flatMap((x) => x.data.map((d) => Buffer.from(d)))), Buffer.from(all));
});
