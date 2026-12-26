// Typed maths -> LaTeX for written answers and board text (public/tools/lib/math-text.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const M = createRequire(import.meta.url)("../public/tools/lib/math-text.js");
const tex = (s) => M.toTex(s).replace(/\s+/g, " ").trim();
test("simple typing becomes proper maths", () => {
  assert.equal(tex("(x+1)/(x-2) >= sqrt(pi)"), "\\frac{x+1}{x-2} \\ge \\sqrt{\\pi }");
  assert.equal(tex("2x/3"), "\\frac{2x}{3}"); assert.equal(tex("x^-2"), "x^{-2}"); assert.equal(tex("3x^(n-1)"), "3x^{n-1}");
  assert.equal(tex("sin(2x)/x^2"), "\\frac{\\sin \\left(2x\\right)}{x^{2}}"); assert.equal(tex("int_0^2 x dx"), "\\int _{0}^{2} x dx");
  assert.equal(tex("[[1, 2], [3, 4]]"), "\\begin{bmatrix}1 & 2\\\\3 & 4\\end{bmatrix}");
});
test("words stay words, and unfinished typing never breaks", () => {
  assert.match(tex("Let u = x^2"), /^\\text\{Let\}\\ u = x\^\{2\}$/);
  for (const s of ["(a+b", "x^", "/", "\\", "\\frac{1", "[[1,", "$x", "sqrt(", "a//b", "}"]) { M.toTex(s); M.html(s); M.boardLine(s); }
  assert.match(M.html("<b>is</b> it"), /&#60;/); assert.doesNotMatch(M.html('<img src=x onerror=alert(1)>'), /<img/);
});
test("board text: LaTeX is drawn with or without $, words are left alone", () => {
  assert.equal(M.boardLine("hello world"), null); assert.equal(M.boardLine("costs $5 today"), null);
  assert.match(M.boardLine("\\Theta, \\phi, r"), /^\\Theta/); assert.doesNotMatch(M.boardLine("$\\text{\\Theta, \\phi}$"), /text\{\\/);
  assert.equal(M.boardLine("$\\frac12$ of it"), "\\frac12\\text{ of it}");
});
