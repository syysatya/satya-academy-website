// Live worksheets: the teacher and a student work on the student's one copy of an interactive sheet, in real time.
// Each sheet has one live room (a ToolRoom object in rooms.ts, named "sheet:<id>"). Inside it every student has a "desk": their unsent answers
// ("drafts") and the teachers watching. Students only ever get their own desk; a teacher only gets desks of students they teach.
// Right and wrong come from the server (learn-sheets.ts posts them after each check), never from another browser. Pure functions, no storage.
export interface SheetTag { sheet: true; id: number; name: string; teacher: boolean; all?: boolean; ids?: number[]; watch?: number; at?: string }
export interface SheetOut { to: "me" | "desk"; desk?: number; msg: Record<string, unknown> }
export type Drafts = Record<string, string>;
const BLANK_ID = /^b\d{1,3}$/;
export const MAX_DRAFT = 300;

export const maySee = (t: SheetTag, student: number) => (t.teacher ? !!t.all || !!t.ids?.includes(student) : t.id === student);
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
  try { m = JSON.parse(raw.slice(0, 2000)); } catch { return { out: [] }; }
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
  if (m.t === "view" && !tag.teacher) return { out: [{ to: "desk", desk, msg: { t: "view", s: desk, a: num(m.a), z: num(m.z), off: !!m.off } }] };
  if (m.t === "ptr") return { out: [{ to: "desk", desk, msg: { t: "ptr", s: desk, k: num(m.k), x: num(m.x), y: num(m.y), by, name: tag.name } }] };
  if (m.t === "draft" && b) {
    const v = String(m.v ?? "").slice(0, MAX_DRAFT), drafts = { ...draftsOf(desk) };
    if (v) drafts[b] = v; else delete drafts[b];
    return { save: { desk, drafts }, out: [{ to: "desk", desk, msg: { t: "draft", s: desk, b, v, by } }] };
  }
  return { out: [] };
}
