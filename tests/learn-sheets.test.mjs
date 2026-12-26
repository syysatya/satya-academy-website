// Interactive lesson sheets: answer checking and the API (answers must never reach a student). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { parseSheet, isCorrect, studentMd } = await import("../cloudflare/sheet-check.ts");
const { handleLearnSheets } = await import("../cloudflare/learn-sheets.ts");
const sha = (s) => createHash("sha256").update(s).digest("hex");
const blank = (src) => parseSheet(src).blanks[0];

test("equal values match: fractions, decimals, algebra, lists", () => {
  const f = blank("[[ans: 3/4 | 0.5]]");
  for (const ok of ["3/4", "0.75", "(6)/(8)", "6/8", "\\frac{3}{4}", "0.5", "1/2"]) assert.ok(isCorrect(f, ok), ok);
  for (const no of ["", "3/5", "0.7", "abc"]) assert.ok(!isCorrect(f, no), no);
  const g = blank("[[ans: (x+1)^2]]");
  for (const ok of ["x^2+2x+1", "(1+x)^2", "(x+1)(x+1)", "x^2+2*x+1"]) assert.ok(isCorrect(g, ok), ok);
  assert.ok(!isCorrect(g, "x^2+1"));
  assert.ok(isCorrect(blank("[[ans: sqrt(2)]]"), "sqrt(2)") && isCorrect(blank("[[ans: 2pi]]"), "2*pi") && isCorrect(blank("[[ans: -3]]"), "−3"));
  const l = blank("[[ans: 2, 3]]");
  assert.ok(isCorrect(l, "3, 2") && isCorrect(l, "x=3, x=2") && !isCorrect(l, "2") && !isCorrect(l, "2, 4"));
  assert.ok(isCorrect(blank("[[ans: x = 5]]"), "5"));
});
test("words ignore case and spacing; dropdown needs the starred choice", () => {
  assert.ok(isCorrect(blank("[[text: parabola | a parabola]]"), "  A  Parabola "));
  assert.ok(!isCorrect(blank("[[text: parabola]]"), "hyperbola"));
  const p = blank("[[pick: x-axis | y-axis* | origin]]");
  assert.ok(isCorrect(p, "y-axis") && !isCorrect(p, "origin") && !isCorrect(p, ""));
});
test("student text has markers and no answer blocks", () => {
  const { md, blanks } = parseSheet("Find [[ans: 42]].\n\n:::answer\nsecret 42\n:::\n");
  assert.equal(blanks.length, 1); assert.ok(!md.includes("[[ans")); const s = studentMd(md);
  assert.ok(s.includes("§§B1§§") && !s.includes("secret") && !s.includes("42"));
});

async function setup() {
  const DB = makeD1(), T = "a".repeat(64), S = "b".repeat(64);
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'admin', 'Admin', 'admin', 'x', 'y'), (2, 'stu', 'Student', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(T)}', 1, datetime('now', '+1 day')), ('${sha(S)}', 2, datetime('now', '+1 day'));`);
  const env = { DB, LEARN_SHEETS: "on" }, go = (path, cookie, body) => handleLearnSheets(new Request("https://x" + path, { method: body ? "POST" : "GET", headers: { Cookie: cookie ? `sa_session=${cookie}` : "", "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }), env);
  return { go, T, S };
}
test("a student never receives answers, and the first-try score counts only the first answer", async () => {
  const { go, T, S } = await setup();
  const saved = await (await go("/api/teach/lsheets", T, { title: "Test", source: "A [[ans: 9]] B [[pick: a | b* ]] C [[show: hidden]]\n\n:::answer\nsecret\n:::" })).json();
  assert.ok(saved.token);
  const raw = await (await go("/api/lsheet/" + saved.token, S)).text();
  assert.ok(!raw.includes("secret") && !/"key"/.test(raw) && !raw.includes('"9"') && !raw.includes("hidden"), "student payload leaked an answer: " + raw);
  const owner = await (await go("/api/lsheet/" + saved.token, T)).json();
  assert.equal(owner.owner, true); assert.equal(owner.key.b1, "9");
  let r = await (await go(`/api/lsheet/${saved.token}/check`, S, { blankId: "b1", value: "8" })).json();
  assert.equal(r.correct, false); assert.equal(r.answer, undefined);
  r = await (await go(`/api/lsheet/${saved.token}/check`, S, { blankId: "b1", value: "9" })).json();
  assert.equal(r.correct, true); assert.equal(r.answer, "9"); assert.equal(r.tries, 2);
  r = await (await go(`/api/lsheet/${saved.token}/check`, S, { blankId: "b2", value: "b" })).json();
  assert.equal(r.correct, true); assert.equal(r.score.total, 2); assert.equal(r.score.solved, 2); assert.equal(r.score.firstTry, 1); assert.equal(r.score.percent, 50);
  const rev = await (await go(`/api/lsheet/${saved.token}/reveal`, S, { blankId: "b3" })).json();
  assert.equal(rev.text, "hidden");
  assert.equal((await go(`/api/lsheet/${saved.token}/reveal`, S, { blankId: "b1" })).status, 400);
  const again = await (await go("/api/lsheet/" + saved.token, S)).json();
  assert.equal(again.done.b1, "9"); assert.equal(again.score.percent, 50);
  assert.equal((await go("/api/lsheet/" + saved.token, null)).status, 401);
  assert.equal((await go("/api/teach/lsheets", S, { title: "x", source: "[[ans: 1]]" })).status, 401);
  assert.equal((await go("/api/teach/lsheets", T, { title: "x", source: "no blanks" })).status, 400);
});
test("~ accepts a number that is close enough, and only a number", () => {
  const b = blank("[[ans: 1.159 | 1.159 ~ 0.002]]"), e = blank("[[ans: 16 ~ 0.05]]"), n = blank("[[ans: -23/6 ~ 0.002]]");
  for (const ok of ["1.159", "1.1594", "1.16", "(sqrt(13)-sqrt(0.5))/2.5"]) assert.ok(isCorrect(b, ok), ok);
  for (const no of ["1.2", "-1.159", "x", "1.159x", "", "1.159, 1.159"]) assert.ok(!isCorrect(b, no), no);
  assert.ok(isCorrect(e, "16.004") && isCorrect(e, "x = 15.996") && !isCorrect(e, "15.9")); assert.ok(isCorrect(n, "-3.833") && isCorrect(n, "-46/12") && !isCorrect(n, "3.833"));
});
