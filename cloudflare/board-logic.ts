// Live class board: the rules for each message, kept free of Cloudflare APIs so tests can run them directly.
// One board per class (class_sessions.id). The teacher and the class's students draw on it together.
// Strokes are stored one per key; the meta holds paper, page count, lock, follow and the stroke counter.

export const KINDS = ["pen", "hl", "line", "arrow", "rect", "ellipse", "text", "img", "poly"] as const;
// A picture on the board (a PDF page, a graph): t is its stored file, f its two corners.
export const IMG_KEY = /^boardimg\/[0-9a-f-]{36}\.(webp|png|jpg)$/;
export const MAX_INSERT_PAGES = 40;
export const PAPERS = ["grid", "lines", "blank"] as const;
export const BOARD_LIMITS = { strokes: 20000, points: 9000, text: 2000, pages: 60, ids: 500, message: 256 * 1024 };

// Host controls: chatOff / filesOff block every student; block.* blocks single students (by user id).
// Blocking drawing keeps what students already drew; it only stops new ink.
// allow.* are the exceptions while something is off for everyone (group class: drawing off, but one student has the pen).
export interface Perms { chatOff?: boolean; filesOff?: boolean; tabsOn?: boolean; block?: PermLists; allow?: PermLists }
export interface PermLists { draw: number[]; chat: number[]; files: number[] }
export interface BoardMeta extends Perms { group?: boolean; curOff?: boolean; paper: string; pages: number; locked: boolean; follow: boolean; view: View | null; seq: number; graph?: string; tabs?: Tab[]; tab?: string; tp?: number; timer?: Timer | null; calc?: { acts: string[] } | null }
export interface Timer { end: number; dur: number; label: string; paused?: number }
export interface Tab { id: string; k: "board" | "pdf" | "sheet" | "slides" | "screen" | "graph" | "yt" | "doc" | "web" | "lesson"; title: string; pg: number; n: number; url?: string; key?: string; vid?: string; lid?: number; play?: boolean; at?: number; by?: number }
export interface View { cx: number; ty: number; z: number }
export interface Stroke { id: string; n: number; by: number; pg: number; k: string; c: string; s: number; pr: number; f: number[]; t?: string; r?: number }
export interface BoardTag { id: number; name: string; teacher: boolean; writable: boolean }
export type Out = { to: "all" | "others" | "me" | "teachers"; msg: Record<string, unknown> };
// Notebook page of a group class: the shared class board first, then the student's own board, as one set of pages.
export interface Snap { paper: string; pages: number; strokes: Stroke[] }
export function joinSnaps(shared: Snap, own: Snap): Snap {
  if (!own.strokes.length) return shared;
  if (!shared.strokes.length) return own;
  return { paper: shared.paper, pages: shared.pages + own.pages, strokes: [...shared.strokes, ...own.strokes.map((s) => ({ ...s, pg: s.pg + shared.pages }))] };
}
export const PAGE_H = 1414; // board page height (satya-board.js default)
export interface Result { out: Out[]; put?: Stroke[]; del?: string[]; meta?: boolean }

export const newMeta = (): BoardMeta => ({ paper: "grid", pages: 1, locked: false, follow: true, view: null, seq: 0 }); // Follow me starts on: students see the teacher's page
const ID = /^[A-Za-z0-9_-]{6,40}$/;
const num = (v: unknown, lo: number, hi: number) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
export const canDraw = (meta: BoardMeta, tag: BoardTag) => tag.writable && (tag.teacher || !!meta.allow?.draw.includes(tag.id) || (!meta.locked && !meta.block?.draw.includes(tag.id)));
export const canChat = (meta: Perms, tag: BoardTag) => tag.teacher || !!meta.allow?.chat.includes(tag.id) || (!meta.chatOff && !meta.block?.chat.includes(tag.id));
export const canFiles = (meta: Perms, tag: BoardTag) => tag.teacher || !!meta.allow?.files.includes(tag.id) || (!meta.filesOff && !meta.block?.files.includes(tag.id));
// Students may add boards, the graph and websites, and open any tab: on in a 1-to-1 class, off in a group until the teacher allows it.
export const canTabs = (meta: Perms & { group?: boolean }, tag: BoardTag) => tag.writable && (tag.teacher || (meta.tabsOn ?? !meta.group));
const STUDENT_TABS = ["board", "graph", "web"];
export const permsOf = (meta: Perms & { group?: boolean }) => ({ tabs: meta.tabsOn ?? !meta.group, chatOff: !!meta.chatOff, filesOff: !!meta.filesOff, block: meta.block || { draw: [], chat: [], files: [] }, allow: meta.allow || { draw: [], chat: [], files: [] } });

// Checks a stroke sent by a browser and returns the stored shape, or null.
export function cleanStroke(raw: unknown, meta: BoardMeta, by: number): Stroke | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== "string" || !ID.test(r.id)) return null;
  if (!num(r.pg, 0, meta.pages - 1) || !Number.isInteger(r.pg)) return null;
  if (!(KINDS as readonly string[]).includes(String(r.k))) return null;
  if (typeof r.c !== "string" || !/^#[0-9a-fA-F]{6}$/.test(r.c)) return null;
  if (!num(r.s, 1, 60)) return null;
  const f = r.f;
  if (!Array.isArray(f) || f.length < 3 || f.length % 3 || f.length > BOARD_LIMITS.points || !f.every((x) => num(x, -5000, 50000))) return null;
  const st: Stroke = { id: r.id, n: 0, by, pg: r.pg as number, k: String(r.k), c: r.c, s: r.s as number, pr: r.pr ? 1 : 0, f: f as number[] };
  if (num(r.r, -100, 100) && r.r !== 0) st.r = r.r as number; // turned with the select tool (radians)
  if (st.k === "img") {
    if (typeof r.t !== "string" || !IMG_KEY.test(r.t) || f.length !== 6) return null;
    st.t = r.t;
    return st;
  }
  if (st.k === "text") {
    const t = typeof r.t === "string" ? r.t.slice(0, BOARD_LIMITS.text) : "";
    if (!t.trim()) return null;
    st.t = t;
  }
  return st;
}

// Applies one message from one person. `strokes` is the live map of the board (changed in place).
export function boardMessage(meta: BoardMeta, strokes: Map<string, Stroke>, tag: BoardTag, raw: string): Result {
  if (raw.length > BOARD_LIMITS.message) return { out: [{ to: "me", msg: { t: "error", message: "That was too big to send." } }] };
  let m: Record<string, unknown>;
  try { m = JSON.parse(raw); } catch { return { out: [] }; }
  const write = canDraw(meta, tag);
  const no = (message: string): Result => ({ out: [{ to: "me", msg: { t: "error", message } }] });
  switch (m.t) {
    case "add": {
      if (!write) return no(meta.locked || meta.block?.draw.includes(tag.id) ? "The teacher has turned drawing off for you." : "This board is read-only now.");
      if ((m.st as { k?: string } | null)?.k === "img" && !canFiles(meta, tag)) return no("The teacher has turned off adding pictures and files.");
      if (strokes.size >= BOARD_LIMITS.strokes) return no("This board is full. Ask the teacher to clear a page.");
      const st = cleanStroke(m.st, meta, tag.id);
      if (!st || strokes.has(st.id)) return { out: [] };
      st.n = ++meta.seq;
      strokes.set(st.id, st);
      return { out: [{ to: "others", msg: { t: "add", st } }], put: [st], meta: true };
    }
    case "del": {
      if (!write || !Array.isArray(m.ids)) return { out: [] };
      const ids = (m.ids as unknown[]).slice(0, BOARD_LIMITS.ids).filter((id): id is string => typeof id === "string" && strokes.has(id)
        && (tag.teacher || strokes.get(id)!.by === tag.id)); // students erase only their own ink
      if (!ids.length) return { out: [] };
      ids.forEach((id) => strokes.delete(id));
      return { out: [{ to: "others", msg: { t: "del", ids } }], del: ids };
    }
    case "page": { // add a page at the end, or (with "at") inside a board so each board keeps its own pages
      if (!write || meta.pages >= BOARD_LIMITS.pages) return { out: [] };
      const at = Number.isInteger(m.at) && (m.at as number) >= 0 && (m.at as number) < meta.pages ? (m.at as number) : null;
      meta.pages++;
      if (at === null) return { out: [{ to: "all", msg: { t: "pages", pages: meta.pages } }], meta: true };
      const moved: Stroke[] = []; for (const st of strokes.values()) if (st.pg >= at) { st.pg++; moved.push(st); }
      shiftTabs(meta, at, 1);
      return { out: [{ to: "all", msg: { t: "repage", op: "ins", at, pages: meta.pages, by: tag.id } }, ...tabsOut(meta)], put: moved, meta: true };
    }
    case "delpage": { // teacher: remove one page and everything on it
      const at = Number(m.at);
      if (!tag.teacher || !write || !Number.isInteger(at) || at < 0 || at >= meta.pages || meta.pages <= 1) return { out: [] };
      const gone: string[] = [], moved: Stroke[] = [];
      for (const st of [...strokes.values()]) { if (st.pg === at) { strokes.delete(st.id); gone.push(st.id); } else if (st.pg > at) { st.pg--; moved.push(st); } }
      meta.pages--; shiftTabs(meta, at, -1);
      return { out: [{ to: "all", msg: { t: "repage", op: "del", at, pages: meta.pages, by: tag.id } }, ...tabsOut(meta)], put: moved, del: gone, meta: true };
    }
    case "insertPages": {
      // A PDF printout: new pages at the end, each with its page picture. Teacher only.
      if (!tag.teacher || !write || !Array.isArray(m.strokes)) return { out: [] };
      const list = (m.strokes as unknown[]).slice(0, MAX_INSERT_PAGES);
      const count = Math.max(0, ...list.map((s) => Number((s as Record<string, unknown>)?.pg) + 1 || 0));
      if (!count || meta.pages + count > BOARD_LIMITS.pages) return no("The board can hold " + BOARD_LIMITS.pages + " pages.");
      const first = meta.pages;
      meta.pages += count;
      const added: Stroke[] = [];
      for (const raw of list) {
        const r = raw as Record<string, unknown>;
        const st = cleanStroke({ ...r, pg: Number(r.pg) + first }, meta, tag.id);
        if (!st || st.k !== "img" || strokes.has(st.id)) continue;
        st.n = ++meta.seq; strokes.set(st.id, st); added.push(st);
      }
      return { out: [{ to: "all", msg: { t: "pages", pages: meta.pages, first } }, ...added.map((st) => ({ to: "all" as const, msg: { t: "add", st } }))], put: added, meta: true };
    }
    case "graph": {
      // The class graph: everyone who can draw may change it; the latest change is kept for people who join later.
      if (!write || typeof m.state !== "string" || m.state.length > 60000) return { out: [] };
      meta.graph = m.state;
      return { out: [{ to: "others", msg: { t: "graph", state: m.state, by: tag.id } }], meta: true };
    }
    case "cur": { // live mouse/pen pointer: the teacher's goes to everyone, a student's only to the teacher; not kept
      if (meta.curOff && !tag.teacher) return { out: [] };
      if (m.x === null) return { out: [{ to: tag.teacher ? "others" : "teachers", msg: { t: "cur", by: tag.id, x: null } }] };
      if (!Number.isInteger(m.pg) || (m.pg as number) < 0 || (m.pg as number) >= meta.pages || !num(m.x, -200, 1300) || !num(m.y, -200, PAGE_H + 200)) return { out: [] };
      if (meta.curOff) return { out: [] };
      return { out: [{ to: tag.teacher ? "others" : "teachers", msg: { t: "cur", by: tag.id, name: tag.name, teacher: tag.teacher, pg: m.pg, x: Math.round(m.x as number), y: Math.round(m.y as number) } }] };
    }
    case "space": { // insert space: everything on the page below y moves down by dy; if it no longer fits, it moves to a new page right after
      const p = Number(m.pg), y = Number(m.y), dy = Number(m.dy);
      if (!write || !Number.isInteger(p) || p < 0 || p >= meta.pages || !num(y, 0, PAGE_H) || !num(dy, 10, PAGE_H)) return { out: [] };
      const fullPage = (st: Stroke) => st.k === "img" && Math.abs((st.f[4] ?? 0) - (st.f[1] ?? 0)) >= PAGE_H * 0.8; // a PDF page picture stays put
      const ys = (st: Stroke) => { const a: number[] = []; for (let i = 1; i < st.f.length; i += 3) a.push(st.f[i]); return a; };
      const below = [...strokes.values()].filter((st) => st.pg === p && !fullPage(st) && Math.min(...ys(st)) >= y);
      const bottom = below.length ? Math.max(...below.map((st) => Math.max(...ys(st)))) : 0;
      const ins = !!below.length && bottom + dy > PAGE_H && meta.pages < BOARD_LIMITS.pages; // a PDF page: always a blank page after it
      const pdfPage = [...strokes.values()].some((st) => st.pg === p && fullPage(st));
      const newPage = ins || (pdfPage && meta.pages < BOARD_LIMITS.pages);
      const moved: Stroke[] = [];
      if (newPage) { meta.pages++; for (const st of strokes.values()) if (st.pg > p) { st.pg++; moved.push(st); } shiftTabs(meta, p + 1, 1); }
      const off = ins ? 30 - y : dy; // to the top of the new page, or just down
      if (!pdfPage || ins) for (const st of below) { if (ins) st.pg = p + 1; for (let i = 1; i < st.f.length; i += 3) st.f[i] = Math.round((st.f[i] + off) * 10) / 10; if (!moved.includes(st)) moved.push(st); }
      const ids = (!pdfPage || ins) ? below.map((st) => st.id) : [];
      return { out: [{ to: "all", msg: { t: "space", pg: p, ins: newPage, ids, off, move: ins, pages: meta.pages, by: tag.id } }, ...(newPage ? tabsOut(meta) : [])], put: moved, meta: newPage };
    }
    case "live": case "laser": {
      if (!write) return { out: [] };
      return { out: [{ to: "others", msg: { ...m, by: tag.id } }] }; // drawing in progress and the laser pointer: passed on, not kept
    }
    case "tabgo": case "tabadd": case "tabdel": { // one tab at a time, so a student never sends (or loses) the whole list
      if (!canTabs(meta, tag)) return no("Your teacher opens the tabs in this class.");
      const tabs = meta.tabs?.length ? meta.tabs : [{ id: "b1", k: "board", title: "Board-1", pg: 0, n: 0 } as Tab], out: Out[] = [];
      if (m.t === "tabgo") {
        if (!tabs.some((x) => x.id === m.id)) return { out: [] };
        meta.tab = String(m.id); meta.tp = num(m.tp, 0, 500) ? Math.round(m.tp as number) : 0;
      } else if (m.t === "tabdel") {
        const t = tabs.find((x) => x.id === m.id);
        if (!t || tabs.length < 2 || (!tag.teacher && t.by !== tag.id)) return { out: [] }; // a student closes only a tab they added
        meta.tabs = tabs.filter((x) => x !== t);
        if (meta.tab === t.id || !meta.tab) { meta.tab = meta.tabs[0].id; meta.tp = 0; }
        return { out: tabsOut(meta), meta: true };
      } else {
        const r = m.tab as Record<string, unknown> | null;
        if (!r || typeof r !== "object" || (!tag.teacher && !STUDENT_TABS.includes(String(r.k)))) return { out: [] };
        if (tabs.length >= 30) return no("There are too many tabs. Close one first.");
        const same = r.k === "graph" ? tabs.find((x) => x.k === "graph") : undefined; // one graph per class
        if (same) meta.tab = same.id;
        else {
          if (r.k === "board" && meta.pages >= BOARD_LIMITS.pages) return no("The board can hold " + BOARD_LIMITS.pages + " pages.");
          const t = cleanTabs([{ ...r, by: tag.id, pg: 0, n: 0 }], meta.pages)[0];
          if (!t || tabs.some((x) => x.id === t.id)) return no("That could not be added. Check the link.");
          if (t.k === "board") { t.pg = meta.pages++; t.title = "Board-" + (tabs.filter((x) => x.k === "board").length + 1); out.push({ to: "all", msg: { t: "pages", pages: meta.pages } }); }
          tabs.push(t); meta.tab = t.id;
        }
        meta.tp = 0;
      }
      meta.tabs = tabs;
      return { out: [...out, ...tabsOut(meta)], meta: true };
    }
  }
  if (!tag.teacher) return { out: [] };
  // ---------- teacher only ----------
  switch (m.t) {
    case "paper":
      if (!(PAPERS as readonly string[]).includes(String(m.to))) return { out: [] };
      meta.paper = String(m.to);
      return { out: [{ to: "others", msg: { t: "paper", to: meta.paper } }], meta: true };
    case "clear": case "clearStudents": {
      const pg = m.t === "clear" ? m.pg : null;
      const ids = [...strokes.values()].filter((s) => (pg === null ? s.by !== tag.id : s.pg === pg)).map((s) => s.id);
      ids.forEach((id) => strokes.delete(id));
      return { out: [{ to: "all", msg: { t: "del", ids } }], del: ids };
    }
    case "tabs": { // content tabs (Board-1, PDFs, Google Slides) and which one everyone sees; teacher only
      if (!tag.teacher || !Array.isArray(m.tabs)) return { out: [] };
      const tabs = cleanTabs(m.tabs, meta.pages);
      if (!tabs.length) return { out: [] };
      meta.tabs = tabs; meta.tab = tabs.some((x) => x.id === m.tab) ? String(m.tab) : tabs[0].id; meta.tp = num(m.tp, 0, 500) ? Math.round(m.tp as number) : 0;
      return { out: [{ to: "all", msg: { t: "tabs", tabs, tab: meta.tab, tp: meta.tp } }], meta: true };
    }
    case "perm": { // teacher: { what: "draw"|"chat"|"files", on: boolean, id?: student id (omit = everyone) }
      const what = String(m.what), on = !!m.on, id = Number(m.id) || 0;
      if (what === "tabs") { meta.tabsOn = on; return { out: [{ to: "all", msg: { t: "perm", locked: meta.locked, ...permsOf(meta) } }], meta: true }; }
      if (!["draw", "chat", "files"].includes(what)) return { out: [] };
      const b = meta.block ||= { draw: [], chat: [], files: [] };
      const a = meta.allow ||= { draw: [], chat: [], files: [] };
      const w = what as "draw" | "chat" | "files", list = b[w], ok = a[w];
      const allOff = w === "draw" ? meta.locked : w === "chat" ? !!meta.chatOff : !!meta.filesOff;
      const drop = (l: number[]) => { const i = l.indexOf(id); if (i >= 0) l.splice(i, 1); }, put = (l: number[]) => { if (!l.includes(id) && l.length < 200) l.push(id); };
      if (id) { drop(list); drop(ok); if (on && allOff) put(ok); if (!on && !allOff) put(list); }
      else { ok.length = 0; if (what === "draw") meta.locked = !on; else if (what === "chat") meta.chatOff = !on; else meta.filesOff = !on; list.length = 0; }
      return { out: [{ to: "all", msg: { t: "perm", locked: meta.locked, ...permsOf(meta) } }], meta: true };
    }
    case "calc": // teacher shows their SA-84 to the class (on) or stops (off); a fresh shared calculator each time
      meta.calc = m.on ? { acts: [] } : null;
      return { out: [{ to: "all", msg: { t: "calc", on: !!meta.calc } }], meta: true };
    case "calcact": { // one key action on the shared calculator; kept so late joiners replay it
      const a = String(m.a || "");
      if (!meta.calc || !a || a.length > 40 || meta.calc.acts.length >= 4000) return { out: [] };
      meta.calc.acts.push(a);
      return { out: [{ to: "others", msg: { t: "calcact", a } }], meta: meta.calc.acts.length % 20 === 0 }; // saved every 20 keys (kept in memory meanwhile)
    }
    case "timer": { // teacher: { sec: 1..5999 to start, 0 = stop, pause: true/false }
      const sec = Math.round(Number(m.sec) || 0), now = Date.now();
      if (m.pause !== undefined && meta.timer) {
        if (m.pause && !meta.timer.paused) meta.timer.paused = Math.max(0, meta.timer.end - now);
        else if (!m.pause && meta.timer.paused) { meta.timer.end = now + meta.timer.paused; delete meta.timer.paused; }
      } else meta.timer = sec > 0 && sec < 6000 ? { end: now + sec * 1000, dur: sec, label: String(m.label || "").slice(0, 60) } : null;
      return { out: [{ to: "all", msg: { t: "timer", timer: meta.timer || null, now } }], meta: true };
    }
    case "lock":
      meta.locked = !!m.on;
      if (meta.allow) meta.allow.draw = []; // pausing or resuming drawing starts afresh: nobody keeps a special pen
      return { out: [{ to: "all", msg: { t: "lock", on: meta.locked } }, { to: "all", msg: { t: "perm", locked: meta.locked, ...permsOf(meta) } }], meta: true };
    case "cursors": // teacher: show live pointers (on by default)
      meta.curOff = !m.on;
      return { out: [{ to: "all", msg: { t: "cursors", on: !meta.curOff } }], meta: true };
    case "follow":
      meta.follow = !!m.on;
      if (!meta.follow) meta.view = null;
      return { out: [{ to: "all", msg: { t: "follow", on: meta.follow, view: meta.view } }], meta: true };
    case "lview": { // a course lesson: where the teacher is reading (y) and which solutions are open (o)
      const o = Array.isArray(m.o) ? (m.o as unknown[]).filter((x) => num(x, 0, 500)).slice(0, 200) : [];
      if (!num(m.l, 1, 1e9) || !num(m.y, 0, 100000)) return { out: [] };
      return { out: [{ to: "others", msg: { t: "lview", l: m.l, y: m.y, o } }] };
    }
    case "view": {
      const v = m.v as View | undefined;
      if (!meta.follow || !v || !num(v.cx, -5000, 5000) || !num(v.ty, -5000, 100000) || !num(v.z, 0.1, 10)) return { out: [] };
      meta.view = { cx: v.cx, ty: v.ty, z: v.z };
      return { out: [{ to: "others", msg: { t: "view", v: meta.view } }] }; // kept in memory; saved with the next change
    }
  }
  return { out: [] };
}

// Students may draw from 30 minutes before the class until 60 minutes after it; after that the board is read-only.
export function studentWritable(startIso: string, endIso: string, status: string, now = Date.now()) {
  return status === "confirmed" && now >= Date.parse(startIso) - 30 * 60000 && now <= Date.parse(endIso) + 60 * 60000;
}

// "av": { t: "av", key, sid, tracks: [{ name, kind }], mic, cam } announces this person's video; { t: "av", off: true } leaves it.
export function avMessage(raw: string): { av: Record<string, unknown> | null } | null {
  if (raw.length > 4000) return null;
  let m: Record<string, unknown>;
  try { m = JSON.parse(raw); } catch { return null; }
  if (m.t !== "av") return null;
  if (m.off === true) return { av: null };
  const ok = (v: unknown) => typeof v === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(v);
  if (!ok(m.key) || !ok(m.sid) || !Array.isArray(m.tracks)) return null;
  const tracks = (m.tracks as Record<string, unknown>[]).slice(0, 4).filter((t) => t && ok(t.name) && (t.kind === "audio" || t.kind === "video")).map((t) => ({ name: t.name, kind: t.kind }));
  return { av: { key: m.key, sid: m.sid, tracks, mic: m.mic !== false, cam: m.cam !== false, hand: m.hand === true, at: typeof m.at === "number" && Number.isFinite(m.at) ? m.at : 0 } };
}

// Connection numbers from one person (public/class-net.js): only known fields, as sensible numbers.
export function netMessage(raw: string): Record<string, number> | null {
  if (raw.length > 500) return null;
  let m: Record<string, unknown>;
  try { m = JSON.parse(raw); } catch { return null; }
  if (m.t !== "net") return null;
  const out: Record<string, number> = {};
  for (const k of ["rtt", "jitter", "upLoss", "downLoss", "delay", "lag", "lvl"]) if (typeof m[k] === "number" && Number.isFinite(m[k])) out[k] = Math.min(60000, Math.max(0, m[k] as number));
  return out;
}

// Class chat: { t: "chat", text } -> a message everyone sees (and people who join later, up to CHAT_KEEP).
export const CHAT_KEEP = 200;
export interface ChatMsg { id: string; by: number; name: string; teacher: boolean; text: string; at: number }
export function chatMessage(raw: string, tag: BoardTag, now = Date.now()): ChatMsg | string | null {
  if (raw.length > 4000) return null;
  let m: Record<string, unknown>;
  try { m = JSON.parse(raw); } catch { return null; }
  if (m.t !== "chat" || typeof m.text !== "string") return null;
  if (!tag.teacher && !tag.writable) return "Chat is closed for this class now.";
  const text = m.text.replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, 500);
  if (!text) return null;
  return { id: now.toString(36) + Math.random().toString(36).slice(2, 6), by: tag.id, name: tag.name, teacher: tag.teacher, text, at: now };
}

const DOCS = /^https:\/\/docs\.google\.com\/(document|spreadsheets|presentation|forms)\/d\/[A-Za-z0-9_-]{10,100}(\/[a-z]+)?(\?[A-Za-z0-9_=&%.-]{0,200})?$/;
const WEB = /^https:\/\/[A-Za-z0-9.-]+\.[A-Za-z]{2,}(:\d{2,5})?(\/[^\s"'<>\\]{0,300})?$/;
const SLIDES = /^https:\/\/docs\.google\.com\/presentation\/d\/[A-Za-z0-9_-]{10,100}$/;
export function cleanTabs(raw: unknown[], pages: number): Tab[] {
  const out: Tab[] = [];
  for (const r of raw.slice(0, 30) as Record<string, unknown>[]) {
    if (!r || typeof r.id !== "string" || !/^[a-z0-9]{1,20}$/.test(r.id) || out.some((x) => x.id === r.id)) continue;
    const k = r.k === "pdf" || r.k === "sheet" || r.k === "slides" || r.k === "screen" || r.k === "graph" || r.k === "yt" || r.k === "doc" || r.k === "web" || r.k === "lesson" ? r.k : "board";
    const t: Tab = { id: r.id, k, title: typeof r.title === "string" ? r.title.trim().slice(0, 60) || "Tab" : "Tab",
      pg: num(r.pg, 0, Math.max(0, pages - 1)) ? Math.round(r.pg as number) : 0, n: num(r.n, 0, 500) ? Math.round(r.n as number) : 0 };
    if (Number.isInteger(r.by)) t.by = r.by as number; // the student who added it
    if (k === "screen") { if (typeof r.key !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(r.key)) continue; t.key = r.key; }
    if (k === "slides") { if (typeof r.url !== "string" || !SLIDES.test(r.url)) continue; t.url = r.url; }
    if (k === "doc") { if (typeof r.url !== "string" || !DOCS.test(r.url)) continue; t.url = r.url; }
    if (k === "web") { if (typeof r.url !== "string" || !WEB.test(r.url) || r.url.includes("@")) continue; t.url = r.url; }
    if (k === "lesson") { if (!num(r.lid, 1, 1e9) || typeof r.key !== "string" || !/^[0-9a-f]{20}$/.test(r.key)) continue; t.lid = Math.round(r.lid as number); t.key = r.key; } // key: lets this class read the lesson (class-board.ts)
    if (k === "yt") { if (typeof r.vid !== "string" || !/^[A-Za-z0-9_-]{11}$/.test(r.vid)) continue; t.vid = r.vid; t.play = r.play === true; t.at = num(r.at, 0, 864000) ? Math.round((r.at as number) * 10) / 10 : 0; }
    out.push(t);
  }
  return out;
}

// Annotation layer over Slides and screen shares: strokes in 0..1 of the shown picture, kept per layer (tab id, or tab:slide).
export interface Ann { id: string; by: number; c: string; w: number; p: number[]; t?: boolean } // t: drawn by the teacher (live quiz)
export function annMessage(raw: string, tag: BoardTag): { layer: string; st?: Ann; clear?: "mine" | "all"; del?: string[] } | null {
  if (raw.length > 64000) return null;
  let m: Record<string, unknown>;
  try { m = JSON.parse(raw); } catch { return null; }
  if (typeof m.layer !== "string" || !/^[a-z0-9:]{1,40}$/.test(m.layer)) return null;
  if (m.t === "anndel") { const ids = Array.isArray(m.ids) ? (m.ids as unknown[]).filter((x): x is string => typeof x === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(x)).slice(0, 200) : []; return ids.length ? { layer: m.layer, del: ids } : null; }
  if (m.t === "annclear") return { layer: m.layer, clear: m.all === true && tag.teacher ? "all" : "mine" };
  const st = m.st as Record<string, unknown> | undefined;
  if (m.t !== "ann" || !st || typeof st.id !== "string" || !/^[A-Za-z0-9_-]{1,40}$/.test(st.id) || typeof st.c !== "string" || !/^#[0-9a-fA-F]{6}$/.test(st.c)) return null;
  const p = st.p, dp = m.layer.startsWith("ls:") ? 1e6 : 1e4; // a lesson is one very long sheet, so its points need more digits
  if (!Array.isArray(p) || p.length < 2 || p.length > 4000 || p.length % 2 || !p.every((x) => num(x, -0.05, 1.05))) return null;
  return { layer: m.layer, st: { id: st.id, by: tag.id, c: st.c, w: num(st.w, 1, 40) ? (st.w as number) : 3, p: (p as number[]).map((x) => Math.round(x * dp) / dp) } };
}

// Keep content tabs pointing at the same pages after a page is inserted (d = 1) or deleted (d = -1) at "at".
function shiftTabs(meta: BoardMeta, at: number, d: number) {
  if (!meta.tabs) return;
  for (const t of meta.tabs) {
    if (t.k === "slides" || t.k === "screen" || t.k === "graph" || t.k === "lesson") continue;
    if (d > 0 && (t.k === "pdf" || t.k === "sheet") && at > t.pg && at <= t.pg + t.n) { t.n++; continue; } // a page added inside a PDF stays in it
    if (d > 0 ? t.pg >= at : t.pg > at) t.pg = Math.max(0, t.pg + d);
    else if (d < 0 && (t.k === "pdf" || t.k === "sheet") && at >= t.pg && at < t.pg + t.n) t.n = Math.max(0, t.n - 1);
  }
}
const tabsOut = (meta: BoardMeta): Out[] => meta.tabs ? [{ to: "all", msg: { t: "tabs", tabs: meta.tabs, tab: meta.tab || meta.tabs[0].id, tp: meta.tp || 0 } }] : [];
