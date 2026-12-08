// Tests for the Math Tools study room rules. Run with:  node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { newCode, normalizeCode, CODE_ALPHABET, roomMessage, afterLeave, joinRefusal, peopleList, nextCheck, canLead, LIMITS, ROOM_TOOLS } from "../cloudflare/room-logic.ts";

const host = { id: 1, name: "Satya", role: "admin" };
const ravi = { id: 7, name: "Ravi", role: "student" };
const anu = { id: 9, name: "Anu", role: "student" };
const T0 = Date.parse("2026-12-08T12:00:00Z");
const room = (over = {}) => ({ code: "K7M2QX", hostId: 1, hostName: "Satya", toolPath: "/tools/functions/graphing-calculator", toolName: "Graphing Calculator",
  expiresAt: T0 + 3 * 3600000, controllerId: 1, state: null, v: 0, ...over });
const msg = (o) => JSON.stringify(o);

test("room codes are 6 characters with no look-alike letters", () => {
  const random = (n) => crypto.getRandomValues(new Uint8Array(n));
  for (let i = 0; i < 500; i++) {
    const c = newCode(random);
    assert.equal(c.length, 6);
    for (const ch of c) assert.ok(CODE_ALPHABET.includes(ch), ch);
    assert.equal(normalizeCode(c), c);
  }
  assert.ok(!/[IL O01]/.test(CODE_ALPHABET));
});

test("typed codes are tidied up, bad ones refused", () => {
  assert.equal(normalizeCode("k7m 2qx"), "K7M2QX");
  assert.equal(normalizeCode(" K7M-2QX "), "K7M2QX");
  assert.equal(normalizeCode("K7M2Q"), null);
  assert.equal(normalizeCode("K7M2QXX"), null);
  assert.equal(normalizeCode("K7M2Q0"), null);   // 0 is never used
  assert.equal(normalizeCode("../../x"), null);
  assert.equal(normalizeCode(42), null);
});

test("only the person in control changes everyone's screen", () => {
  const meta = room();
  const ok = roomMessage(meta, host, msg({ t: "state", state: { expressions: ["y=x"] } }), [host, ravi]);
  assert.equal(ok.meta.v, 1);
  assert.deepEqual(ok.out, [{ to: "others", msg: { t: "state", state: { expressions: ["y=x"] }, v: 1, by: 1 } }]);
  assert.equal(ok.save, "soon");
  const no = roomMessage(meta, ravi, msg({ t: "state", state: { expressions: ["y=2"] } }), [host, ravi]);
  assert.equal(no.meta.v, 0);
  assert.equal(no.out[0].to, "me");
  const fin = roomMessage(meta, host, msg({ t: "state", state: { a: 1 }, final: true }), [host]);
  assert.equal(fin.save, "now");
});

test("host passes control to a student who is present, and takes it back", () => {
  const given = roomMessage(room(), host, msg({ t: "control", to: 7 }), [host, ravi]);
  assert.equal(given.meta.controllerId, 7);
  assert.deepEqual(given.out, [{ to: "all", msg: { t: "control", controller: 7 } }]);
  const studentState = roomMessage(given.meta, ravi, msg({ t: "state", state: { a: 2 } }), [host, ravi]);
  assert.equal(studentState.meta.v, 1);
  const back = roomMessage(given.meta, host, msg({ t: "take" }), [host, ravi]);
  assert.equal(back.meta.controllerId, 1);
  const absent = roomMessage(room(), host, msg({ t: "control", to: 9 }), [host, ravi]);
  assert.equal(absent.meta.controllerId, 1);
});

test("students cannot pass control, take control or end the room", () => {
  const meta = room();
  assert.equal(roomMessage(meta, ravi, msg({ t: "control", to: 7 }), [host, ravi]).meta.controllerId, 1);
  assert.equal(roomMessage(meta, ravi, msg({ t: "take" }), [host, ravi]).meta.controllerId, 1);
  assert.equal(roomMessage(meta, ravi, msg({ t: "end" }), [host, ravi]).end, undefined);
  assert.equal(roomMessage(meta, host, msg({ t: "end" }), [host, ravi]).end, true);
});

test("a student host leads their own room; the teacher can always step in", () => {
  const studentRoom = room({ hostId: 7, hostName: "Ravi", controllerId: 7 });
  assert.ok(canLead(studentRoom, ravi));
  assert.ok(canLead(studentRoom, host));       // teacher (admin)
  assert.ok(!canLead(studentRoom, anu));
  assert.equal(roomMessage(studentRoom, host, msg({ t: "take" }), [host, ravi]).meta.controllerId, 1);
});

test("reactions: only the four buttons", () => {
  const r = roomMessage(room(), ravi, msg({ t: "react", r: "q" }), [host, ravi]);
  assert.deepEqual(r.out, [{ to: "all", msg: { t: "react", from: { id: 7, name: "Ravi" }, r: "q" } }]);
  assert.ok(r.react);
  assert.deepEqual(roomMessage(room(), ravi, msg({ t: "react", r: "<b>hi</b>" }), [host, ravi]).out, []);
});

test("junk, oversized and unknown messages do nothing", () => {
  for (const raw of ["", "not json", "null", "[]", msg({ t: "hack" }), "x".repeat(LIMITS.messageChars + 1)]) {
    const r = roomMessage(room(), host, raw, [host]);
    assert.deepEqual(r.out, []);
    assert.equal(r.meta.v, 0);
  }
  const big = roomMessage(room(), host, msg({ t: "state", state: { s: "x".repeat(LIMITS.stateChars) } }), [host]);
  assert.equal(big.meta.v, 0);
  assert.equal(big.out[0].to, "me");
});

test("when the student in control leaves, control goes back to the host", () => {
  const meta = room({ controllerId: 7 });
  const r = afterLeave(meta, [host, anu]);
  assert.equal(r.meta.controllerId, 1);
  assert.equal(r.out[0].msg.controller, 1);
  assert.deepEqual(afterLeave(room(), [ravi]).out, []);   // host stepping out keeps control (they may refresh)
});

test("rooms hold 30 people; someone already inside can open another tab", () => {
  const crowd = Array.from({ length: 30 }, (_, i) => ({ id: 100 + i, name: "S" + i, role: "student" }));
  assert.equal(joinRefusal(room(), ravi, crowd, T0), "full");
  assert.equal(joinRefusal(room(), crowd[3], crowd, T0), null);
  assert.equal(joinRefusal(room(), ravi, [host], T0 + 4 * 3600000), "ended");
  assert.equal(joinRefusal(null, ravi, [], T0), "missing");
});

test("people list: one entry per person, host first", () => {
  const list = peopleList(room(), [ravi, host, ravi, anu]);
  assert.deepEqual(list.map((p) => p.name), ["Satya", "Anu", "Ravi"]);
  assert.ok(list[0].host && list[0].teacher);
});

test("an empty room closes 15 minutes after the last person leaves", () => {
  assert.equal(nextCheck(room(), 2, T0), room().expiresAt);
  assert.equal(nextCheck(room(), 0, T0), T0 + 15 * 60000);
  assert.equal(nextCheck(room({ expiresAt: T0 + 60000 }), 0, T0), T0 + 60000);
});

test("only listed tools have rooms", () => {
  assert.ok(ROOM_TOOLS["/tools/functions/graphing-calculator"]);
  assert.ok(ROOM_TOOLS["/tools/differential-equations/slope-fields"]);
  assert.equal(ROOM_TOOLS["/tools/geometry/conic-sections"], undefined);
});
