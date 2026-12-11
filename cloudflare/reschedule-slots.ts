// Which one-hour times a student may move a class to. Pure functions (no database), so they can be tested.
//
// Rules (set by the teacher, 2026-12-08):
//  - a class can be changed until 24 hours before it starts, and the new time must also be at least 24 hours away
//  - the new time must be within the next 14 days
//  - slots start on the hour in US time. Every US time zone is a whole number of hours from UTC, so that means
//    on the hour in UTC (:30 in India).
//  - a slot must sit inside the teacher's teaching hours and must not overlap anything busy in the calendars
//    that count for availability, or another student's pending/approved change.

export const HOUR = 3600000;
export const DAY = 24 * HOUR;
export const LEAD_MS = 24 * HOUR;   // no changes within 24 hours
export const RANGE_MS = 14 * DAY;   // new time within the next 14 days
export const SLOT_MS = HOUR;        // classes are one hour

// Teaching hours in the teacher's time zone. days[0] = Sunday … days[6] = Saturday; each range is minutes after midnight.
export type TeachingHours = { tz: string; days: Array<Array<[number, number]>> };
export type Block = [number, number]; // [startMs, endMs)

export function emptyHours(tz = "Asia/Kolkata"): TeachingHours {
  return { tz, days: [[], [], [], [], [], [], []] };
}

// Checks a stored or posted value; returns a clean copy, or null.
export function cleanHours(value: unknown): TeachingHours | null {
  if (!value || typeof value !== "object") return null;
  const v = value as { tz?: unknown; days?: unknown };
  const tz = typeof v.tz === "string" && v.tz.length < 60 ? v.tz : "";
  if (!tz || !validTimeZone(tz) || !Array.isArray(v.days) || v.days.length !== 7) return null;
  const days: Array<Array<[number, number]>> = [];
  for (const d of v.days) {
    if (!Array.isArray(d) || d.length > 12) return null;
    const ranges: Array<[number, number]> = [];
    for (const r of d) {
      if (!Array.isArray(r) || r.length !== 2) return null;
      const a = Number(r[0]), b = Number(r[1]);
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b > 1440 || a >= b) return null;
      ranges.push([a, b]);
    }
    days.push(ranges.sort((x, y) => x[0] - y[0]));
  }
  return { tz, days };
}
export function validTimeZone(tz: string): boolean {
  try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); return true; } catch { return false; }
}

const fmtCache = new Map<string, Intl.DateTimeFormat>();
// Weekday (0 = Sunday) and minutes after midnight of a moment, in a time zone.
export function localParts(ms: number, tz: string): { weekday: number; minutes: number } {
  let f = fmtCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    fmtCache.set(tz, f);
  }
  const parts = f.formatToParts(new Date(ms));
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "";
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { weekday, minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")) };
}

// Is [start, start + 1 h) completely inside one teaching-hours range (in the teacher's time zone)?
export function insideTeachingHours(startMs: number, hours: TeachingHours, slotMs = SLOT_MS): boolean {
  const { weekday, minutes } = localParts(startMs, hours.tz);
  const len = Math.round(slotMs / 60000);
  // Daylight-saving days can make the wall-clock hour shorter or longer: check the end too.
  const endParts = localParts(startMs + slotMs, hours.tz);
  const endMinutes = endParts.weekday === weekday ? endParts.minutes : endParts.minutes === 0 ? 1440 : -1;
  if (endMinutes - minutes !== len) return false;
  return (hours.days[weekday] || []).some(([a, b]) => minutes >= a && minutes + len <= b);
}

const overlaps = (s: number, e: number, b: Block) => s < b[1] && b[0] < e;

// Removes ONE busy block that is exactly the class being moved (so moving by 30 minutes is not blocked by itself).
export function withoutOwnClass(busy: Block[], own: Block): Block[] {
  const i = busy.findIndex((b) => b[0] === own[0] && b[1] === own[1]);
  return i < 0 ? busy : busy.slice(0, i).concat(busy.slice(i + 1));
}

export type SlotInput = {
  nowMs: number;
  hours: TeachingHours;
  busy: Block[];        // busy times from the teacher's calendars (the class being moved already removed)
  held: Block[];        // other students' pending or approved new times
  current: Block;       // the class's current time (not offered as a "new" time)
  extra?: Block[];      // dated extra hours: a slot fully inside one counts as available even outside the weekly hours
};

// Every free one-hour start time, in order.
export function freeSlots(input: SlotInput): number[] {
  const { nowMs, hours, busy, held, current } = input, extra = input.extra || [];
  const first = Math.ceil((nowMs + LEAD_MS) / HOUR) * HOUR; // on the hour (UTC) = on the hour in every US time zone
  const last = nowMs + RANGE_MS;
  const blocks = busy.concat(held);
  const out: number[] = [];
  for (let s = first; s <= last; s += HOUR) {
    const e = s + SLOT_MS;
    if (s === current[0]) continue;
    if (!insideTeachingHours(s, hours) && !extra.some((b) => s >= b[0] && e <= b[1])) continue;
    if (blocks.some((b) => overlaps(s, e, b))) continue;
    out.push(s);
  }
  return out;
}

// Can this class still be changed? Returns "" if yes, otherwise the reason shown to the student.
export function editBlockReason(c: { startMs: number; status: string; groupClass: boolean; openRequest: boolean }, nowMs: number): string {
  if (c.status !== "upcoming") return "Only upcoming classes can be changed.";
  if (c.groupClass) return "Group classes can't be changed here. Please message your teacher.";
  if (c.openRequest) return "You already asked to change this class.";
  if (c.startMs - nowMs < LEAD_MS) return "Changes close 24 hours before the class.";
  return "";
}
