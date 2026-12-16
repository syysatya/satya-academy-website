// Pre-demo student details form (cloudflare/trials.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleTrials } = await import("../cloudflare/trials.ts");
const ADMIN = "a".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");
test("admin makes a new demo; the form link saves the details; a wrong key is refused", async () => {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day'));`);
  const env = { DB, TURNSTILE_SECRET: "s" }, H = { Cookie: `sa_session=${ADMIN}`, "Content-Type": "application/json" };
  const made = await (await handleTrials(new Request("https://x/api/admin/trials/new", { method: "POST", headers: H, body: "{}" }), env)).json();
  const u = new URL(made.formUrl), api = `https://x/api/demo-form/${u.searchParams.get("id")}/${u.searchParams.get("k")}`;
  assert.equal((await handleTrials(new Request(`https://x/api/demo-form/${made.id}/0000000000000000`), env)).status, 404);
  const g = await (await handleTrials(new Request(api), env)).json();
  assert.equal(g.answers.studentName, "");
  const r = await handleTrials(new Request(api, { method: "POST", headers: H, body: JSON.stringify({ studentName: "Riya", grade: "Grade 8", subject: "Algebra 1", difficulties: "word problems" }) }), env);
  assert.equal(r.status, 200);
  const list = await (await handleTrials(new Request("https://x/api/admin/trials", { headers: H }), env)).json();
  assert.equal(list.trials[0].studentName, "Riya"); assert.equal(list.trials[0].intake.difficulties, "word problems");
});
