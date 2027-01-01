// Interactive lesson sheets: blank parsing and answer checking. Pure functions, no database.
//
// Blanks are written inside the sheet's Markdown:
//   [[ans: 3/4 | 0.75]]            answer box, checked by value (3/4, 0.75 and (6)/(8) all match); "|" separates extra accepted answers
//   [[ans: 1.159 ~ 0.002]]         a decimal or an estimate: any number within 0.002 of 1.159 is right
//   [[text: parabola | a parabola]] answer box, checked as words (ignores case and extra spaces)
//   [[pick: even | odd* | neither]] dropdown; the * marks the right choice
//   [[check: a* | b | c*]]         tick boxes; right only when exactly the * choices are ticked
//   [[show: continuous]]            hidden word, revealed when the student clicks it (not scored)
// The answers never leave the server for a student: studentMd() swaps each blank for a marker (§§B3§§).

export type BlankType = "ans" | "text" | "pick" | "check" | "show";
export interface Blank { id: string; type: BlankType; answers: string[]; options?: string[]; correctIndex?: number; correctIndices?: number[] }

const BLANK = /\[\[(ans|text|pick|check|show)\s*:\s*([\s\S]*?)\]\]/g;
const ANSWER_BLOCK = /^:::(?:answer|solution|hint)[^\n]*\n[\s\S]*?^:::\s*$/gim;

export const SCORED: BlankType[] = ["ans", "text", "pick", "check"];

// Splits on "|" outside brackets, so |x| (absolute value) inside (...) or {...} survives.
function splitBar(s: string): string[] {
  const out: string[] = []; let depth = 0, cur = "";
  for (const ch of s) {
    if ("([{".includes(ch)) depth++; else if (")]}".includes(ch)) depth = Math.max(0, depth - 1);
    if (ch === "|" && depth === 0) { out.push(cur); cur = ""; } else cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

// "@answers: 3" on a line of its own: a student may see the answer of a question after 3 wrong tries; "@answers: off": never.
// Without the line it is 3 in Calculus II and off in every other course.
const ANSWERS_LINE = /^@answers:[ \t]*(off|\d+)[ \t]*$/m;
export function revealAfter(source: string, course: unknown): number {
  const m = String(source || "").match(ANSWERS_LINE);
  return m ? (m[1] === "off" ? 0 : Math.min(20, Number(m[1]))) : /^calculus ii$/i.test(String(course || "").trim()) ? 3 : 0;
}
export function parseSheet(source: string): { md: string; blanks: Blank[] } {
  const blanks: Blank[] = [];
  const md = String(source || "").replace(/\r\n?/g, "\n").replace(ANSWERS_LINE, "").replace(BLANK, (_m, type: BlankType, body: string) => {
    const id = "b" + (blanks.length + 1), parts = splitBar(body);
    if (type === "pick") {
      const options = parts.map((p) => p.replace(/\*$/, "").trim());
      const idx = parts.findIndex((p) => p.endsWith("*"));
      blanks.push({ id, type, answers: idx >= 0 ? [options[idx]] : [], options, correctIndex: idx });
    } else if (type === "check") {
      const options = parts.map((p) => p.replace(/\*$/, "").trim()), correctIndices = parts.map((p, i) => (p.endsWith("*") ? i : -1)).filter((i) => i >= 0);
      blanks.push({ id, type, answers: correctIndices.map((i) => options[i]), options, correctIndices });
    } else blanks.push({ id, type, answers: parts });
    return `§§B${blanks.length}§§`;
  });
  return { md, blanks };
}

// What a student may see: the sheet with blanks replaced by markers, and no :::answer blocks.
export function studentMd(md: string): string { return md.replace(ANSWER_BLOCK, ""); }
export function publicBlanks(blanks: Blank[]) { return blanks.map((b) => ({ id: b.id, type: b.type, ...(b.type === "pick" || b.type === "check" ? { options: b.options } : {}) })); }
export function validateSheet(blanks: Blank[]): string | null {
  if (!blanks.length) return "Add at least one blank, for example [[ans: 3/4]].";
  if (blanks.length > 200) return "A sheet can have up to 200 blanks.";
  for (const b of blanks) {
    if (b.type === "check" && ((b.options || []).length < 2 || !(b.correctIndices || []).length)) return `Blank ${b.id}: tick boxes need at least two choices and one or more marked with *.`;
    if (b.type === "pick" && ((b.options || []).length < 2 || (b.correctIndex ?? -1) < 0)) return `Blank ${b.id}: a dropdown needs at least two choices and one marked with *.`;
    if (b.type !== "pick" && b.type !== "check" && !b.answers.length) return `Blank ${b.id} has no answer.`;
  }
  return null;
}

// ---------- maths comparison ----------
type Tok = { t: "n"; v: number } | { t: "id"; v: string } | { t: "op"; v: string };
const FUNCS: Record<string, (a: number) => number> = {
  sqrt: Math.sqrt, abs: Math.abs, sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, log: Math.log10, exp: Math.exp,
  arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
};

function clean(s: string): string {
  return s.toLowerCase().replace(/[−–—]/g, "-").replace(/[×·⋅]/g, "*").replace(/÷/g, "/").replace(/π/g, "pi").replace(/√/g, "sqrt")
    .replace(/\\left|\\right/g, "").replace(/\\cdot|\\times/g, "*").replace(/\\pi/g, "pi").replace(/\\(sqrt|sin|cos|tan|ln|log|exp)/g, "$1")
    .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "(($1)/($2))").replace(/\\sqrt\s*\{([^{}]*)\}/g, "sqrt($1)").replace(/[{}]/g, (c) => (c === "{" ? "(" : ")"))
    .replace(/\s+/g, "");
}
function tokenize(src: string): Tok[] | null {
  const out: Tok[] = []; let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/[0-9.]/.test(c)) { const m = src.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/); if (!m) return null; out.push({ t: "n", v: Number(m[0]) }); i += m[0].length; }
    else if (/[a-z]/.test(c)) { const m = src.slice(i).match(/^[a-z]+/)!; let w = m[0];
      if (!FUNCS[w] && w !== "pi" && w !== "e") { out.push({ t: "id", v: w[0] }); i += 1; continue; } // x, y, or letters multiplied together
      out.push({ t: "id", v: w }); i += w.length; }
    else if ("+-*/^(),".includes(c)) { out.push({ t: "op", v: c }); i++; }
    else return null;
  }
  return out;
}
// Grammar: expr = term {(+|-) term}; term = unary {(*|/|implicit) unary}; unary = -unary | power; power = atom [^ unary]; atom = number | id | f(expr) | (expr)
function evaluate(tokens: Tok[], vars: Record<string, number>): number {
  let p = 0;
  const peek = () => tokens[p], isOp = (v: string) => tokens[p]?.t === "op" && (tokens[p] as { v: string }).v === v;
  function expr(): number { let v = term(); while (isOp("+") || isOp("-")) { const o = (tokens[p++] as { v: string }).v; const r = term(); v = o === "+" ? v + r : v - r; } return v; }
  function startsAtom() { const k = peek(); return !!k && (k.t === "n" || k.t === "id" || (k.t === "op" && k.v === "(")); }
  function term(): number { let v = unary(); for (;;) {
      if (isOp("*")) { p++; v *= unary(); } else if (isOp("/")) { p++; v /= unary(); } else if (startsAtom()) v *= unary(); else return v; } }
  function unary(): number { if (isOp("-")) { p++; return -unary(); } if (isOp("+")) { p++; return unary(); } return power(); }
  function power(): number { const b = atom(); if (isOp("^")) { p++; return Math.pow(b, unary()); } return b; }
  function atom(): number {
    const k = tokens[p++]; if (!k) throw new Error("end");
    if (k.t === "n") return k.v;
    if (k.t === "op" && k.v === "(") { const v = expr(); if (!isOp(")")) throw new Error("paren"); p++; return v; }
    if (k.t === "id") {
      if (FUNCS[k.v]) { if (!isOp("(")) throw new Error("fn"); p++; const v = expr(); if (!isOp(")")) throw new Error("paren"); p++; return FUNCS[k.v](v); }
      if (k.v === "pi") return Math.PI; if (k.v === "e") return Math.E;
      if (!(k.v in vars)) vars[k.v] = NaN; return vars[k.v];
    }
    throw new Error("bad");
  }
  const v = expr(); if (p !== tokens.length) throw new Error("trailing"); return v;
}
function parseMath(s: string): Tok[] | null {
  const toks = tokenize(clean(s)); if (!toks || !toks.length) return null;
  try { evaluate(toks, {}); } catch { return null; }
  return toks;
}
const SAMPLES = [0.7, 1.3, -0.9, 2.1, 3.4, -1.7];
function sameNumber(a: number, b: number) { return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b)); }
function mathEqual(a: string, b: string): boolean {
  const ta = parseMath(a), tb = parseMath(b); if (!ta || !tb) return false;
  const names = new Set<string>([...ta, ...tb].filter((t) => t.t === "id" && !FUNCS[t.v] && t.v !== "pi" && t.v !== "e").map((t) => (t as { v: string }).v));
  if (!names.size) { const x = evaluate(ta, {}), y = evaluate(tb, {}); return Number.isFinite(x) && Number.isFinite(y) && sameNumber(x, y); }
  let used = 0;
  SAMPLES.forEach((s, i) => {
    const vars: Record<string, number> = {}; [...names].forEach((n, j) => { vars[n] = s + j * 0.37 + (i % 2) * 0.05; });
    const x = evaluate(ta, { ...vars }), y = evaluate(tb, { ...vars });
    if (!Number.isFinite(x) && !Number.isFinite(y)) return;
    if (!sameNumber(x, y)) used = -999; else if (used >= 0) used++;
  });
  return used >= 3;
}
// A comma list such as "2, 3" matches in any order.
function topLevelCommas(s: string): string[] | null {
  const out: string[] = []; let depth = 0, cur = "";
  for (const ch of s) { if ("([{".includes(ch)) depth++; else if (")]}".includes(ch)) depth--; if (ch === "," && depth === 0) { out.push(cur); cur = ""; } else cur += ch; }
  out.push(cur); return out.length > 1 ? out.map((x) => x.trim()).filter(Boolean) : null;
}
function stripVar(s: string) { return s.replace(/^\s*[a-z]\s*=\s*/i, ""); }
function mathMatch(value: string, key: string): boolean {
  const lv = topLevelCommas(value), lk = topLevelCommas(key);
  if (lv || lk) {
    if (!lv || !lk || lv.length !== lk.length) return false;
    const left = [...lk]; for (const v of lv) { const i = left.findIndex((k) => mathEqual(stripVar(v), stripVar(k))); if (i < 0) return false; left.splice(i, 1); } return true;
  }
  return mathEqual(stripVar(value), stripVar(key));
}
const splitTol = (key: string): [string, number] | null => { const m = key.match(/^(.*\S)\s*~\s*(\d*\.?\d+)$/); return m ? [m[1], Number(m[2])] : null; };
function closeEnough(value: string, key: string, tol: number): boolean {
  const num = (s: string) => { const t = parseMath(stripVar(s)); if (!t || t.some((x) => x.t === "id" && !FUNCS[x.v] && x.v !== "pi" && x.v !== "e")) return NaN; return evaluate(t, {}); };
  return Math.abs(num(value) - num(key)) <= tol + 1e-9; // NaN is never close
}
const words = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();

export function isCorrect(blank: Blank, value: string): boolean {
  const v = String(value ?? "").slice(0, 300);
  if (!v.trim()) return false;
  if (blank.type === "check") { // the student sends the ticked choices' numbers, e.g. "0,2"
    const got = [...new Set(v.split(",").map((x) => Number(x.trim())).filter((x) => Number.isInteger(x)))].sort((a, b) => a - b);
    return got.length === (blank.correctIndices || []).length && got.every((x, i) => x === (blank.correctIndices || [])[i]);
  }
  if (blank.type === "pick") return blank.options?.[blank.correctIndex ?? -1] === v;
  if (blank.type === "text") return blank.answers.some((a) => words(a) === words(v));
  if (blank.type === "ans") return blank.answers.some((a) => { const t = splitTol(a); return t ? closeEnough(v, t[0], t[1]) : mathMatch(v, a); });
  return false;
}
export const displayAnswer = (b: Blank) => (b.type === "check" ? b.answers.join(", ") : b.type === "pick" ? b.options![b.correctIndex!] : (splitTol(b.answers[0] || "") || [b.answers[0] || ""])[0]);
