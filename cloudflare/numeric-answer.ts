// Checks answers the student types in (question type "numeric"), such as 3/2, 1.5, .5 or -7.
// Exact fractions throughout (BigInt), so 0.1+0.2 style rounding never marks a right answer wrong.
// Pure functions, tested in tests/numeric-answer.test.mjs.
//   * Equal values are equal: 3/2 = 6/4 = 1.5 = 1.50 = +1.5
//   * A decimal that goes on (2/3) may be cut off or rounded, but must fill the answer space like on the Digital SAT:
//     at least 5 characters, not counting a minus sign. So .6666, .6667, 0.666 and 0.667 count for 2/3; .67 does not.
interface Frac { n: bigint; d: bigint; places: number } // places: decimals typed, -1 for a fraction
export const NUMERIC_HINT = "Type a number such as 12, -3.5 or 7/2. Write a mixed number like 3½ as 7/2 or 3.5.";

export function tidyNumber(raw: unknown): string {
  let s = String(raw ?? "").trim().replace(/[\u2212\u2013\u2014]/g, "-").replace(/\u2044/g, "/").replace(/\s*\/\s*/g, "/").replace(/^([+-])\s+/, "$1");
  if (/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) s = s.replace(/,/g, "");
  return s;
}
export function parseNumber(raw: unknown): Frac | null {
  const s = tidyNumber(raw);
  if (s.length > 24) return null;
  let m = s.match(/^([+-]?)(\d+)\/(\d+)$/);
  if (m) { const d = BigInt(m[3]); return d === 0n ? null : { n: BigInt(m[2]) * (m[1] === "-" ? -1n : 1n), d, places: -1 }; }
  m = s.match(/^([+-]?)(\d*)(?:\.(\d*))?$/);
  if (!m || !(m[2] || m[3])) return null;
  const places = (m[3] || "").length;
  return { n: BigInt((m[2] || "") + (m[3] || "")) * (m[1] === "-" ? -1n : 1n), d: 10n ** BigInt(places), places };
}
const abs = (x: bigint) => (x < 0n ? -x : x);
export function sameNumber(typed: unknown, key: unknown): boolean {
  const a = parseNumber(typed), k = parseNumber(key);
  if (!a || !k) return false;
  if (a.n * k.d === k.n * a.d) return true;
  const chars = tidyNumber(typed).replace(/^[+-]/, "").length;
  if (a.places < 1 || chars < 5 || (a.n < 0n) !== (k.n < 0n)) return false;
  const top = abs(k.n) * a.d, cut = top / k.d, rounded = (2n * top + k.d) / (2n * k.d);
  return abs(a.n) === cut || abs(a.n) === rounded;
}
export const numericRight = (typed: unknown, answers: string[]) => answers.some((k) => sameNumber(typed, k));

// "3/2" or "2 | -5" (either answer counts): a clean list, or null when one of them is not a number.
export function parseAnswers(raw: unknown): string[] | null {
  const list = (Array.isArray(raw) ? raw.map(String) : String(raw ?? "").split(/[|;]/)).map(tidyNumber).filter(Boolean);
  return list.length && list.length <= 6 && list.every((x) => parseNumber(x)) ? [...new Set(list)] : null;
}
