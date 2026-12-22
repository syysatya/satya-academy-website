// Saved sheets filed by subject, unit and lesson (cloudflare/library.ts, sheet-folders.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleLibrary } = await import("../cloudflare/library.ts");
const { sheetPlace } = await import("../cloudflare/sheet-folders.ts");

const ADMIN = "a".repeat(64), TEA = "b".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");
function setup() {
  const DB = makeD1(), files = new Map();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'priya', 'Priya', 'admin', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day')), ('${sha(TEA)}', 2, datetime('now', '+1 day'));
    INSERT INTO teachers (display_name, user_id, must_change_password) SELECT display_name, id, 0 FROM users WHERE id NOT IN (SELECT user_id FROM teachers WHERE user_id IS NOT NULL);`);
  const dec = new TextDecoder();
  const FILES = { put: async (k, v) => files.set(k, new Uint8Array(v)), delete: async (k) => files.delete(k),
    get: async (k, o) => { const v = files.get(k); if (!v) return null; const b = o?.range ? v.slice(o.range.offset, o.range.offset + o.range.length) : v; return { body: b, text: async () => dec.decode(b), httpMetadata: {} }; } };
  const call = async (method, path, body, who = ADMIN) => {
    const init = { method, headers: { Cookie: `sa_session=${who}` } };
    if (body instanceof FormData) init.body = body; else if (body) { init.body = JSON.stringify(body); init.headers["Content-Type"] = "application/json"; }
    const r = await handleLibrary(new Request("https://satyaacademy.org/api/teach/library" + path, init), { DB, FILES }); return { status: r.status, body: await r.json() };
  };
  const up = (name, text, extra = { sort: "1" }, who) => { const fd = new FormData(); fd.append("file", new File([text], name)); for (const k in extra) fd.append(k, extra[k]); return call("POST", "/upload", fd, who); };
  return { DB, files, call, up };
}
const sheet = (title, unit = "Unit 2 · Derivatives", course = "AP Calculus AB") => `title: ${title}\ncourse: ${course}\nunit: ${unit}\n\n:::yourturn 1\nx\n:::\n`;

test("sheetPlace reads the first lines, with sensible names when they are missing", () => {
  assert.deepEqual(sheetPlace(sheet("2.1 Rates · Homework 2"), "a.md"), { subject: "AP Calculus AB", unit: "Unit 2 · Derivatives", lesson: "2.1 Rates" });
  assert.deepEqual(sheetPlace("title: 2.1 Rates course: AP Stats unit: <unit>\n", "a.md"), { subject: "AP Stats", unit: "Unit 2", lesson: "2.1 Rates" });
  assert.deepEqual(sheetPlace("just text", "calc_2.1_ca1 Homework.md"), { subject: "Other subjects", unit: "Unit 2", lesson: "calc_2.1_ca1" });
});

test("class sheet and homework of one lesson share a folder, even when worded differently", async () => {
  const { call, up } = setup();
  assert.equal((await up("2.1 Rates.md", sheet("2.1 Rates"))).status, 201);
  assert.equal((await up("calc_2.1 Homework.md", sheet("calc_2.1_ca1 · Homework", "Unit 2"))).status, 201);
  assert.equal((await up("2.10 Quotient.md", sheet("2.10 Quotient"))).status, 201);
  const { sheets } = (await call("GET", "/sheets")).body;
  assert.deepEqual(sheets.map((s) => [s.subject, s.unit, s.lesson, s.name]), [
    ["AP Calculus AB", "Unit 2 · Derivatives", "2.1 Rates", "2.1 Rates.md"], ["AP Calculus AB", "Unit 2 · Derivatives", "2.10 Quotient", "2.10 Quotient.md"],
    ["AP Calculus AB", "Unit 2 · Derivatives", "2.1 Rates", "calc_2.1 Homework.md"]]);
  assert.equal((await call("GET", "/sheets", undefined, TEA)).body.sheets.length, 0, "another teacher sees none of them");
});

test("the same name asks first, then replaces", async () => {
  const { call, up, files } = setup();
  await up("2.1 Rates.md", sheet("2.1 Rates"));
  const again = await up("2.1 Rates.md", sheet("2.1 Rates") + "new");
  assert.equal(again.status, 409); assert.equal(again.body.code, "exists"); assert.equal(files.size, 1);
  assert.equal((await up("2.1 Rates.md", sheet("2.1 Rates") + "new", { sort: "1", replace: "1" })).status, 200);
  assert.equal(files.size, 1); assert.match(new TextDecoder().decode([...files.values()][0]), /new$/);
  assert.equal((await call("GET", "/sheets")).body.sheets.length, 1);
});

test("older top-level sheets are sorted; other files and folders stay", async () => {
  const { call, up } = setup();
  await up("old.md", sheet("2.2 Limits"), { parent: "0" }); await up("notes.pdf", "%PDF", { parent: "0" }); await up("theirs.md", sheet("2.2 Limits"), { parent: "0" }, TEA);
  assert.equal((await call("GET", "/sheets")).body.unsorted, 1);
  assert.equal((await call("POST", "/sort-sheets", {})).body.moved, 1);
  const d = (await call("GET", "/sheets")).body; assert.equal(d.unsorted, 0); assert.equal(d.sheets[0].lesson, "2.2 Limits");
  assert.deepEqual((await call("GET", "")).body.items.map((x) => x.name), ["Saved sheets", "notes.pdf"]);
  assert.equal((await call("GET", "/sheets", undefined, TEA)).body.unsorted, 1);
});

test("saved sheets hold answers, so their folders cannot be shared; other folders can", async () => {
  const { DB, call, up } = setup(); await up("2.1 Rates.md", sheet("2.1 Rates"));
  for (const f of DB.raw.prepare("SELECT id FROM library_items WHERE kind = 'folder'").all()) assert.equal((await call("POST", `/${f.id}/share`, { shared: true })).status, 400);
  const f = await call("POST", "/folder", { name: "Notes" }); assert.equal((await call("POST", `/${f.body.id}/share`, { shared: true })).status, 200);
});
