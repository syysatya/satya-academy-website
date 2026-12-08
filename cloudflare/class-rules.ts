// What a class deleted in Google Calendar means. Kept apart from classes.ts so it can be tested on its own
// (tests/class-rules.test.mjs).
//
//  - One class of a repeating series deleted, and the series goes on after it  → "cancelled"
//  - The whole series deleted (student left), or "this and following" (schedule changed):
//      classes that were already over when it was deleted                    → "held" (they happened)
//      classes after that                                                     → "removed" (not shown, not counted)
//  - A deleted one-time event (usually created by mistake)                    → "removed"

const INSTANCE_SUFFIX = /_\d{8}(T\d{6}Z?)?$/;

/** The repeating series an event belongs to, or "" for a one-time event. */
export function seriesId(eventId: string, recurringEventId = ""): string {
  if (recurringEventId) return recurringEventId;
  return INSTANCE_SUFFIX.test(eventId) ? eventId.replace(INSTANCE_SUFFIX, "") : "";
}

/** For each repeating series, the start of its latest class that is still scheduled. */
export function lastLiveBySeries(events: { id: string; status: string; start: string; recurringEventId?: string }[]): Map<string, string> {
  const out = new Map<string, string>();
  for (const e of events) {
    if (e.status === "cancelled" || !e.start) continue;
    const s = seriesId(e.id, e.recurringEventId || "");
    if (s && e.start > (out.get(s) || "")) out.set(s, e.start);
  }
  return out;
}

export type DeletedFate = "cancelled" | "held" | "removed";

export function deletedFate(o: {
  series: string;            // seriesId(), "" for a one-time event
  start: string; end: string; // the class time (UTC ISO)
  updated: string;           // when Google last changed it = when it was deleted (sync script version 3+), or ""
  lastLive: string;          // latest still-scheduled class of the same series, or ""
  wasHeld: boolean;          // we stored it as a normal class and it was already over (used when `updated` is missing)
}): DeletedFate {
  if (!o.series) return "removed";
  if (o.lastLive && o.lastLive > o.start) return "cancelled";
  if (o.updated) return o.end && o.end <= o.updated ? "held" : "removed";
  return o.wasHeld ? "held" : "removed";
}

