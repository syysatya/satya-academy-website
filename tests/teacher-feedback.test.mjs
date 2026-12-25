// Teacher feedback and photos (cloudflare/teacher-feedback.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
register("./helpers/cf-stub.mjs", import.meta.url);
const { handleTeacherFeedback, praiseList } = await import("../cloudflare/teacher-feedback.ts");
const { handleClassBoard } = await import("../cloudflare/class-board.ts");
const { handleTeacherProfile, youtubeId } = await import("../cloudflare/teacher-profile.ts");
const sha = (s) => createHash("sha256").update(s).digest("hex"), K = { admin: "a", student: "b", teacher: "c", other: "d", parent: "e" };
const cookie = (w) => `${{ admin: "sa_session", student: "sa_session", teacher: "sa_teacher", other: "sa_teacher", parent: "sa_parent" }[w]}=${K[w].repeat(64)}`;
function setup() {
  const DB = makeD1(), files = new Map(), T = (h) => new Date(Date.now() + h * 3600e3).toISOString(), x = (w) => `'${sha(K[w].repeat(64))}'`, day = "datetime('now','+1 day')";
  DB.raw.exec(`INSERT INTO users (id,username,display_name,role,password_hash,password_salt) VALUES (1,'satya','Satya','admin','x','y'),(2,'asha','Asha Rao','student','x','y');
    INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (${x("admin")},1,${day}),(${x("student")},2,${day});
    INSERT INTO teachers (id,display_name,user_id,username,created_at) VALUES (1,'Satya',1,NULL,'2020-01-01 00:00:00'),(5,'Priya K',NULL,'priya','2020-01-01 00:00:00'),(6,'Hina',NULL,'hina','2020-01-01 00:00:00');
    INSERT INTO teacher_sessions (token_hash,teacher_id,expires_at) VALUES (${x("teacher")},5,${day}),(${x("other")},6,${day});
    INSERT INTO parents (id,username,display_name,password_hash,password_salt) VALUES (3,'mom','Meera','x','y'); INSERT INTO parent_students VALUES (3,2);
    INSERT INTO parent_sessions (token_hash,parent_id,expires_at) VALUES (${x("parent")},3,${day});
    INSERT INTO calendar_sources (calendar_id,name,teacher_id) VALUES ('c','Asha',5); INSERT INTO calendar_students VALUES ('c',2);`);
  const add = (id, h) => DB.raw.prepare("INSERT INTO class_sessions (id,calendar_id,event_id,title,start_at,end_at) VALUES (?,'c',?,'Math',?,?)").run(id, "e" + id, T(h), T(h + 0.5));
  for (let i = 1; i <= 12; i++) add(i, -i * 24);
  const env = { DB, FILES: { put: async (k, v, o) => files.set(k, { v, o }), get: async (k) => files.has(k) ? { body: files.get(k).v, httpMetadata: files.get(k).o.httpMetadata } : null, delete: async (k) => { files.delete(k); } } };
  const call = async (who, path, body, fn = handleTeacherFeedback) => { const form = body instanceof FormData;
    const r = await fn(new Request("https://s.org" + path, { method: body ? "POST" : "GET", headers: { ...(who ? { Cookie: cookie(who) } : {}), ...(form ? {} : { "Content-Type": "application/json" }) }, body: form ? body : body && JSON.stringify(body) }), env);
    return { status: r.status, type: r.headers.get("Content-Type"), body: /json/.test(r.headers.get("Content-Type")) ? await r.json() : null }; };
  const rate = (id, b) => call("student", `/api/classboard/${id}/feedback`, b, handleClassBoard);
  return { DB, files, call, rate };
}

test("a student's low rating and comment reach only the admin; the teacher sees praise and shared words without a name", async () => {
  const { call, rate } = setup();
  assert.equal((await rate(1, { rating: 2, text: "Too fast for me", praise: ["patient", "hack"] })).status, 200);
  assert.equal((await rate(2, { rating: 5, text: "Loved the triangles" })).status, 200);
  let g = await call("teacher", "/api/teach/growth");
  assert.deepEqual([g.body.classes, g.body.students, g.body.student, g.body.parent, g.body.comments.length], [12, 1, null, null, 0]);
  assert.deepEqual(g.body.praise, [{ label: "Very patient", n: 1 }]); assert.deepEqual([g.body.reached, g.body.next], [10, 25]);
  assert.doesNotMatch(JSON.stringify(g.body), /Too fast|Loved|Asha/);
  assert.equal((await call("admin", "/api/admin/teacher-feedback?count=1")).body.newCount, 2);
  const t = (await call("admin", "/api/admin/teacher-feedback")).body.teachers.find((x) => x.id === 5); assert.equal(t.student.stars, 3.5); assert.equal(t.feedback.length, 2);
  const f = t.feedback.find((x) => x.rating === 5);
  assert.equal((await call("teacher", "/api/admin/teacher-feedback/share", { kind: "student", id: f.id, person: f.person, share: 1 })).status, 403);
  await call("admin", "/api/admin/teacher-feedback/share", { kind: "student", id: f.id, person: f.person, share: 1 });
  g = await call("teacher", "/api/teach/growth"); assert.deepEqual(g.body.comments.map((c) => [c.from, c.text]), [["A student", "Loved the triangles"]]); assert.doesNotMatch(JSON.stringify(g.body), /Asha|Too fast/);
  await rate(2, { rating: 1, text: "Changed my mind" }); assert.equal((await call("teacher", "/api/teach/growth")).body.comments.length, 0, "an edited comment must be shared again");
  assert.equal((await call("other", "/api/teach/growth")).body.praise.length, 0);
  assert.deepEqual(praiseList("x"), []);
});

test("the star average appears after 10 ratings and counts every rating", async () => {
  const { call, rate } = setup();
  for (let i = 1; i <= 9; i++) await rate(i, { rating: 5 }); assert.equal((await call("teacher", "/api/teach/growth")).body.student, null);
  await rate(10, { rating: 1 }); const g = (await call("teacher", "/api/teach/growth")).body; assert.deepEqual([g.student, g.parent], [{ stars: 4.6, ratings: 10 }, null], "parents are counted apart");
});

test("parents are asked after 10 classes, once", async () => {
  const { DB, call } = setup(), url = "/api/parent/child/2/teacher-feedback";
  assert.deepEqual((await call("parent", url)).body.due.map((t) => [t.id, t.classes]), [[5, 12]]);
  assert.equal((await call("parent", url, { teacherId: 5 })).status, 400); assert.equal((await call("parent", url, { teacherId: 6, rating: 5 })).status, 409);
  assert.equal((await call("parent", url, { teacherId: 5, rating: 4, scores: { clarity: 5, preparation: 9 }, praise: ["clear"], text: "Good", consent: true })).status, 200);
  assert.equal((await call("parent", url)).body.due.length, 0); assert.equal((await call("parent", url, { teacherId: 5, rating: 5 })).status, 409);
  const t = (await call("admin", "/api/admin/teacher-feedback")).body.teachers.find((x) => x.id === 5); assert.deepEqual([t.scores.clarity, t.scores.preparation, t.feedback[0].consent], [5, null, 1]);
  assert.equal((await call("parent", "/api/parent/child/1/teacher-feedback")).status, 404); assert.equal((await call(null, url)).status, 401);
  DB.raw.exec("DELETE FROM parent_feedback; INSERT INTO class_attendance (session_id,user_id,mark) VALUES (1,2,'no_show'),(2,2,'no_show'),(3,2,'cancelled')"); assert.equal((await call("parent", url)).body.due.length, 0, "only classes that happened count");
});

test("photo: only real pictures, replaced and removed cleanly, avatar by gender, kept when the profile is edited", async () => {
  const { call, files } = setup(), form = (bytes) => { const f = new FormData(); f.append("photo", new File([new Uint8Array(bytes)], "p.jpg", { type: "image/jpeg" })); return f; }, JPG = [0xff, 0xd8, 0xff, 1];
  assert.equal((await call("teacher", "/api/teach/profile/photo", form([60, 115, 118, 103]))).status, 400);
  assert.equal((await call("teacher", "/api/teach/profile/photo", form(JPG))).status, 200); assert.equal((await call("teacher", "/api/teach/profile/photo", form(JPG))).status, 200); assert.equal(files.size, 1);
  assert.equal((await call(null, "/api/teacher-photo/5")).type, "image/jpeg"); assert.equal((await call(null, "/api/teacher-photo/6")).status, 404);
  await call("teacher", "/api/teach/profile/avatar", { gender: "f" }); await call("teacher", "/api/teach/profile", { bio: "Hello" }, handleTeacherProfile);
  const pub = (await call(null, "/api/teachers", undefined, handleTeacherProfile)).body.teachers[0]; assert.match(pub.photo, /^\/api\/teacher-photo\/5\?v=/); assert.equal(pub.gender, "f");
  assert.equal((await call("student", "/api/teach/profile/photo", form(JPG))).status, 401);
  assert.equal((await call("admin", "/api/admin/teacher-feedback/5/photo/delete", {})).status, 200); assert.equal(files.size, 0); assert.equal((await call("teacher", "/api/teach/growth")).body.photo, "");
});

test("the admin's notes reach only that teacher", async () => {
  const { call } = setup();
  await call("admin", "/api/admin/teacher-feedback/note", { teacherId: 5, kind: "idea", text: "Try a 2-minute recap" });
  assert.equal((await call("teacher", "/api/teach/growth")).body.notes[0].text, "Try a 2-minute recap"); assert.equal((await call("other", "/api/teach/growth")).body.notes.length, 0);
});

test("the public list: only filled-in, active, visible teachers; the admin can fill in, hide and show one", async () => {
  const { DB, call } = setup(), pub = async () => (await call(null, "/api/teachers", undefined, handleTeacherProfile)).body.teachers, ad = (p, b, who = "admin") => call(who, "/api/admin/teacher-profiles/" + p, b, handleTeacherProfile);
  assert.equal((await pub()).length, 0);
  assert.equal((await ad("5/edit", { subjects: "SAT English, Grammar", experienceYears: "4", bio: "Hi" }, "teacher")).status, 403);
  assert.equal((await ad("5/edit", { subjects: "SAT English, Grammar", experienceYears: "4", bio: "Hi" })).status, 200);
  const [x] = await pub(); assert.deepEqual([x.name, x.subjects, x.experienceYears, x.classes], ["Priya K", ["SAT English", "Grammar"], 4, 0], "12 classes: below the first public milestone");
  assert.deepEqual(["rating", "stars", "praise", "hidden", "pending", "username"].filter((k) => k in x), []);
  await ad("5/website", { show: false }); assert.equal((await pub()).length, 0); await ad("5/website", { show: true }); assert.equal((await pub()).length, 1);
  DB.raw.exec("UPDATE teachers SET active = 0 WHERE id = 5"); assert.equal((await pub()).length, 0); assert.equal((await ad("99/website", { show: true })).status, 404);
});

test("classes of other companies (Glimpse needed off) are not counted as Satya Academy classes", async () => {
  const { DB, call } = setup(); assert.equal((await call("teacher", "/api/teach/growth")).body.classes, 12);
  DB.raw.exec("INSERT INTO calendar_sources (calendar_id,name,teacher_id,needs_log) VALUES ('cy','Code Young',5,0); INSERT INTO calendar_students VALUES ('cy',2); INSERT INTO class_sessions (calendar_id,event_id,title,start_at,end_at) VALUES ('cy','z','CY','2026-01-05T10:00:00.000Z','2026-01-05T11:00:00.000Z'),('c','y2k','Math','2000-01-01T00:00:00.000Z','2000-01-02T00:00:00.000Z')");
  const g = (await call("teacher", "/api/teach/growth")).body; assert.deepEqual([g.classes, g.students], [12, 1]);
});

test("name and video wait for the admin; country saves at once; only YouTube links", async () => {
  const { DB, call } = setup(), P = "/api/teach/profile", save = (b) => call("teacher", P, b, handleTeacherProfile), name = () => DB.raw.prepare("SELECT display_name AS n FROM teachers WHERE id = 5").get().n;
  const pub = async () => (await call(null, "/api/teachers", undefined, handleTeacherProfile)).body.teachers[0];
  assert.equal((await save({ name: "Priya K", country: "in", bio: "Hi" })).body.pending, false); assert.equal((await pub()).country, "IN");
  assert.equal((await save({ name: "Priya K", bio: "Hi", video: "https://example.com/x" })).status, 400);
  assert.equal((await save({ name: "Priya Kumari", country: "IN", bio: "Hi", video: "https://www.youtube.com/watch?app=x&v=abcdefghi_1&t=3" })).body.pending, true);
  assert.equal(name(), "Priya K"); assert.equal((await pub()).video, "");
  await call("admin", "/api/admin/teacher-profiles/5", { approve: true }, handleTeacherProfile); assert.equal(name(), "Priya Kumari"); assert.equal((await pub()).video, "abcdefghi_1");
  assert.equal((await save({ bio: "Hi" })).body.pending, false, "an old open page keeps the name, country and video"); assert.deepEqual([name(), (await pub()).country, (await pub()).video], ["Priya Kumari", "IN", "abcdefghi_1"]);
  for (const v of ["https://youtu.be/abcdefghi_1?si=z", "youtube.com/shorts/abcdefghi_1", "https://m.youtube.com/live/abcdefghi_1"]) assert.equal(youtubeId(v), "abcdefghi_1"); for (const v of ["https://evil.com/youtu.be/abcdefghi_1", "javascript:abcdefghi_1"]) assert.equal(youtubeId(v), null);
});
