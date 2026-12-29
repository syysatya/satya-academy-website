// Live worksheets: the teacher and a student work on the student's one copy of an interactive sheet, in real time.
// Each sheet has one live room (a ToolRoom object in rooms.ts, named "sheet:<id>"). Inside it every student has a "desk": their unsent answers
// ("drafts") and the teachers watching. Students only ever get their own desk; a teacher only gets desks of students they teach.
// Right and wrong come from the server (learn-sheets.ts posts them after each check), never from another browser. Pure functions, no storage.
export interface SheetTag { sheet: true; id: number; name: string; teacher: boolean; all?: boolean; ids?: number[]; watch?: number; at?: string }
export interface SheetOut { to: "me" | "desk"; desk?: number; msg: Record<string, unknown> }
export type Drafts = Record<string, string>;
const BLANK_ID = /^b\d{1,3}$/;
export const MAX_DRAFT = 300;

export const maySee = (t: SheetTag, student: number) => t.id === student || (t.teacher && ((student > 0 && !!t.all) || !!t.ids?.includes(student))); // a teacher's own copy is under their own (negative) id
// Does this connection get news about that student's desk?
export const onDesk = (t: SheetTag, desk: number) => (t.teacher ? t.watch === desk : t.id === desk);

// Who is on the sheet, as this person may see it. Students see only teachers at their own desk.
export function sheetPeople(me: SheetTag, present: SheetTag[]) {
  if (!me.teacher) return { t: "people", teachers: [...new Set(present.filter((p) => p.teacher && p.watch === me.id).map((p) => p.name))] };
  const seen = new Map<number, { id: number; name: string }>();
  for (const p of present) if (!p.teacher && maySee(me, p.id)) seen.set(p.id, { id: p.id, name: p.name });
  return { t: "people", students: [...seen.values()] };
}

export function sheetMessage(tag: SheetTag, raw: string, draftsOf: (desk: number) => Drafts): { tag?: SheetTag; save?: { desk: number; drafts: Drafts }; out: SheetOut[]; people?: boolean } {
  let m: Record<string, unknown>;
  try { m = JSON.parse(raw.slice(0, 12000)); } catch { return { out: [] }; }
  if (!m || typeof m !== "object") return { out: [] };
  if (m.t === "watch" && tag.teacher) {
    const desk = Number(m.s) || 0;
    if (desk && !maySee(tag, desk)) return { out: [{ to: "me", msg: { t: "denied", s: desk } }] };
    return { tag: { ...tag, watch: desk || undefined }, people: true, out: desk ? [{ to: "me", msg: { t: "desk", s: desk, drafts: draftsOf(desk) } }] : [] };
  }
  const desk = tag.teacher ? tag.watch || 0 : tag.id, by = tag.teacher ? "teacher" : "student", b = String(m.b || "");
  if (!desk || (b && !BLANK_ID.test(b))) return { out: [] };
  // A teacher's screen can be a moment behind when switching students: a message meant for the last desk is dropped.
  if (tag.teacher && Number(m.s) !== desk) return { out: [] };
  if (m.t === "at") return { out: [{ to: "desk", desk, msg: { t: "at", s: desk, b, by, name: tag.name } }] };
  // Where the student is (part of the page on their screen, or away in another tab), and either person's pointer. Never stored.
  const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? Math.round(Math.max(-5000, Math.min(5000, n)) * 1000) / 1000 : 0; };
  // A student may follow the teacher too (f: "I am following you"); the teacher's place is marked by: "teacher" so nobody mistakes it for the student's.
  if (m.t === "view") return { out: [{ to: "desk", desk, msg: { t: "view", s: desk, a: num(m.a), z: num(m.z), off: !!m.off, ...(num(m.x) ? { x: num(m.x) } : {}), ...(tag.teacher ? { by } : m.f ? { f: true } : {}) } }] };
  if (m.t === "ptr") return { out: [{ to: "desk", desk, msg: { t: "ptr", s: desk, k: num(m.k), x: num(m.x), y: num(m.y), by, name: tag.name } }] };
  if (m.t === "ink") { const st = cleanStroke({ ...m, s: m.z }, tag.teacher); return { out: st ? [{ to: "desk", desk, msg: { t: "ink", s: desk, st } }] : [] }; } // a stroke while it is being drawn: the next points; the finished one is saved by learn-sheets.ts
  if (m.t === "draft" && b) {
    const v = String(m.v ?? "").slice(0, MAX_DRAFT), drafts = { ...draftsOf(desk) };
    if (v) drafts[b] = v; else delete drafts[b];
    return { save: { desk, drafts }, out: [{ to: "desk", desk, msg: { t: "draft", s: desk, b, v, by } }] };
  }
  return { out: [] };
}

// ---------- rough work ----------
// A pen stroke is tied to a paragraph (k: its number) or a rough-work space ("r<box>"), so it stays with its question when the page changes height.
// w = width of that paragraph, graph or space when drawn; c colour, s size, h highlighter, q points carry pressure, o "t" | "s" who drew it, p flat whole numbers (half pixels).
export interface Stroke { i: string; k: string; w: number; c: number; s: number; h: 0 | 1; q: 0 | 1; o: "t" | "s"; p: number[] }
export const INK = { points: 4500, batch: 200, perCopy: 6000 };
const whole = (v: unknown, lo: number, hi: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : lo; };
export const strokeId = (v: unknown) => (/^[a-z0-9]{6,24}$/.test(String(v)) ? String(v) : "");
export function cleanStroke(raw: unknown, teacher: boolean): Stroke | null {
  const r = (raw || {}) as Record<string, unknown>, i = strokeId(r.i), k = String(r.k ?? "");
  if (!i || i === "pads" || !/^(\d{1,4}|r\d{1,3})$/.test(k) || !Array.isArray(r.p)) return null;
  const q = r.q ? 1 : 0, step = q ? 3 : 2, n = Math.min(r.p.length, INK.points), p = r.p.slice(0, n - (n % step)).map((v) => whole(v, -20000, 60000));
  if (p.length < step) return null;
  return { i, k, w: whole(r.w, 20, 3000), c: whole(r.c, 0, 7), s: whole(r.s, 1, 40), h: r.h ? 1 : 0, q, o: teacher ? (r.o === "s" ? "s" : "t") : "s", p }; // a teacher may put back a student's stroke they erased
}
export function cleanPads(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries((raw || {}) as Record<string, unknown>).slice(0, 100)) if (/^r\d{1,3}$/.test(k)) out[k] = Number(v) > 0 ? whole(v, 120, 3000) : 0;
  return out;
}
