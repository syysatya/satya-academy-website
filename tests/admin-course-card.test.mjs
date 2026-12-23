// Admin course cards (public/teacher-builder.js) use the same card as the student portal. Run with: node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (f) => readFileSync(new URL("../public/" + f, import.meta.url), "utf8");
const window = { addEventListener() {} }, document = { addEventListener() {}, getElementById: () => null, head: { insertAdjacentHTML() {} } };
const ctx = vm.createContext({ window, document, esc: (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;") });
vm.runInContext(read("course-logo.js"), ctx); ctx.courseArt = window.courseArt;
vm.runInContext(read("teacher-builder.js"), ctx);
const card = (c) => ctx.adminCourseCard({ id: 4, title: "Honors Calculus", grade: "", lessonCount: 0, studentCount: 1, published: 0, archivedAt: null, ...c }, "data-open");

test("the card has the banner, the numbers and the status, and warns about a draft with students", () => {
  assert.match(card({}), /data-open="4"[\s\S]*cp-banner[\s\S]*Topics<\/small><b>0<[\s\S]*Students<\/small><b>1<[\s\S]*Draft[\s\S]*can't see this draft/);
  assert.doesNotMatch(card({ published: 1 }), /can't see/); assert.match(card({ published: 1 }), /Published/);
  assert.doesNotMatch(card({ archivedAt: "2026-12-01" }), /can't see/); assert.match(card({ title: "<b>x" }), /&lt;b>x/);
});
