// Tests for the question bank rules (cloudflare/bank-rules.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { normalizeBankQuestion, normalizeSkillRef, parseRubric, normalizeText, changesMeaning, questionCode, coverageLevel } = await import("../cloudflare/bank-rules.ts");

const mcq = { type: "mcq", difficulty: "easy", calculator: "no", stem: "What is $2+2$?", choice_a: "'$4$", choice_b: "$3$", choice_c: "$5$", choice_d: "$22$",
  correct: "A", explanation: "Add.", source: "original", status: "draft" };

test("a complete multiple-choice row is accepted, and a leading apostrophe on a choice is removed", () => {
  const q = normalizeBankQuestion(mcq);
  assert.ok(!Array.isArray(q), JSON.stringify(q));
  assert.deepEqual(q.choices, ["$4$", "$3$", "$5$", "$22$"]);
  assert.equal(q.correctIndex, 0); assert.equal(q.calculator, 0); assert.equal(q.estimatedMinutes, 2);
});

test("every problem in a row is reported at once, in plain words", () => {
  const q = normalizeBankQuestion({ type: "essay", difficulty: "tricky", calculator: "maybe", stem: "", source: "web", status: "published" });
  assert.ok(Array.isArray(q));
  for (const word of ["Type", "Difficulty", "Calculator", "stem", "Source", "Status"]) assert.ok(q.some((e) => e.includes(word)), word);
});

test("multiple choice needs A to D, a valid letter, an explanation and no repeated choices", () => {
  const short = normalizeBankQuestion({ ...mcq, choice_d: "" });
  assert.ok(short.some((e) => e.includes("A to D")));
  const badLetter = normalizeBankQuestion({ ...mcq, correct: "E" });
  assert.ok(badLetter.some((e) => e.includes("Correct")));
  const noExpl = normalizeBankQuestion({ ...mcq, explanation: "" });
  assert.ok(noExpl.some((e) => e.includes("explanation")));
  const dup = normalizeBankQuestion({ ...mcq, choice_b: "$4$" });
  assert.ok(dup.some((e) => e.includes("same")));
  const gap = normalizeBankQuestion({ ...mcq, choice_c: "", choice_e: "x" });
  assert.ok(gap.some((e) => e.includes("in order")));
});

test("free response: rubric lines in either style, and max points must match the total", () => {
  const base = { type: "frq", difficulty: "medium", calculator: "no", stem: "Find k.", source: "claude-draft", status: "draft" };
  const lines = normalizeBankQuestion({ ...base, rubric: "1 | factors\n1 | limit equals 5\n2 | justifies", max_points: "4" });
  assert.ok(!Array.isArray(lines), JSON.stringify(lines));
  assert.equal(lines.maxPoints, 4); assert.equal(lines.rubric.length, 3); assert.equal(lines.estimatedMinutes, 15);
  assert.equal(normalizeBankQuestion({ ...base, rubric: "2: finds the limit | 1: justifies" }).maxPoints, 3, "older style still works");
  assert.equal(normalizeBankQuestion({ ...base, rubric: "3 | one whole idea" }).maxPoints, 3, "a single pipe line is one criterion");
  const mismatch = normalizeBankQuestion({ ...base, rubric: "1 | a\n1 | b", max_points: "4" });
  assert.ok(mismatch.some((e) => e.includes("must equal")));
  assert.ok(normalizeBankQuestion({ ...base, rubric: "" }).some((e) => e.includes("rubric")));
});

test("parseRubric rejects bad point values", () => {
  assert.match(parseRubric("0 | nothing"), /1 to 20/);
  assert.match(parseRubric(Array.from({ length: 13 }, (_, i) => `1 | c${i}`).join("\n")), /12/);
});

test("tags must come from the list; calculator accepts yes/no in several spellings", () => {
  assert.ok(normalizeBankQuestion({ ...mcq, tags: "graph, magic" }).some((e) => e.includes("magic")));
  assert.equal(normalizeBankQuestion({ ...mcq, tags: "Graph; table, graph" }).tags, "graph, table");
  for (const [v, want] of [["Yes", 1], ["y", 1], [true, 1], ["NO", 0], ["", 0], [0, 0]]) assert.equal(normalizeBankQuestion({ ...mcq, calculator: v }).calculator, want, String(v));
});

test("defaults fill a missing status and source only when given", () => {
  assert.ok(Array.isArray(normalizeBankQuestion({ ...mcq, status: "", source: "" })));
  const q = normalizeBankQuestion({ ...mcq, status: "", source: "" }, { status: "live", source: "original" });
  assert.equal(q.status, "live"); assert.equal(q.source, "original");
});

test("skill reference: course, unit and skill are required; AP topic keeps text like 1.10", () => {
  assert.ok(Array.isArray(normalizeSkillRef({ course: "", unit: "", skill: "" })));
  const r = normalizeSkillRef({ course: "AP Calculus AB", unit: "Unit 1", skill: "1.10 Types", ap_topic: "'1.10" });
  assert.equal(r.apTopic, "1.10");
  assert.ok(normalizeSkillRef({ course: "c", unit: "u", skill: "s", ap_topic: "unit one" }).some((e) => e.includes("AP topic")));
});

test("near-duplicate detection ignores spacing, case, punctuation and fraction style", () => {
  assert.equal(normalizeText("What is $\\dfrac{1}{2}$ of 10?"), normalizeText("what is $\\frac{1}{2}$ of 10"));
  assert.notEqual(normalizeText("What is 1/2 of 10?"), normalizeText("What is 1/3 of 10?"));
});

test("a change to the stem, choices, answer or rubric counts as a change of meaning; wording of the explanation does not", () => {
  const q = normalizeBankQuestion(mcq);
  const before = { type: "mcq", stem: q.stem, choices: JSON.stringify(q.choices), correct_index: 0, rubric: "[]" };
  assert.equal(changesMeaning(before, q), false);
  assert.equal(changesMeaning(before, { ...q, explanation: "Clearer." }), false);
  assert.equal(changesMeaning(before, { ...q, correctIndex: 1 }), true);
  assert.equal(changesMeaning(before, { ...q, stem: "What is $2+3$?" }), true);
});

test("question codes and coverage levels", () => {
  assert.equal(questionCode(123), "Q-000123");
  assert.deepEqual([0, 3, 5, 19, 20].map(coverageLevel), ["empty", "thin", "ok", "ok", "full"]);
});
