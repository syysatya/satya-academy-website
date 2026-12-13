// Class requests on /teach always use the teacher filter (cloudflare/teachers.ts teachLoopCall). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { teachLoopCall } = await import("../cloudflare/teachers.ts");
const req = (ref) => new Request("https://satyaacademy.org/api/admin/reschedule", { headers: { Referer: ref } });

test("teacher dashboard requests go through the teacher filter", () => {
  assert.equal(teachLoopCall(req("https://satyaacademy.org/teach#/loop"), "/api/admin/reschedule", "reschedule"), true);
  assert.equal(teachLoopCall(req("https://satyaacademy.org/teach"), "/api/admin/bookings/12/approve", "bookings"), true);
});
test("admin dashboard and other paths are unchanged", () => {
  assert.equal(teachLoopCall(req("https://satyaacademy.org/teacher"), "/api/admin/reschedule", "reschedule"), false);
  assert.equal(teachLoopCall(req("https://satyaacademy.org/teach"), "/api/admin/reschedule/hours", "reschedule"), false);
});
