import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const window = {}, document = { getElementById: () => null, head: { insertAdjacentHTML() {} } };
vm.runInNewContext(readFileSync(new URL("../public/course-logo.js", import.meta.url), "utf8"), { window, document });
const logo = (t) => window.courseLogo(t);
const pic = (t) => logo(t).match(/<g>(.*?)<\/g>/s)[1];
const badge = (t) => (logo(t).match(/<text[^>]*>(.*?)<\/text>/) || [])[1] || "";

test("each kind of course gets its own picture", () => {
  const kinds = ["AP Calculus AB", "AP Precalculus", "AP Statistics", "High School Geometry", "SAT Math", "SAT Reading and Writing", "Algebra 2", "Class 10 Math (CBSE / AP State Board)", "Math 8 IM"];
  assert.equal(new Set(kinds.map(pic)).size, kinds.length);
  assert.equal(pic("AP Calculus AB"), pic("AP Calculus BC"));
});

test("the badge is read from the title, and titles never reach the drawing", () => {
  assert.deepEqual(["AP Calculus AB", "AP Calculus BC", "SAT Math", "AP Statistics", "Class 10 Math (CBSE / AP State Board)", "Math 8 IM", "Pre-Calculus 11", "High School Geometry", ""].map(badge), ["AB", "BC", "SAT", "AP", "10", "8", "11", "", ""]);
  assert.ok(!logo('<img src=x onerror=1> Class 9').includes("<img"));
});
