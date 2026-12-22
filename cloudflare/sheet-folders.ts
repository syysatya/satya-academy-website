// Saved sheets: where a Sheet maker file (.md) belongs in My folders, read from its first lines (title:, course:, unit:).
//   Saved sheets / <subject> / <unit> / <lesson> / file.md
export const SHEETS_ROOT = "Saved sheets";
const clean = (s: string) => { const v = s.replace(/\s+/g, " ").trim(); return /^<.*>$/.test(v) ? "" : v.slice(0, 80); }; // "<unit>" = ChatGPT left it empty
export const lessonNo = (s: string) => (s.match(/(?:^|[^\d.])(\d{1,2}\.\d{1,2})(?![\d.])/) || [])[1] || "";
export const unitNo = (s: string) => (s.match(/^\s*unit\s*(\d{1,2})\b/i) || [])[1] || "";

export function sheetPlace(head: string, fileName: string): { subject: string; unit: string; lesson: string } {
  const meta: Record<string, string> = {};
  for (const l of head.replace(/^\uFEFF/, "").trimStart().split(/\r?\n/)) {
    if (!/^\s*(title|course|unit)\s*:/i.test(l)) break;
    for (const m of l.matchAll(/(title|course|unit)\s*:\s*(.*?)(?=\s+(?:title|course|unit)\s*:|$)/gi)) meta[m[1].toLowerCase()] = clean(m[2]);
  }
  const noHw = (s: string) => s.replace(/\s*[·•|:–—-]?\s*homework(?:\s+(?:sheet\s+)?\d+)?\s*$/i, "").trim(); // homework sits beside its lesson's class sheet
  const file = clean(fileName.replace(/\.md$/i, "")), lesson = noHw(meta.title || "") || noHw(file) || "Other lessons";
  const n = lessonNo(lesson);
  return { subject: meta.course || "Other subjects", unit: meta.unit || (n ? `Unit ${n.split(".")[0]}` : "Other units"), lesson };
}
// The same folder even when it is worded a little differently: "Unit 2" = "Unit 2 · Derivatives", "2.1 Rates" = "calc 2.1".
export function sameFolder(level: "root" | "subject" | "unit" | "lesson", a: string, b: string): boolean {
  if (a.trim().toLowerCase() === b.trim().toLowerCase()) return true;
  const no = level === "unit" ? unitNo : level === "lesson" ? lessonNo : null;
  return !!no && !!no(a) && no(a) === no(b);
}
