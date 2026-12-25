// Python for Beginners lessons (content/python-for-beginners/packs), loaded over the outline. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleCoursePacks } = await import("../cloudflare/course-packs.ts");
const read = (f) => readFileSync(new URL("../content/python-for-beginners/" + f, import.meta.url), "utf8");

test("Units 1 and 2 fill their outline topics once, 15 questions each, and adds no topics", async () => {
  const DB = makeD1(), T = "a".repeat(64), one = (q) => Object.values(DB.raw.prepare(q).get())[0];
  DB.raw.exec(read("outline.sql"));
  DB.raw.exec("INSERT INTO users (id,username,display_name,role,password_hash,password_salt) VALUES (1,'satya','satya','admin','x','y')");
  DB.raw.prepare("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,1,datetime('now','+1 day'))").run(createHash("sha256").update(T).digest("hex"));
  const id = one("SELECT id FROM courses WHERE title='Python for Beginners'");
  const call = async (method) => (await handleCoursePacks(new Request("https://satyaacademy.org/api/course-packs/" + id, { method, headers: { Cookie: "sa_session=" + T }, body: method === "POST" ? "{}" : undefined }), { DB })).json();
  assert.deepEqual((await call("GET")).packs.map((p) => [p.found, p.newQuestions]), [[4, 60], [4, 60]]);
  for (let i = 0; i < 2; i++) {
    assert.ok((await call("POST")).packs.every((p) => p.newQuestions === 0));
    assert.equal(one("SELECT COUNT(*) FROM lessons"), 40); assert.equal(one("SELECT COUNT(*) FROM course_units"), 10);
    assert.equal(one("SELECT COUNT(*) FROM lessons WHERE content LIKE '# Class notes%' AND objectives<>''"), 8);
    assert.equal(one("SELECT COUNT(*) FROM (SELECT lesson_id FROM lesson_questions GROUP BY lesson_id HAVING COUNT(*)=15)"), 8);
    assert.equal(one("SELECT COUNT(*) FROM bank_questions WHERE type='mcq' AND status='live'"), 120);
  }
  for (const n of [1, 2]) for (const t of JSON.parse(read(`packs/unit-${n}.json`)).topics) for (const q of t.questions) assert.ok(new Set(q.choices).size === 4 && q.choices[q.correctIndex] && q.explanation);
});
