// Math 8 IM: content/math-8, written with scripts/math-8/build.py, and worksheets shown on the course page. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleCoursePacks } = await import("../cloudflare/course-packs.ts"), { handleLearnSheets } = await import("../cloudflare/learn-sheets.ts"), { handleLearn } = await import("../cloudflare/learn.ts"), { handlePlatform } = await import("../cloudflare/platform.ts");
const packs = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => JSON.parse(readFileSync(new URL(`../content/math-8/packs/unit-${n}.json`, import.meta.url), "utf8")));
const sha = (s) => createHash("sha256").update(s).digest("hex"), A = "a".repeat(64), S = "b".repeat(64);

test("9 units, 126 lessons in order, each with a credit line", () => {
  const all = packs.flatMap((p) => p.topics);
  assert.deepEqual(packs.map((p) => p.topics.length), [17, 13, 14, 16, 22, 11, 16, 15, 2]); assert.deepEqual(all.map((t) => t.position), all.map((_, i) => i));
  assert.ok(all.every((t) => t.objectives && t.focus.includes("CC BY 4.0"))); assert.equal(new Set(all.map((t) => t.lesson)).size, 126);
});

test("loading keeps the course's own units and topics, and worksheets appear on the course page with the student's locks", async () => {
  const DB = makeD1(), one = (s) => Object.values(DB.raw.prepare(s).get())[0], old = packs[0].name.replace("–", "-");
  DB.raw.exec(`INSERT INTO users (id,username,display_name,role,password_hash,password_salt) VALUES (1,'admin','Admin','admin','x','y'),(2,'asha','Asha','student','x','y');
    INSERT INTO sessions (token_hash,user_id,expires_at) VALUES ('${sha(A)}',1,datetime('now','+1 day')),('${sha(S)}',2,datetime('now','+1 day'));
    INSERT INTO courses (id,title,published) VALUES (22,'Math 8 IM',1); INSERT INTO enrollments (user_id,course_id) VALUES (2,22);
    INSERT INTO course_units (id,course_id,position,title) VALUES (709,22,1,'${old}'),(785,22,10,'${packs[0].name}');
    INSERT INTO bank_skills (id,course_id,unit_id,title) VALUES (3472,22,785,'Moving in the Plane');
    INSERT INTO student_plans (user_id,course_id,units) VALUES (2,22,'[{"unitId":709,"include":true},{"unitId":785,"include":false}]');`);
  const env = { DB, LEARN_SHEETS: "on", FILES: { put: async () => {} } };
  const call = async (h, path, who, body) => { const r = await h(new Request("https://x" + path, { method: body ? "POST" : "GET", headers: { Cookie: "sa_session=" + who, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }), env); assert.equal(r.status, 200, path); return r.json(); };
  // Imported too early, as on the live site: saved without a lesson, then filed when the lessons are loaded.
  const early = "=== 1.2 Naming the Moves: Class Notes | notes | Math 8 IM | 1.2 Naming the Moves ===\n[[ans: 1]]\n", imp = (text) => call(handleLearnSheets, "/api/teach/lsheets/bulk", A, { text });
  await imp(early + "=== 11.2 Series: Class Notes | notes | Calculus II | 11.2 Series ===\n[[ans: 1]]\n"); assert.equal(one("SELECT COUNT(*) FROM lesson_sheets WHERE lesson_id IS NULL"), 2);
  assert.equal((await call(handleCoursePacks, "/api/course-packs/22", A)).packs.reduce((s, p) => s + p.newLessons, 0), 126);
  for (let i = 0; i < 2; i++) assert.ok((await call(handleCoursePacks, "/api/course-packs/22", A, {})).packs.every((p) => !p.newLessons));
  assert.equal(one("SELECT COUNT(*) FROM lessons WHERE course_id=22"), 126); assert.equal(one(`SELECT COUNT(*) FROM lessons WHERE unit_title='${old}'`), 17);
  assert.equal(one("SELECT title FROM bank_skills WHERE id=3472"), "1.1 Moving in the Plane"); assert.equal(one("SELECT COUNT(*) FROM bank_skills WHERE lesson_id IS NOT NULL"), 126);
  assert.equal(one("SELECT l.title FROM lesson_sheets s JOIN lessons l ON l.id=s.lesson_id"), "1.2 Naming the Moves"); assert.equal(one("SELECT COUNT(*) FROM lesson_sheets WHERE lesson_id IS NULL"), 1);
  DB.raw.exec("UPDATE lesson_sheets SET lesson_id=NULL WHERE title LIKE '1.2%'"); assert.equal((await imp(early)).results[0].status, "updated"); // importing it again files it too, with no second copy
  assert.equal(one("SELECT COUNT(*) FROM lesson_sheets WHERE title LIKE '1.2%'"), 1); assert.equal(one("SELECT COUNT(*) FROM lesson_sheets WHERE lesson_id IS NULL"), 1);
  const file = process.env.MATH8_SHEETS; // a real worksheet file can be tried here too
  const text = file && existsSync(file) ? readFileSync(file, "utf8") : ["notes", "practice", "homework"].map((k) => `=== S ${k} | ${k} | Math 8 IM | 1.1 Moving in the Plane ===\n[[ans: 1]]\n`).join("");
  const done = await call(handleLearnSheets, "/api/teach/lsheets/bulk", A, { text }); assert.ok(done.results.every((r) => r.status === "created" && !r.message), JSON.stringify(done.results));
  const first = (d) => d.lessons.find((l) => l.title.startsWith("1.1 ")).sheets, st = (d) => first(d).map((x) => [x.kind, x.state, !!x.token]);
  const want = [["notes", "open", true], ["practice", "locked", false]]; // homework that is not given is not listed
  assert.deepEqual(st(await call(handleLearn, "/api/learn/courses/22", S)), want); assert.deepEqual(st(await call(handlePlatform, "/api/student/courses/22", S)), want);
  assert.ok(first(await call(handleLearn, "/api/learn/courses/22", A)).every((x) => x.token));
});

test("the loader has no LIKE pattern built from a title: Cloudflare D1 refuses patterns over 50 bytes", () => {
  assert.doesNotMatch(readFileSync(new URL("../cloudflare/course-packs.ts", import.meta.url), "utf8"), /LIKE [a-z]+\.[a-z]+\s*\|\|/i);
});
