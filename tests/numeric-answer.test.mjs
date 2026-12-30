// Typed number answers (cloudflare/numeric-answer.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { sameNumber, numericRight, parseAnswers } = await import("../cloudflare/numeric-answer.ts");
const { normalizeBankQuestion } = await import("../cloudflare/bank-rules.ts");

test("equal values are right however they are written", () => {
  for (const s of ["3/2", "6/4", "1.5", "1.50", "+1.5", " 1.5 ", "3 / 2", "01.5"]) assert.ok(sameNumber(s, "3/2"), s);
  for (const s of ["-7", "\u22127", "-7.0", "-14/2"]) assert.ok(sameNumber(s, "-7"), s);
  assert.ok(sameNumber(".5", "0.5") && sameNumber("1,200", "1200") && sameNumber("0", "-0") && sameNumber("0.30", "3/10"));
});
test("long decimals may be cut or rounded, but must fill the answer space", () => {
  for (const s of [".6666", ".6667", "0.666", "0.667", "0.6667", "2/3"]) assert.ok(sameNumber(s, "2/3"), s);
  for (const s of [".67", "0.66", "0.67", ".666", ".6665", "0.668", "-.6667"]) assert.ok(!sameNumber(s, "2/3"), s);
  assert.ok(sameNumber("9.333", "28/3") && !sameNumber("9.33", "28/3") && sameNumber("-.3333", "-1/3") && !sameNumber("-.333", "-1/3"));
});
test("wrong values and things that are not numbers are never right", () => {
  for (const s of ["", " ", ".", "-", "abc", "3 1/2", "1/0", "7/2x", "1e3", "2^3", "--7", "1,20", "7", "1/2/3", null, undefined, {}, "9".repeat(40)]) assert.ok(!sameNumber(s, "7/2"), String(s));
  assert.ok(numericRight("-5", ["2", "-5"]) && !numericRight("5", ["2", "-5"]));
  assert.deepEqual(parseAnswers("2 | -5"), ["2", "-5"]); assert.equal(parseAnswers("x"), null); assert.equal(parseAnswers(""), null);
});
test("the question form and the spreadsheet import accept type-in questions and refuse a bad key", () => {
  const q = { type: "numeric", difficulty: "easy", calculator: "yes", stem: "s", explanation: "e", correct: "7/2", status: "live", source: "original" };
  assert.deepEqual(normalizeBankQuestion(q).choices, ["7/2"]);
  assert.match(normalizeBankQuestion({ ...q, correct: "about 3" })[0], /answer as a number/);
});
