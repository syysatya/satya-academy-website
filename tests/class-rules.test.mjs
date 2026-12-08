// Tests for what a class deleted in Google Calendar means. Run with:  node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { seriesId, lastLiveBySeries, deletedFate } from "../cloudflare/class-rules.ts";

const weekly = (base, n, status, startDay = 1) =>
  Array.from({ length: n }, (_, i) => {
    const d = String(startDay + 7 * i).padStart(2, "0");
    return { id: `${base}_202612${d}T150000Z`, status, start: `2026-12-${d}T15:00:00.000Z` };
  });

test("series id comes from recurringEventId or the instance id", () => {
  assert.equal(seriesId("abc_20261208T150000Z"), "abc");
  assert.equal(seriesId("abc_20261208"), "abc");
  assert.equal(seriesId("oneoff123"), "");
  assert.equal(seriesId("x_20261208T150000Z", "abc"), "abc");
});

test("one class deleted from a series that goes on = cancelled", () => {
  const events = weekly("s1", 4, "confirmed");
  events[1].status = "cancelled";
  const live = lastLiveBySeries(events);
  assert.equal(deletedFate({ series: "s1", start: events[1].start, end: "2026-12-08T16:00:00.000Z", updated: "2026-12-07T10:00:00.000Z", lastLive: live.get("s1"), wasHeld: false }), "cancelled");
});

test("whole series deleted (student left): classes before the deletion happened, later ones disappear", () => {
  const events = weekly("s2", 4, "cancelled");
  const live = lastLiveBySeries(events);
  assert.equal(live.get("s2"), undefined);
  const deletedAt = "2026-12-10T00:00:00.000Z";
  const fate = (e) => deletedFate({ series: "s2", start: e.start, end: e.start.replace("15:00", "16:00"), updated: deletedAt, lastLive: "", wasHeld: false });
  assert.deepEqual(events.map(fate), ["held", "held", "removed", "removed"]);
});

test("this-and-following deleted (schedule changed): the tail is not cancelled", () => {
  const events = weekly("s3", 4, "confirmed");
  events[2].status = "cancelled"; events[3].status = "cancelled";
  const live = lastLiveBySeries(events);
  for (const e of events.slice(2)) {
    assert.equal(deletedFate({ series: "s3", start: e.start, end: e.start, updated: "2026-12-12T00:00:00.000Z", lastLive: live.get("s3"), wasHeld: false }), "removed");
  }
});

test("a deleted one-time event is removed", () => {
  assert.equal(deletedFate({ series: "", start: "2026-12-08T15:00:00.000Z", end: "2026-12-08T16:00:00.000Z", updated: "2026-12-01T00:00:00.000Z", lastLive: "", wasHeld: true }), "removed");
});

test("old sync script (no update time): only classes we already saw as held stay", () => {
  const base = { series: "s4", start: "2026-12-01T15:00:00.000Z", end: "2026-12-01T16:00:00.000Z", updated: "", lastLive: "" };
  assert.equal(deletedFate({ ...base, wasHeld: true }), "held");
  assert.equal(deletedFate({ ...base, wasHeld: false }), "removed");
});
