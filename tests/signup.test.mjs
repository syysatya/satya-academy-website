// Open sign-up (cloudflare/signup.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
register("./helpers/cf-stub.mjs", import.meta.url);
const worker = (await import("../cloudflare/worker.ts")).default;
const { ageFrom } = await import("../cloudflare/signup.ts");

const ORIGIN = "https://satyaacademy.org", CLIENT = "123-abc.apps.googleusercontent.com";
const b64 = (x) => Buffer.from(x).toString("base64url");
const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), kid: "k1" };
globalThis.fetch = async (u) => String(u).includes("oauth2/v3/certs") ? Response.json({ keys: [jwk] }) : Response.json({ success: true });
async function idToken(over = {}, head = {}) {
  const now = Math.floor(Date.now() / 1000);
  const t = b64(JSON.stringify({ alg: "RS256", kid: "k1", ...head })) + "." + b64(JSON.stringify({ iss: "https://accounts.google.com", aud: CLIENT, sub: "g1", email: "Asha@gmail.com", email_verified: true, name: "Asha Rao", iat: now, exp: now + 3600, ...over }));
  return t + "." + b64(new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(t))));
}
function site() {
  const mails = [], DB = makeD1();
  const env = { DB, GOOGLE_CLIENT_ID: CLIENT, TURNSTILE_SECRET: "s", EMAIL: { send: async (m) => { mails.push(m); } }, ASSETS: { fetch: async () => new Response("", { status: 404 }) } };
  const call = async (path, json, cookie = "", origin = ORIGIN) => {
    const r = await worker.fetch(new Request(ORIGIN + path, { method: json === undefined ? "GET" : "POST", headers: { Cookie: cookie, Origin: origin, "Content-Type": "application/json" }, body: json === undefined ? undefined : JSON.stringify(json) }), env, { waitUntil() {} });
    const set = r.headers.getSetCookie().map((c) => c.split(";")[0]);
    return { status: r.status, body: await r.json(), cookie: set.find((c) => /^sa_session=\w/.test(c)) || "", age: set.find((c) => c.startsWith("sa_young")) || "" };
  };
  return { DB, mails, call, link: (kind) => mails.map((m) => m.text.match(new RegExp(`#${kind}=([a-f0-9]{64})`))).filter(Boolean).at(-1)?.[1] };
}
const ADULT = { birthYear: 1990, birthMonth: 1, agree: true }, teenYear = new Date().getUTCFullYear() - 15, TEEN = { birthYear: teenYear, birthMonth: 1, agree: true, parentEmail: "mum@example.com" };
const FORM = { firstName: "Ravi", lastName: "K", email: "ravi@example.com", password: "longenough1", turnstileToken: "t" };

test("age: the birth month counts as not yet reached", () => {
  const now = new Date("2027-01-15T00:00:00Z");
  assert.equal(ageFrom(2014, 1, now), 12); assert.equal(ageFrom(2013, 12, now), 13); assert.equal(ageFrom(2009, 1, now), 17); assert.equal(ageFrom(2030, 1, now), null); assert.equal(ageFrom(2010, 13, now), null);
});

test("Google: new person gives age once, then logs straight in to one account", async () => {
  const s = site(), credential = await idToken();
  let r = await s.call("/api/signup/google", { credential });
  assert.equal(r.body.needDetails, true); assert.equal(r.cookie, "");
  r = await s.call("/api/signup/google", { credential, ...ADULT });
  assert.equal(r.status, 200, JSON.stringify(r.body)); assert.ok(r.cookie);
  const me = await s.call("/api/auth/me", undefined, r.cookie);
  assert.equal(me.body.user.web, true); assert.equal(me.body.user.displayName, "Asha Rao");
  assert.ok((await s.call("/api/signup/google", { credential: await idToken() })).cookie);
  assert.equal(s.DB.raw.prepare("SELECT COUNT(*) AS n FROM users").get().n, 1);
});

test("Google: forged, expired, wrong-app and unverified tokens are refused", async () => {
  const s = site(), now = Math.floor(Date.now() / 1000), good = await idToken(), [h, , sig] = good.split(".");
  const forged = [h, b64(JSON.stringify({ iss: "https://accounts.google.com", aud: CLIENT, sub: "x", email: "a@b.co", email_verified: true, exp: now + 999, iat: now })), sig].join(".");
  for (const c of [forged, await idToken({ exp: now - 999 }), await idToken({ aud: "other" }), await idToken({ email_verified: false }), await idToken({ iss: "https://evil.example" }), await idToken({}, { alg: "none" }), await idToken({}, { kid: "k2" }), "x.y.z", ""])
    assert.equal((await s.call("/api/signup/google", { credential: c, ...ADULT })).status, 401);
  assert.equal((await s.call("/api/signup/google", { credential: good, ...ADULT }, "", "https://evil.example")).status, 403);
});

test("email: no account until the link is opened; the link works once; login by email; password reset", async () => {
  const s = site();
  assert.equal((await s.call("/api/signup/email", { ...FORM, ...ADULT, turnstileToken: "" })).body.code, "turnstile");
  assert.equal((await s.call("/api/signup/email", { ...FORM, ...ADULT })).status, 200);
  assert.equal(s.DB.raw.prepare("SELECT COUNT(*) AS n FROM users").get().n, 0);
  const token = s.link("verify");
  assert.ok((await s.call("/api/signup/verify", { token })).cookie);
  assert.equal((await s.call("/api/signup/verify", { token })).status, 410);
  const login = await s.call("/api/auth/login", { username: "RAVI@example.com", password: FORM.password });
  assert.equal(login.body.user.web, true); assert.ok(login.cookie);
  const name = s.DB.raw.prepare("SELECT username FROM users").get().username;
  assert.equal((await s.call("/api/auth/login", { username: name, password: FORM.password })).status, 401); // only by email
  assert.equal((await s.call("/api/signup/email", { ...FORM, ...ADULT })).status, 200); // does not tell that the account exists
  assert.match(s.mails.at(-1).subject, /already have/);
  await s.call("/api/signup/forgot", { email: FORM.email, turnstileToken: "t" });
  assert.ok((await s.call("/api/signup/reset", { token: s.link("reset"), password: "another-pass" })).cookie);
  assert.equal((await s.call("/api/auth/me", undefined, login.cookie)).status, 401); // other devices are logged out
  assert.equal((await s.call("/api/auth/login", { username: FORM.email, password: FORM.password })).status, 401);
  // Google with the same address opens the same account
  assert.ok((await s.call("/api/signup/google", { credential: await idToken({ sub: "g9", email: FORM.email }) })).cookie);
  assert.equal(s.DB.raw.prepare("SELECT COUNT(*) AS n FROM users").get().n, 1);
});

test("too many emails to one address are stopped", async () => {
  const s = site(); let last; for (let i = 0; i < 6; i++) last = await s.call("/api/signup/forgot", { email: "a@b.co", turnstileToken: "t" });
  assert.equal(last.status, 429);
});

test("under 13 is refused, nothing is saved, and changing the date does not help", async () => {
  const s = site(), kid = { birthYear: new Date().getUTCFullYear() - 10, birthMonth: 1, agree: true };
  const r = await s.call("/api/signup/email", { ...FORM, ...kid });
  assert.equal(r.body.code, "too_young"); assert.ok(r.age);
  assert.match(r.body.error || r.body.message || JSON.stringify(r.body), /You chose January 20/);
  const again = await s.call("/api/signup/email", { ...FORM, ...ADULT }, r.age);
  assert.equal(again.body.code, "too_young"); assert.match(JSON.stringify(again.body), /up to 1 hour/); assert.equal(again.age, ""); // the hour does not start again
  assert.equal(s.DB.raw.prepare("SELECT COUNT(*) AS n FROM web_tokens").get().n, 0);
});

test("13 to 17: a parent is emailed; after 7 days login needs approval; the parent can approve or remove", async () => {
  const s = site(), credential = await idToken();
  assert.equal((await s.call("/api/signup/google", { credential, ...TEEN, parentEmail: "" })).body.code, "need_details");
  assert.equal((await s.call("/api/signup/google", { credential, ...TEEN, parentEmail: "asha@gmail.com" })).status, 400);
  const first = await s.call("/api/signup/google", { credential, ...TEEN });
  assert.ok(first.cookie); assert.equal(s.mails[0].to, "mum@example.com");
  s.DB.raw.exec("UPDATE web_accounts SET created_at = datetime('now','-8 days')");
  assert.equal((await s.call("/api/signup/google", { credential })).body.code, "parent_needed");
  const token = s.link("parent");
  assert.equal((await s.call("/api/signup/parent", { token })).body.name, "Asha Rao");
  await s.call("/api/signup/parent", { token, action: "approve" });
  assert.ok((await s.call("/api/signup/google", { credential })).cookie);
  assert.equal((await s.call("/api/signup/parent", { token, action: "remove" })).body.done, "removed");
  for (const t of ["users", "web_accounts", "sessions", "web_tokens"]) assert.equal(s.DB.raw.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n, 0, t);
});

test("a website learner reaches public courses only, and stays out of the tutoring lists until moved", async () => {
  const s = site(), { cookie } = await s.call("/api/signup/google", { credential: await idToken(), ...ADULT });
  s.DB.raw.exec(`INSERT INTO courses (id, title, published, visibility) VALUES (901,'Open',1,'public'),(902,'Closed',1,'private');
    INSERT INTO lessons (id, course_id, title, content) VALUES (9101,901,'L1','hi'),(9102,902,'L2','secret');
    INSERT INTO lesson_questions (id, lesson_id, position, stem, choices, correct_index, explanation) VALUES (9901,9101,1,'1+1','["1","2"]',1,'');
    INSERT INTO bank_skills (id, course_id, title) VALUES (9201,901,'s'),(9202,902,'s');`);
  assert.equal((await s.call("/api/learn/lessons/9101", undefined, cookie)).status, 200);
  assert.equal((await s.call("/api/learn/lessons/9102", undefined, cookie)).status, 404);
  assert.equal((await s.call("/api/quiz/courses/902/skills", undefined, cookie)).status, 404);
  assert.equal((await s.call("/api/quiz/courses/901/skills", undefined, cookie)).status, 200);
  assert.equal((await s.call("/api/rooms", { tool: "/tools/geometry/whiteboard" }, cookie)).status, 403);
  assert.equal((await s.call("/api/student/bookings", undefined, cookie)).status, 403);
  assert.equal((await s.call("/api/admin/signups", undefined, cookie)).status, 403);
  await s.call("/api/learn/lessons/9101/quiz", { answers: { 9901: 1 } }, cookie);
  const mine = (await s.call("/api/learn/public", undefined, cookie)).body;
  assert.equal(mine.courses.find((c) => c.id === 901).done, 1); assert.equal(mine.user.web, true);
  assert.deepEqual((await s.call("/api/home", undefined, cookie)).body.homes, ["/learn"]);
  assert.deepEqual((await s.call("/api/home")).body.homes, []);
  // the dashboard
  const home = (await s.call("/api/learn/home?since=2000-01-01%2000:00:00", undefined, cookie)).body, c1 = home.courses.find((c) => c.id === 901);
  assert.equal(home.today, 1); assert.equal(c1.correct, 1); assert.equal(c1.done, 1); assert.equal(home.strong, 1); assert.equal(home.weak.length, 0); assert.equal(home.next, null); // its only topic is passed
  assert.ok(!home.courses.some((c) => c.id === 902));
  s.DB.raw.exec("INSERT INTO lessons (id, course_id, title, position) VALUES (9103,901,'L0',-1),(9104,901,'L3',9),(9105,901,'No quiz',5)");
  s.DB.raw.exec("INSERT INTO lesson_questions (id, lesson_id, position, stem, choices, correct_index, explanation) VALUES (9902,9103,1,'a','[\"1\",\"2\"]',1,''),(9903,9104,1,'a','[\"1\",\"2\"]',1,'')");
  assert.equal((await s.call("/api/learn/home", undefined, cookie)).body.next.id, 9104); // the one after, not an earlier gap, nor the topic without a quiz
  const c2 = (await s.call("/api/learn/home", undefined, cookie)).body.courses.find((c) => c.id === 901); assert.equal(c2.topics, 4); assert.equal(c2.total, 3);
  await s.call("/api/learn/lessons/9101/quiz", { answers: { 9901: 0 } }, cookie);
  assert.equal((await s.call("/api/learn/home", undefined, cookie)).body.weak[0].id, 9101);
  assert.equal((await s.call("/api/learn/home")).status, 401);
  // the admin's side
  const { createHash } = await import("node:crypto"), T = "a".repeat(64);
  s.DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (50,'satya','Satya','admin','x','y'); INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${createHash("sha256").update(T).digest("hex")}', 50, datetime('now','+1 day'))`);
  const admin = "sa_session=" + T, learner = (await s.call("/api/admin/signups", undefined, admin)).body.learners[0];
  assert.equal(learner.course, "Open"); assert.equal(learner.email, "asha@gmail.com");
  assert.equal((await s.call("/api/admin/students", undefined, admin)).body.students.length, 0);
  await s.call(`/api/admin/signups/${learner.id}/tutoring`, {}, admin);
  assert.equal((await s.call("/api/admin/students", undefined, admin)).body.students.length, 1);
  // every kind of login is sent back to its own dashboard
  const has = (ch) => createHash("sha256").update(ch.repeat(64)).digest("hex");
  s.DB.raw.exec(`INSERT INTO teachers (id, username, display_name, password_hash, password_salt) VALUES (7,'tt','T','x','y'); INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${has("c")}', 7, datetime('now','+1 day'));
    INSERT INTO parents (id, username, display_name, password_hash, password_salt) VALUES (8,'pp','P','x','y'); INSERT INTO parent_sessions (token_hash, parent_id, expires_at) VALUES ('${has("d")}', 8, datetime('now','+1 day'))`);
  assert.deepEqual((await s.call("/api/home", undefined, admin)).body.homes, ["/teacher", "/teach"]);
  assert.deepEqual((await s.call("/api/home", undefined, cookie)).body.homes, ["/portal", "/learn"]);
  assert.deepEqual((await s.call("/api/home", undefined, "sa_teacher=" + "c".repeat(64))).body.homes, ["/teach"]);
  assert.deepEqual((await s.call("/api/home", undefined, "sa_parent=" + "d".repeat(64))).body.homes, ["/parent"]);
});

test("the sign-up and login pages do not replace browser commands that Google's button needs", async () => {
  const { readFileSync } = await import("node:fs");
  for (const f of ["signup.html", "login.html", "signup.js", "app.js"]) assert.doesNotMatch(readFileSync(new URL("../public/" + f, import.meta.url), "utf8"), /^\s*(?:async )?(?:function\*?|const|let|var) (?:open|close|focus|postMessage)\b/m, f);
});
