// Teacher-built courses and the worksheet generator. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handlePlanTemplates } = await import("../cloudflare/plan-templates.ts");
const { handleWorksheets } = await import("../cloudflare/worksheets.ts");
const { startTeacherSession } = await import("../cloudflare/teachers.ts");
const sha = (s) => createHash("sha256").update(s).digest("hex");
async function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO teachers (id, display_name, username, password_hash, password_salt, must_change_password) VALUES (5, 'Mohana', 'sa_mohana', 'x', 'y', 0);
    INSERT INTO courses (id, title, published) VALUES (2, 'AP Calculus AB', 1);`);
  const env = { DB }, tok = await startTeacherSession(env, 5);
  return { DB, env, H: { Cookie: `sa_teacher=${tok}`, "Content-Type": "application/json" } };
}
const post = (path, H, body) => new Request("https://x" + path, { method: "POST", headers: H, body: JSON.stringify(body) });
test("a teacher builds their own course by hand, but can't import or reuse a shared course name", async () => {
  const { DB, env, H } = await setup();
  let r = await handlePlanTemplates(post("/api/teach/plans/import", H, { name: "x", courseId: 2, units: [{ title: "U", topics: ["a"] }] }), env);
  assert.equal(r.status, 403);
  r = await handlePlanTemplates(post("/api/teach/plans/import", H, { manual: true, newCourse: { title: "AP Calculus AB" }, name: "x", units: [{ title: "U", topics: ["a"] }] }), env);
  assert.equal(r.status, 409);
  r = await handlePlanTemplates(post("/api/teach/plans/import", H, { manual: true, newCourse: { title: "Grade 8 Math", grade: "8" }, name: "G8",
    units: [{ title: "Linear equations", weeks: 2, topics: [{ title: "One-step", classes: 1 }, { title: "Two-step", classes: 2 }] }] }), env);
  assert.equal(r.status, 201);
  const plan = JSON.parse(DB.raw.prepare("SELECT units FROM course_plan_templates").get().units)[0];
  assert.equal(plan.classes, 3); assert.equal(plan.lessons[1].classes, 2);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM bank_skills").get().n, 2);
});
test("worksheet: saved by the teacher; students' link has no answer key", async () => {
  const { env, H } = await setup();
  const r = await handleWorksheets(post("/api/teach/worksheets", H, { meta: { subject: "Algebra", lesson: "Two-step", difficulty: "Easy" }, items: [{ q: "Solve $2x+3=7$", a: "$x=2$" }] }), env);
  const { token } = await r.json();
  const pub = await (await handleWorksheets(new Request("https://x/api/worksheet/" + token + "?key=1"), env)).json();
  assert.equal(pub.key, false); assert.equal(pub.items[0].a, undefined);
  const mine = await (await handleWorksheets(new Request("https://x/api/worksheet/" + token + "?key=1", { headers: H }), env)).json();
  assert.equal(mine.items[0].a, "$x=2$");
});
