// Weighted course grade and certificate rules. Pure functions, tested in tests/course-work.test.mjs.
//   * Final score: every part counts with its weight; work that is missing or not marked counts as 0.
//   * Score so far: only what is marked, so a student in week 3 does not look like they are failing.
//   * Optional work that was not marked is left out.
export const PARTS = ["quiz", "assignment", "project", "midterm", "capstone", "final"] as const;
export type Part = (typeof PARTS)[number];
export interface Rules { weights: Record<string, number>; pass: number; merit: number; distinction: number; minAttendance: number }
export interface Item { component: string; required: boolean; maxScore: number; score: number | null; submitted: boolean }
export interface Facts { quizzes: { total: number; taken: number; sum: number }; items: Item[]; attendance: number | null; participationOk: boolean }

const cut = (x: number) => Math.floor(x * 10 + 1e-6) / 10; // one decimal, never rounded up: 69.96 is not 70
export function classify(score: number, r: Rules): string {
  return score >= r.distinction ? "Distinction" : score >= r.merit ? "Merit" : score >= r.pass ? "Pass" : "";
}
export function gradeOf(r: Rules, f: Facts) {
  let final = 0, soFar = 0, marked = 0;
  const parts = PARTS.map((part) => {
    const weight = Number(r.weights[part]) || 0;
    let full: number | null = null, now: number | null = null, count = 0, done = 0;
    if (part === "quiz") {
      count = f.quizzes.total; done = f.quizzes.taken;
      if (count) full = f.quizzes.sum / count;
      if (done) now = f.quizzes.sum / done;
    } else {
      const list = f.items.filter((i) => i.component === part && (i.required || i.score !== null)), has = list.filter((i) => i.score !== null);
      const pts = has.reduce((s, i) => s + Number(i.score), 0), sum = (l: Item[]) => l.reduce((s, i) => s + i.maxScore, 0);
      count = list.length; done = has.length;
      if (count) full = (100 * pts) / sum(list);
      if (done) now = (100 * pts) / sum(has);
    }
    final += (weight * (full ?? 0)) / 100;
    if (now !== null) { soFar += weight * now; marked += weight; }
    return { part, weight, count, done, percent: now === null ? null : cut(now) };
  });
  const score = cut(final), of = (c: string) => f.items.filter((i) => i.component === c), allMarked = (c: string) => of(c).length > 0 && of(c).every((i) => !i.required || i.score !== null);
  const must = f.items.filter((i) => i.required && (i.component === "assignment" || i.component === "project")), missing = must.filter((i) => !i.submitted && i.score === null).length;
  const checks = [
    { key: "score", ok: score >= r.pass, text: `Overall score of at least ${r.pass}%` },
    { key: "attendance", ok: f.participationOk || (f.attendance !== null && f.attendance >= r.minAttendance), text: `Attendance of at least ${r.minAttendance}%, or equal participation approved by the teacher` },
    { key: "work", ok: must.length > 0 && missing === 0, text: missing ? `All required assignments and projects handed in (${missing} missing)` : "All required assignments and projects handed in" },
    { key: "capstone", ok: allMarked("capstone"), text: "Capstone project completed and marked" },
    { key: "final", ok: allMarked("final"), text: "Final examination and viva completed" },
  ];
  const eligible = checks.every((c) => c.ok);
  return { parts, score, soFar: marked ? cut(soFar / marked) : null, checks, eligible, classification: eligible ? classify(score, r) : "" };
}

// The result a student types from Power BI: "₹ 1,24,500.50", "12.4 %", "-3". Returns null when it is not one number.
export function typedNumber(raw: unknown): number | null {
  const s = String(raw ?? "").trim().replace(/[\u2212\u2013]/g, "-").replace(/^(-?)\s*(₹|rs\.?|inr)\s*/i, "$1").replace(/\s*%$/, "").replace(/[,\s\u00a0]/g, "");
  return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null;
}
export const closeTo = (typed: number, answer: number, tolerance: number) => Math.abs(typed - answer) <= tolerance + 1e-9;
