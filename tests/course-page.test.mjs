// Course cards and course page (public/course-page.js). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const w = {}, src = (f) => readFileSync(new URL("../public/" + f, import.meta.url), "utf8");
new Function("window", "esc", "courseArt", "fileUrl", src("course-page.js"))(w, (s) => String(s).replace(/</g, "&lt;"), () => "", (k) => k);
const L = (id, unitTitle, x = {}) => ({ id, unitTitle, title: "T" + id, questionCount: 15, completed: 0, quizBest: null, ...x });

test("units: number, state, average and exam share", () => {
  const us = w.CoursePage.unitsOf("AP Precalculus", [L(1, "Unit 0: Start", { completed: 1, quizBest: 100 }), L(2, "Unit 1: Polynomials", { completed: 1, quizBest: 90 }), L(3, "Unit 1: Polynomials", { quizBest: 50 }), L(4, "Unit 4: Vectors")]);
  assert.deepEqual(us.map((u) => [u.no, u.short, u.state, u.avg, u.share]), [[0, "Start", "done", 100, undefined], [1, "Polynomials", "doing", 70, [30, 40]], [4, "Vectors", "new", null, 0]]);
  assert.equal(w.CoursePage.progress(us).percent, 50); // only Unit 1 counts towards the exam, and half of it is done
});
test("a course without exam shares counts topics; the card shows chapters and no made-up score", () => {
  const ls = [L(1, "Chapter 1: Real Numbers", { completed: 1, quizBest: 80 }), L(2, "Chapter 2: Polynomials"), L(3, "Chapter 2: Polynomials"), L(4, "Chapter 2: Polynomials")];
  const p = w.CoursePage.progress(w.CoursePage.unitsOf("Class 10 Math", ls)); assert.deepEqual([p.weighted, p.percent], [false, 25]);
  const card = w.courseCard({ id: 1, title: "Class 10 Math", lessonsTotal: 4, lessonsDone: 1, lessons: ls });
  assert.match(card, /2 chapters · 4 topics/); assert.match(card, /<b>80%<\/b>/); assert.match(card, /<b>12\/15<\/b>/); assert.match(card, /<b>1\/2<\/b>/);
  assert.deepEqual(["AP Calculus AB", "SAT Math", "Python for Beginners", "Pre-Calculus 11", "AP Computer Science A", "Microsoft Excel – Beginner to Advanced", "Power BI"].map(w.courseGroup), ["AP", "SAT", "Coding", "School", "AP", "Data", "Data"]);
  assert.match(w.courseCard({ id: 2, title: "New <x>", lessonsTotal: 0, lessonsDone: 0, lessons: [] }), /New &lt;x>[\s\S]*Lessons coming soon[\s\S]*<b>–<\/b>/);
});
