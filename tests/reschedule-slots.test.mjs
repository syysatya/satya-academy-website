// Tests for the "change class time" rules. Run with:  node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { freeSlots, insideTeachingHours, editBlockReason, withoutOwnClass, cleanHours, localParts, emptyHours, HOUR, DAY } from "../cloudflare/reschedule-slots.ts";

const iso = (ms) => new Date(ms).toISOString();
const T = (s) => Date.parse(s);
// Teaching hours in India: every day 05:30-09:30 and 18:30-22:30.
const ist = { tz: "Asia/Kolkata", days: Array.from({ length: 7 }, () => [[330, 570], [1110, 1350]]) };

test("slots start on the hour in US time (= :30 in India)", () => {
  const now = T("2026-12-08T00:00:00Z");
  const slots = freeSlots({ nowMs: now, hours: ist, busy: [], held: [], current: [0, 0] });
  assert.ok(slots.length > 0);
  for (const s of slots) {
    assert.equal(new Date(s).getUTCMinutes(), 0);
    assert.equal(localParts(s, "America/Chicago").minutes % 60, 0);
    assert.equal(localParts(s, "Asia/Kolkata").minutes % 60, 30);
  }
});

test("not within 24 hours, not after 14 days", () => {
  const now = T("2026-12-08T10:17:00Z");
  const slots = freeSlots({ nowMs: now, hours: ist, busy: [], held: [], current: [0, 0] });
  assert.ok(slots[0] >= now + DAY);
  assert.ok(slots[slots.length - 1] <= now + 14 * DAY);
});

test("whole hour must fit inside teaching hours", () => {
  // 05:30 IST = 00:00Z fits [05:30,09:30]; 08:30 IST = 03:00Z fits; 09:30 IST = 04:00Z does not.
  assert.ok(insideTeachingHours(T("2026-12-12T00:00:00Z"), ist));
  assert.ok(insideTeachingHours(T("2026-12-12T03:00:00Z"), ist));
  assert.ok(!insideTeachingHours(T("2026-12-12T04:00:00Z"), ist));
  const sundayOff = { tz: "Asia/Kolkata", days: ist.days.map((d, i) => (i === 0 ? [] : d)) };
  assert.ok(!insideTeachingHours(T("2026-12-13T00:00:00Z"), sundayOff)); // Sunday 05:30 IST
});

test("busy times and other students' requests block slots", () => {
  const now = T("2026-12-08T00:00:00Z");
  const busy = [[T("2026-12-12T00:30:00Z"), T("2026-12-12T01:00:00Z")]]; // a 30-min Codeyoung class
  const held = [[T("2026-12-12T02:00:00Z"), T("2026-12-12T03:00:00Z")]];
  const slots = freeSlots({ nowMs: now, hours: ist, busy, held, current: [0, 0] }).map(iso);
  assert.ok(!slots.includes("2026-12-12T00:00:00.000Z"));
  assert.ok(slots.includes("2026-12-12T01:00:00.000Z"));
  assert.ok(!slots.includes("2026-12-12T02:00:00.000Z"));
  assert.ok(slots.includes("2026-12-12T03:00:00.000Z"));
});

test("the class being moved does not block itself, and its own time is not offered", () => {
  const now = T("2026-12-08T00:00:00Z");
  const own = [T("2026-12-12T00:00:00Z"), T("2026-12-12T01:00:00Z")];
  const busy = withoutOwnClass([own, [T("2026-12-12T03:00:00Z"), T("2026-12-12T04:00:00Z")]], own);
  assert.equal(busy.length, 1);
  const slots = freeSlots({ nowMs: now, hours: ist, busy, held: [], current: own }).map(iso);
  assert.ok(!slots.includes("2026-12-12T00:00:00.000Z"));
  assert.ok(slots.includes("2026-12-12T01:00:00.000Z"));
});

test("US teaching hours across the daylight-saving change still give whole hours", () => {
  const chicago = { tz: "America/Chicago", days: Array.from({ length: 7 }, () => [[17 * 60, 21 * 60]]) };
  const now = T("2026-03-01T00:00:00Z"); // DST starts 8 Mar 2026
  const slots = freeSlots({ nowMs: now, hours: chicago, busy: [], held: [], current: [0, 0] });
  // Window: 1 Mar 18:00 CST → 14 Mar 19:00 CDT. First day 3 slots, last day 3, twelve full days of 4.
  assert.equal(slots.length, 3 + 12 * 4 + 3);
  for (const s of slots) { const m = localParts(s, "America/Chicago").minutes; assert.ok(m >= 1020 && m <= 1200 && m % 60 === 0); }
});

test("who may edit", () => {
  const now = T("2026-12-08T00:00:00Z");
  const ok = { startMs: now + 2 * DAY, status: "upcoming", groupClass: false, openRequest: false };
  assert.equal(editBlockReason(ok, now), "");
  assert.match(editBlockReason({ ...ok, startMs: now + 23 * HOUR }, now), /24 hours/);
  assert.match(editBlockReason({ ...ok, groupClass: true }, now), /Group/);
  assert.match(editBlockReason({ ...ok, openRequest: true }, now), /already/);
  assert.match(editBlockReason({ ...ok, status: "cancelled" }, now), /upcoming/);
});

test("teaching hours are validated", () => {
  assert.deepEqual(cleanHours(ist), ist);
  assert.equal(cleanHours({ tz: "Not/AZone", days: ist.days }), null);
  assert.equal(cleanHours({ tz: "Asia/Kolkata", days: [[[600, 500]], [], [], [], [], [], []] }), null);
  assert.equal(cleanHours({ tz: "Asia/Kolkata", days: [] }), null);
  assert.deepEqual(emptyHours().days.length, 7);
});
