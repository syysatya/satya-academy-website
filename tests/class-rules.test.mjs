// Tests for what a class deleted in Google Calendar means. Run with:  node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { seriesId, liveBySeries, slotContinues, deletedFate } from "../cloudflare/class-rules.ts";

const at = (d, hm = "15:00") => `2026-${d}T${hm}:00.000Z`;

test("series id comes from recurringEventId or the instance id", () => {
  assert.equal(seriesId("abc_20261208T150000Z"), "abc");
  assert.equal(seriesId("oneoff123"), "");
  assert.equal(seriesId("x_20261208T150000Z", "abc"), "abc");
});

test("one class off, same slot goes on = cancelled", () => {
  const live = [at("12-01"), at("12-15"), at("12-22")];
  assert.equal(slotContinues(at("12-08"), live), true);
  assert.equal(deletedFate({ series: "s", continues: true, wasHeld: false }), "cancelled");
});

test("daylight saving shift of one hour still counts as the same slot", () => {
  assert.equal(slotContinues("2027-03-06T19:00:00.000Z", ["2027-03-20T18:00:00.000Z"]), true);
});

test("series time changed (22:00 -> 17:00): old times are not cancellations", () => {
  const live = [at("12-13", "17:00"), at("12-20", "17:00")];
  assert.equal(slotContinues(at("12-13", "22:00"), live), false);
});

test("day changed (Thu -> Sat): old Thursdays are not cancellations", () => {
  assert.equal(slotContinues(at("12-10"), [at("12-12"), at("12-19")]), false);
});

test("Mon/Thu series: one Monday off is cancelled even with a Thursday 3 days later", () => {
  assert.equal(slotContinues(at("12-07"), [at("12-10"), at("12-14")]), true);
});

test("this-and-following / whole series deleted: nothing later in the slot", () => {
  const live = liveBySeries([{ id: "s_20261201T150000Z", status: "confirmed", start: at("12-01") }]);
  assert.equal(slotContinues(at("12-08"), live.get("s")), false);
  assert.equal(deletedFate({ series: "s", continues: false, wasHeld: true }), "held");
  assert.equal(deletedFate({ series: "s", continues: false, wasHeld: false }), "removed");
});

test("a deleted one-time event is removed", () => {
  assert.equal(deletedFate({ series: "", continues: true, wasHeld: true }), "removed");
});
