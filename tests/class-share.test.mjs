// The class message for students (public/class-share.js). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
await import("../public/class-share.js");
const { text, zoneOf } = globalThis.ClassShare;
const c = { name: "SA_Sukeerthi_G5_English_Ghaziya", startAt: "2026-12-22T01:00:00Z", endAt: "2026-12-22T02:00:00Z", url: "https://satyaacademy.org/class/49137" };
test("message uses the student's day, time and zone", () => {
  assert.equal(text(c, "America/Chicago"), `Upcoming class: SA Sukeerthi G5 English Ghaziya
Monday, 21 December · 7:00 – 8:00pm
Time zone: Central Time - Chicago
Please log in and open the class a few minutes before it starts:
https://satyaacademy.org/class/49137`);
  assert.match(text(c, "Asia/Kolkata"), /Tuesday, 22 December · 6:30 – 7:30am\nTime zone: India Standard Time - Kolkata/);
  assert.match(text({ ...c, startAt: "2026-07-01T16:30:00Z", endAt: "2026-07-01T17:30:00Z" }, "America/Chicago"), /11:30am – 12:30pm/);
});
test("zone: class name, then the student's portal, else unknown", () => {
  assert.equal(zoneOf("Asha 6 PM EST", "America/Chicago"), "America/New_York");
  assert.equal(zoneOf("Asha Math", "America/Chicago"), "America/Chicago");
  assert.equal(zoneOf("Asha Math", ""), "");
});
