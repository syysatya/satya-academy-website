// The chapter and lesson view of a student's worksheets (public/ws-plan.js), shared by the student portal and the teacher's student page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const read = (f) => readFileSync(new URL("../public/" + f, import.meta.url), "utf8");
function load(open = "") {
  const el = () => ({ appendChild() {}, set textContent(v) {} }), w = {};
  vm.runInNewContext(read("ws-plan.js"), { window: w, document: { createElement: el, head: el(), addEventListener() {} }, sessionStorage: { getItem: () => open, setItem() {} } });
  return w.WsPlan;
}
const base = { lesson: "1.1 A", unit: "Unit 1", course: "AP Precalculus", inPlan: true, choice: null, due: "", late: false, after: "", total: 4, solved: 0, done: false, saved: false };
const items = [
  { ...base, id: 1, token: "t1", title: "1.1 A: Class Notes", kind: "notes", access: "open", done: true, solved: 4 },
  { ...base, id: 2, token: "", title: "1.1 A: Practice", kind: "practice", access: "locked", after: "1.1 <b>" },
  { ...base, id: 3, token: "t3", title: "1.1 A: Homework 2", kind: "homework", access: "open", due: "2026-12-30", late: true },
  { ...base, id: 4, token: "t4", title: "2.1 C: Class Notes", kind: "notes", unit: "Unit 2", lesson: "2.1 C", access: "open" },
];
test("chapters come in plan order with homework on top; homework is not counted in the progress", () => {
  const h = load().html(items, { key: "me" });
  assert.ok(h.indexOf("ASSIGNED HOMEWORK (1)") < h.indexOf("Unit 1") && h.indexOf("<b>Unit 1") < h.indexOf("<b>Unit 2"));
  assert.match(h, /1 of 3 worksheets finished/); assert.match(h, /1 of 2 finished/); assert.match(h, /Late/);
});
test("a chapter: a student cannot open a locked worksheet and has no teacher menu; names are escaped", () => {
  const h = load("AP Precalculus|Unit 1").html(items, { key: "me" });
  assert.match(h, /Learn and practice 1\/2/); assert.match(h, /href="\/learn-sheet\?t=t1"/); assert.match(h, /Homework 2/); assert.match(h, /data-why="Opens after “1\.1 &lt;b&gt;”/);
  assert.ok(!h.includes("wp-menu") && !h.includes("data-ws-") && !h.includes("2.1 C"));
});
test("the teacher opens the student's copy, and can unlock, give and take back", () => {
  const h = load("AP Precalculus|Unit 1").html(items.map((x) => ({ ...x, token: "t" + x.id })), { key: "s5", teacher: true, studentId: 5 });
  assert.match(h, /href="\/learn-sheet\?t=t2&s=5"/); assert.match(h, /data-ws-acc="2" data-v="1"/); assert.match(h, /data-ws-give="3"/); assert.match(h, /data-ws-take="3"/);
  for (const f of ["portal.html", "teach.html"]) assert.ok(read(f).includes('src="/ws-plan.js"') && read(f).includes("WsPlan.bind("), f);
});
