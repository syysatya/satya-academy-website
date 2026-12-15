// Course plan import (cloudflare/plan-templates.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handlePlanTemplates } = await import("../cloudflare/plan-templates.ts");
const { handleTeachers } = await import("../cloudflare/teachers.ts");
const { handlePlatform } = await import("../cloudflare/platform.ts");

const ADMIN = "a".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex"), admin = `sa_session=${ADMIN}`;
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day'));
    INSERT INTO courses (id, title) VALUES (5, 'Algebra 1');
    INSERT INTO course_units (id, course_id, position, title) VALUES (50, 5, 1, 'Linear Equations');
    INSERT INTO bank_skills (id, course_id, unit_id, title, position) VALUES (500, 5, 50, 'Solve one-step equations', 1), (501, 5, NULL, 'Graph a line', 1);`);
  return DB;
}
async function call(DB, fn, path, body, cookie) {
  const init = { method: body === undefined ? "GET" : "POST", headers: cookie ? { Cookie: cookie } : {} };
  if (body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
  const res = await fn(new Request("https://satyaacademy.org" + path, init), { DB });
  return { status: res.status, body: await res.json() };
}
const units = [
  { title: "linear equations", weeks: 3, topics: ["Solve one-step equations", "Solve two-step equations"] },
  { title: "Graphing", weeks: 2, topics: ["Graph a line", "Slope"] },
];

test("dry run counts new units and topics, then import reuses existing ones and saves the plan", async () => {
  const DB = setup();
  const dry = await call(DB, handlePlanTemplates, "/api/teach/plans/import", { courseId: 5, units, dryRun: true }, admin);
  assert.equal(dry.status, 200);
  assert.deepEqual([dry.body.units, dry.body.topics, dry.body.newUnits, dry.body.newTopics], [2, 4, 1, 2]);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM course_units").get().n, 1, "dry run writes nothing");
  const r = await call(DB, handlePlanTemplates, "/api/teach/plans/import", { courseId: 5, name: "Alg 1 – 9 months", units }, admin);
  assert.equal(r.status, 201);
  const g = DB.raw.prepare("SELECT id FROM course_units WHERE title = 'Graphing'").get().id;
  const plan = DB.raw.prepare("SELECT units FROM course_plan_templates WHERE id = ?").get(r.body.id);
  assert.deepEqual(JSON.parse(plan.units), [{ unitId: 50, weeks: 3 }, { unitId: g, weeks: 2 }]);
  assert.equal(DB.raw.prepare("SELECT unit_id u FROM bank_skills WHERE id = 501").get().u, g, "loose topic placed in its unit");
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM bank_skills WHERE course_id = 5").get().n, 4);
  // the plan shows up in the normal list
  const list = await call(DB, handlePlanTemplates, "/api/teach/plans", undefined, admin);
  assert.equal(list.body.plans.length, 1);
});

test("admin can import into a new course; teachers cannot import", async () => {
  const DB = setup();
  const r = await call(DB, handlePlanTemplates, "/api/teach/plans/import", { newCourse: { title: "Geometry", grade: "10" }, name: "Geo", units }, admin);
  assert.equal(r.status, 201);
  assert.equal(DB.raw.prepare("SELECT published p FROM courses WHERE title = 'Geometry'").get().p, 0, "new course starts unpublished");
  await call(DB, handleTeachers, "/api/admin/teachers", { name: "Priya", username: "priya", password: "secret123" }, admin);
  const login = await handlePlatform(new Request("https://satyaacademy.org/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "priya", password: "secret123" }) }), { DB });
  const cookie = login.headers.get("Set-Cookie").split(";")[0];
  assert.equal((await call(DB, handlePlanTemplates, "/api/teach/plans/import", { newCourse: { title: "Calc" }, name: "x", units }, cookie)).status, 403);
  assert.equal((await call(DB, handlePlanTemplates, "/api/teach/plans/import", { courseId: 5, name: "x", units: [] }, cookie)).status, 403, "teachers cannot import at all");
});
