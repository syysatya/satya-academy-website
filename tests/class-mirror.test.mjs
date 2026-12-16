// Test site: classes copied from the live database. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { classMirror } = await import("../cloudflare/class-mirror.ts");
test("changed classes and new calendars come from the live database; no LIVE_DB = nothing", async () => {
  const DB = makeD1(), LIVE = makeD1();
  const base = "INSERT INTO calendar_sources (calendar_id, name) VALUES ('calA', 'Sragvi Coding');";
  DB.raw.exec(base + "INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at, updated_at) VALUES (1, 'calA', 'e1', 'Coding', '2026-12-16T22:00:00.000Z', '2026-12-16T23:00:00.000Z', '2026-12-09 00:00:00');");
  LIVE.raw.exec(base + `INSERT INTO calendar_sources (calendar_id, name) VALUES ('calB', 'New');
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at, gcal_status, updated_at) VALUES (1, 'calA', 'e1', 'Coding', '2026-12-16T22:00:00.000Z', '2026-12-16T23:00:00.000Z', 'removed', '2026-12-14 20:31:29'),
      (2, 'calB', 'e2', 'New class', '2026-12-20T22:00:00.000Z', '2026-12-20T23:00:00.000Z', 'confirmed', '2026-12-15 01:00:00');`);
  assert.equal(await classMirror({ DB }), 0);
  assert.equal(await classMirror({ DB, LIVE_DB: LIVE }), 2);
  assert.equal(DB.raw.prepare("SELECT gcal_status FROM class_sessions WHERE id = 1").get().gcal_status, "removed");
  assert.equal(DB.raw.prepare("SELECT name FROM calendar_sources WHERE calendar_id = 'calB'").get().name, "New");
  assert.equal(await classMirror({ DB, LIVE_DB: LIVE }), 0);
});
