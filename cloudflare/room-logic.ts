// Study rooms for Math Tools: the rules, kept apart from Cloudflare so they can be tested with  node --test tests/
// A room has a host (who started it), one person "in control" whose changes everyone sees, and up to 30 people.
// The live room itself is a Durable Object (cloudflare/rooms.ts); this file only decides what each message does.

// Tools that support rooms. The key is the tool's address on the site; the value is the name people see.
// To add a tool: add it here AND connect it with SatyaRoom.attach on its page (see docs/ADDING-A-MATH-TOOL.md).
export const ROOM_TOOLS: Record<string, string> = {
  "/tools/functions/graphing-calculator": "Graphing Calculator",
  "/tools/differential-equations/slope-fields": "Slope Fields and Euler’s Method",
  "/tools/geometry/whiteboard": "Whiteboard", // live two-way board: class-board.ts /api/boardroom/<code>/ws
};

export const LIMITS = {
  people: 30,                 // different people in one room
  stateChars: 64000,          // size of one tool's shared state
  messageChars: 70000,        // size of one message from a browser
  roomHours: 3,               // a room closes by itself after this long
  emptyMinutes: 15,           // ...or this long after the last person leaves
  reactGapMs: 1500,           // one reaction per person every 1.5 seconds
  saveGapMs: 2000,            // while someone drags a slider, the shared state is saved at most this often
};

export const REACTIONS = ["up", "q", "got", "slow"] as const;

// Room codes: 6 letters/digits, without look-alikes (no I, L, O, 0, 1).
export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function newCode(random: (n: number) => Uint8Array): string {
  let out = "";
  while (out.length < 6) {
    for (const b of random(12)) {
      if (b < 248 && out.length < 6) out += CODE_ALPHABET[b % CODE_ALPHABET.length]; // 248 = 8 × 31, keeps every letter equally likely
    }
  }
  return out;
}
// Accepts what people type: lower case, spaces or dashes ("k7m 2qx", "K7M-2QX").
export function normalizeCode(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const code = input.toUpperCase().replace(/[\s-]/g, "");
  return /^[A-HJKMNP-Z2-9]{6}$/.test(code) ? code : null;
}

export interface Person { id: number; name: string; role: string }
export interface RoomMeta {
  code: string;
  hostId: number;
  hostName: string;
  toolPath: string;
  toolName: string;
  expiresAt: number;          // ms since 1970
  controllerId: number;       // who changes everyone's screen
  state: string | null;       // the tool's latest shared state (JSON text)
  v: number;                  // goes up by one with every state change
}
export type Out = { to: "all" | "others" | "me"; msg: Record<string, unknown> };
export interface Result { meta: RoomMeta; out: Out[]; end?: boolean; save?: "now" | "soon"; react?: boolean }

// The host and the teacher (admin) can pass control, take it back and end the room.
export const canLead = (meta: RoomMeta, p: Person) => p.id === meta.hostId || p.role === "admin";

// One entry per person (someone with two tabs open is one person).
export function peopleList(meta: RoomMeta, people: Person[]) {
  const seen = new Map<number, Person>();
  for (const p of people) if (!seen.has(p.id)) seen.set(p.id, p);
  return [...seen.values()]
    .map((p) => ({ id: p.id, name: p.name, host: p.id === meta.hostId, teacher: p.role === "admin" }))
    .sort((a, b) => Number(b.host) - Number(a.host) || Number(b.teacher) - Number(a.teacher) || a.name.localeCompare(b.name));
}

// Can this person come in? (Someone already inside, e.g. on a second tab, always can.)
export function joinRefusal(meta: RoomMeta | null, person: Person, present: Person[], now: number): string | null {
  if (!meta) return "missing";
  if (now >= meta.expiresAt) return "ended";
  const ids = new Set(present.map((p) => p.id));
  if (!ids.has(person.id) && ids.size >= LIMITS.people) return "full";
  return null;
}

// What one message from a browser does. `present` is everyone connected, the sender included.
export function roomMessage(meta: RoomMeta, sender: Person, raw: string, present: Person[]): Result {
  const none: Result = { meta, out: [] };
  if (typeof raw !== "string" || raw.length > LIMITS.messageChars) return none;
  let m: Record<string, unknown>;
  try { const parsed = JSON.parse(raw); if (!parsed || typeof parsed !== "object") return none; m = parsed; } catch { return none; }

  switch (m.t) {
    case "state": {
      if (sender.id !== meta.controllerId) return { meta, out: [{ to: "me", msg: { t: "notice", text: "Only the person in control changes everyone's screen." } }] };
      if (!m.state || typeof m.state !== "object") return none;
      const state = JSON.stringify(m.state);
      if (state.length > LIMITS.stateChars) return { meta, out: [{ to: "me", msg: { t: "notice", text: "This is too big to share. Try removing some lines." } }] };
      const next = { ...meta, state, v: meta.v + 1 };
      return { meta: next, out: [{ to: "others", msg: { t: "state", state: m.state, v: next.v, by: sender.id } }], save: m.final ? "now" : "soon" };
    }
    case "control": {
      if (!canLead(meta, sender)) return none;
      const to = Number(m.to);
      if (!present.some((p) => p.id === to)) return { meta, out: [{ to: "me", msg: { t: "notice", text: "That person has left the room." } }] };
      return { meta: { ...meta, controllerId: to }, out: [{ to: "all", msg: { t: "control", controller: to } }], save: "now" };
    }
    case "take": {
      if (!canLead(meta, sender)) return none;
      return { meta: { ...meta, controllerId: sender.id }, out: [{ to: "all", msg: { t: "control", controller: sender.id } }], save: "now" };
    }
    case "react": {
      if (!(REACTIONS as readonly string[]).includes(String(m.r))) return none;
      return { meta, out: [{ to: "all", msg: { t: "react", from: { id: sender.id, name: sender.name }, r: m.r } }], react: true };
    }
    case "end":
      return canLead(meta, sender) ? { meta, out: [], end: true } : none;
    default:
      return none;
  }
}

// Someone left. If the person in control has gone (and is not the host), control goes back to the host.
export function afterLeave(meta: RoomMeta, present: Person[]): Result {
  const stillHere = present.some((p) => p.id === meta.controllerId);
  if (stillHere || meta.controllerId === meta.hostId) return { meta, out: [] };
  return { meta: { ...meta, controllerId: meta.hostId }, out: [{ to: "all", msg: { t: "control", controller: meta.hostId } }], save: "now" };
}

// When the room should next check itself: its closing time, or 15 minutes after it became empty.
export function nextCheck(meta: RoomMeta, peopleCount: number, now: number): number {
  return peopleCount > 0 ? meta.expiresAt : Math.min(meta.expiresAt, now + LIMITS.emptyMinutes * 60000);
}
