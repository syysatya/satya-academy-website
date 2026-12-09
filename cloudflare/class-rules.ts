// What a class deleted in Google Calendar means. Kept apart from classes.ts so it can be tested on its own
// (tests/class-rules.test.mjs).
//
//  - Deleted, and the SAME weekly slot (weekday + time, ±1 hour for daylight saving) of its series
//    still has classes after it                                → "cancelled" (one class called off)
//  - Otherwise it is a leftover of a schedule change, "this and following", or a deleted series:
//      already stored by us as a normal class that was over    → "held" (it happened)
//      anything else                                            → "removed" (not shown, not counted)
//  - A deleted one-time event (usually created by mistake)      → "removed"

const INSTANCE_SUFFIX = /_\d{8}(T\d{6}Z?)?$/;
const WEEK_MIN = 7 * 24 * 60;

/** The repeating series an event belongs to, or "" for a one-time event. */
export function seriesId(eventId: string, recurringEventId = ""): string {
  if (recurringEventId) return recurringEventId;
  return INSTANCE_SUFFIX.test(eventId) ? eventId.replace(INSTANCE_SUFFIX, "") : "";
}

/** Start times of still-scheduled classes, per repeating series. */
export function liveBySeries(events: { id: string; status: string; start: string; recurringEventId?: string }[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const e of events) {
    if (e.status === "cancelled" || !e.start) continue;
    const s = seriesId(e.id, e.recurringEventId || "");
    if (!s) continue;
    if (!out.has(s)) out.set(s, []);
    out.get(s)!.push(e.start);
  }
  return out;
}

const weekMinute = (iso: string) => (((Math.floor(Date.parse(iso) / 60000)) % WEEK_MIN) + WEEK_MIN) % WEEK_MIN;

/** Does the same weekly slot (±60 min) still have a class after `start`? */
export function slotContinues(start: string, live: string[]): boolean {
  const w = weekMinute(start);
  return live.some((l) => {
    if (l <= start) return false;
    const d = Math.abs(weekMinute(l) - w);
    return Math.min(d, WEEK_MIN - d) <= 60;
  });
}

export type DeletedFate = "cancelled" | "held" | "removed";

export function deletedFate(o: { series: string; continues: boolean; wasHeld: boolean }): DeletedFate {
  if (!o.series) return "removed";
  if (o.continues) return "cancelled";
  return o.wasHeld ? "held" : "removed";
}
