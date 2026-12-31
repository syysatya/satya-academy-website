// Advanced Power BI course: content/power-bi, built with scripts/power-bi/build.py. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { loadPack, loadExtras } = await import("../cloudflare/course-packs.ts");
const at = (f) => new URL("../" + f, import.meta.url), read = (f) => readFileSync(at(f), "utf8"), units = readdirSync(at("content/power-bi/packs")).filter((f) => /^unit-/.test(f)).map((f) => JSON.parse(read("content/power-bi/packs/" + f))), extra = JSON.parse(read("content/power-bi/packs/course-work.json")), sql = read("content/power-bi/course.sql"), COURSE = extra.course;
const w = { katex: null, addEventListener() {} }; new Function("window", "document", "esc", read("public/markdown.js"))(w, { addEventListener() {}, head: { insertAdjacentHTML() {}, append() {} }, getElementById: () => null, createElement: () => ({}) }, (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"));
const dax = extra.labs.filter((x) => x.lab === "dax");

test("written lessons have all their parts, valid quizzes and working links", () => {
  const seen = new Set(), spot = [0, 0, 0, 0];
  for (const t of units.flatMap((u) => u.topics)) {
    for (const h of ["**Before you start:**", "## Step by step", "## Where this is used", "## Guided practice", "## Independent practice", "## Common mistakes", "## Key takeaways", "## Homework"]) assert.ok(t.focus.includes(h), `${t.lesson}: ${h}`);
    assert.ok(t.questions.length >= 8 && !t.focus.includes("{{"));
    if (!t.lesson.startsWith("1.")) assert.ok(t.focus.includes("/course-img/"), t.lesson + ": needs a picture");
    for (const m of t.focus.matchAll(/\((\/course-(?:img|files)\/[^)]+)\)/g)) assert.ok(existsSync(at("public" + m[1])), m[1]);
    assert.ok(!w.lessonHtml(t.focus).includes("](/"), t.lesson);
    for (const q of t.questions) { assert.ok([2, 4].includes(q.choices.length) && new Set(q.choices).size === q.choices.length && q.choices[q.correctIndex] && q.explanation && !seen.has(q.stem), q.stem); seen.add(q.stem); if (q.choices.length === 4) spot[q.correctIndex]++; }
  }
  assert.ok(Math.max(...spot) - Math.min(...spot) <= 2 * units.length, "answers are spread over A-D: " + spot);
});
test("the weights add up to 100, every rubric adds up to its score, exams are closed at first", () => {
  assert.equal(Object.values(extra.grading.weights).reduce((a, b) => a + b), 100); assert.deepEqual(extra.grading.weights, { quiz: 10, assignment: 20, project: 20, midterm: 10, capstone: 25, final: 15 });
  for (const x of extra.work) { assert.equal(x.rubric.reduce((s, r) => s + r.points, 0), x.maxScore, x.code); assert.ok(extra.outline.units.some((u) => u.title === x.unit), x.unit); assert.equal(x.open, !["midterm", "final"].includes(x.component)); }
  assert.deepEqual(["assignment", "project", "midterm", "capstone", "final"].map((c) => extra.work.filter((x) => x.component === c).length), [15, 5, 1, 1, 1]);
});
test("every challenge is complete, and its text does not give the checkpoint value away", () => {
  assert.equal(new Set(dax.map((x) => x.category)).size, 10); assert.equal(new Set(extra.labs.map((x) => x.code)).size, extra.labs.length);
  for (const x of extra.labs) {
    for (const k of ["title", "problem", "expected", "checkpoint", "solution", "explanation", "version"]) assert.ok(x[k], `${x.code} ${k}`);
    assert.ok(x.hints.length >= 2 && x.criteria.length >= 3 && Number.isFinite(x.answer) && existsSync(at("public" + x.dataset)), x.code);
    if (Math.abs(x.answer) >= 1000) { const shown = (x.problem + x.expected).replace(/,/g, "").match(/\d+(\.\d+)?/g) || []; assert.ok(!shown.some((n) => Math.abs(Number(n) - x.answer) <= 1), `${x.code} shows ${x.answer}`); }
  }
});
test("DAX solutions: brackets match, and every column and measure exists in the course model", () => {
  const cols = { Sales: "LineID OrderID OrderDate ShipDate CustomerID ProductID StoreID Quantity UnitPrice Discount UnitCost", Products: "ProductID Product Category ListPrice StandardCost", Stores: "StoreID Store City Region", Customers: "CustomerID Customer Segment", Date: "Date Year Quarter MonthNo Month YearMonth Weekday", Targets: "MonthStart Region Target", Metric: "Metric Sort", Increase: "Percent", TopChoice: "N" };
  const known = new Set(["Total Sales", "Total Cost", "Total Profit", ...dax.map((x) => x.solution.split(" =\n")[0])]);
  for (const x of dax) {
    const s = x.solution.replace(/"[^"]*"/g, '""'); assert.equal((s.match(/\(/g) || []).length, (s.match(/\)/g) || []).length, x.code);
    for (const [, t, c] of s.matchAll(/'?(\w+)'?\[([^\]]+)\]/g)) assert.ok(cols[t] && cols[t].split(" ").includes(c), `${x.code}: ${t}[${c}]`);
    for (const [, name] of s.matchAll(/(?<![\w'])\[([^\]]+)\]/g)) assert.ok(known.has(name), `${x.code}: [${name}]`);
  }
  const all = read("scripts/power-bi/check-all.dax"); for (const x of dax) assert.ok(all.includes(`"${x.code}"`) || x.code === "D-010", x.code);
});
test("outline, lessons, graded work and labs load once as a draft; loading again changes nothing but updated labs", async () => {
  const DB = makeD1(), one = (s) => Object.values(DB.raw.prepare(s).get())[0]; let id;
  for (let i = 0; i < 2; i++) {
    DB.raw.exec(sql); id = one("SELECT id FROM courses WHERE published=0"); await loadExtras(DB, id, extra); for (const u of units) await loadPack(DB, id, u);
    assert.deepEqual([one("SELECT COUNT(*) FROM courses"), one("SELECT COUNT(*) FROM course_units WHERE description<>''"), one("SELECT COUNT(*) FROM lessons"), one("SELECT COUNT(*) FROM lessons WHERE content<>''")], [1, 16, 96, 6 * units.length]); assert.equal(one("SELECT COUNT(*) FROM bank_skills"), 6 * units.length); assert.equal((read("cloudflare/power-bi-packs.ts").match(/unit-\d+\.json/g) || []).length, units.length); assert.equal(one("SELECT estimated_minutes FROM lessons WHERE title LIKE '1.1 %'"), 45);
    assert.deepEqual([one("SELECT COUNT(*) FROM assignments"), one("SELECT COUNT(*) FROM course_assessments"), one("SELECT COUNT(*) FROM lab_challenges"), one("SELECT COUNT(*) FROM course_grading")], [23, 23, extra.labs.length, 1]);
    if (!i) DB.raw.exec("UPDATE assignments SET instructions='edited by the teacher' WHERE title LIKE 'Assignment 1:%'; UPDATE lab_challenges SET hints='[]', version='old' WHERE code='D-001'");
  }
  assert.equal(one("SELECT instructions FROM assignments WHERE title LIKE 'Assignment 1:%'"), "edited by the teacher"); assert.notEqual(one("SELECT hints FROM lab_challenges WHERE code='D-001'"), "[]");
  assert.equal(one("SELECT title FROM courses"), COURSE); assert.equal(one("SELECT COUNT(*) FROM course_assessments x JOIN assignments a ON a.id=x.assignment_id WHERE x.component='capstone' AND a.max_score=100"), 1);
});
test("the landing page lists all units and says that this is not a Microsoft certificate", () => {
  const h = read("public/advanced-power-bi.html"); assert.equal((h.match(/<summary>Unit \d+:/g) || []).length, 16); assert.match(h, /not a Microsoft certificate/); for (const n of ["10%", "20%", "25%", "15%"]) assert.ok(h.includes(`<dd>${n}</dd>`));
});
