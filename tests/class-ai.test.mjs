// Class recording -> transcription -> AI analysis queue (cloudflare/class-ai.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { makeD1 } = await import("./helpers/d1.mjs");
const { classAiQueue } = await import("../cloudflare/class-ai.ts");

function setup(ai) {
  const DB = makeD1(), files = new Map();
  const FILES = { get: async (k) => (files.has(k) ? { arrayBuffer: async () => files.get(k) } : null) };
  const add = async (speaker, name, at, text) => { const key = `recordings/5/${speaker}/${at}.webm`; files.set(key, new TextEncoder().encode(text).buffer);
    await DB.prepare(`INSERT INTO class_audio (session_id, user_id, speaker, speaker_name, r2_key, mime, started_at, duration_ms, bytes, created_at)
      VALUES (5, ?, ?, ?, ?, 'audio/webm', ?, 4000, 900, datetime('now', '-1 hour'))`).bind(speaker === "teacher" ? -1 : 9, speaker, name, key, new Date(at).toISOString()).run(); };
  return { env: { DB, FILES, AI: { run: ai } }, add };
}
const fakeAi = (calls) => async (model, input) => { calls.push(model);
  if (model.includes("whisper")) return { text: atob(input.audio) };
  return { response: '{"summary":"Asha learned limits.","strengths":["algebra"],"possibleViolations":[]}' }; };

test("pieces are transcribed, then one analysis is made in speaking order with talk time", async () => {
  const calls = [], { env, add } = setup(fakeAi(calls)), t = Date.parse("2026-12-15T10:00:00Z");
  await add("student", "Asha", t + 8000, "I think it is two");
  await add("teacher", "Satya", t, "What is the limit");
  await classAiQueue(env);
  assert.equal(calls.filter((m) => m.includes("whisper")).length, 2);
  const a = await env.DB.prepare("SELECT * FROM class_analysis WHERE session_id = 5").first();
  assert.match(a.transcript, /^\[00:00\] Teacher \(Satya\): What is the limit\n\[00:08\] Student \(Asha\): I think it is two$/);
  assert.equal(JSON.parse(a.analysis).summary, "Asha learned limits.");
  assert.equal(JSON.parse(a.stats).talkMs["Teacher (Satya)"], 4000);
  assert.equal(a.status, "pending");
  await classAiQueue(env); // nothing more to do
  assert.equal(calls.length, 3);
});

test("when the free allowance runs out, pieces wait for a later run", async () => {
  const { env, add } = setup(async () => { throw new Error("4006: you have used up your daily free allocation"); });
  await add("teacher", "Satya", Date.now() - 3600000, "hello");
  await classAiQueue(env);
  const p = await env.DB.prepare("SELECT status, tries FROM class_audio").first();
  assert.deepEqual({ ...p }, { status: "new", tries: 0 });
  assert.equal(await env.DB.prepare("SELECT COUNT(*) AS n FROM class_analysis").first("n"), 0);
});

test("a piece that keeps failing is marked as an error after 3 tries", async () => {
  const { env, add } = setup(async () => { throw new Error("bad audio"); });
  await add("teacher", "Satya", Date.now() - 3600000, "hello");
  for (let i = 0; i < 3; i++) await classAiQueue(env);
  assert.equal(await env.DB.prepare("SELECT status FROM class_audio").first("status"), "error");
});

test("the teacher's view leaves out possible violations", async () => {
  const { teacherAnalysis } = await import("../cloudflare/class-ai.ts");
  const { env } = setup(async () => ({}));
  await env.DB.prepare("INSERT INTO class_analysis (session_id, transcript, analysis) VALUES (7, 'x', ?)")
    .bind(JSON.stringify({ summary: "ok", possibleViolations: [{ rule: "rude words" }] })).run();
  const a = await teacherAnalysis(env, 7);
  assert.equal(a.analysis.summary, "ok");
  assert.equal(a.analysis.possibleViolations, undefined);
  assert.equal(await teacherAnalysis(env, 8), null);
});

// The AI summary right after class (finishClass) and transcription during class (transcribePiece).
const { finishClass, transcribePiece } = await import("../cloudflare/class-ai.ts");
const PAST = new Date(Date.now() - 60000).toISOString(), SOON = new Date(Date.now() + 1800000).toISOString();

test("finishClass makes the analysis at once, only one time", async () => {
  const calls = [], { env, add } = setup(fakeAi(calls));
  assert.equal(await finishClass(env, 5, PAST), "none", "nothing recorded");
  await add("teacher", "Satya", Date.now() - 90000, "hello");
  await add("student", "Asha", Date.now() - 80000, "two");
  assert.equal(await finishClass(env, 5, PAST), "ready");
  assert.equal(await finishClass(env, 5, PAST), "ready");
  assert.equal(calls.length, 3, "two pieces and one analysis");
  assert.equal(JSON.parse(await env.DB.prepare("SELECT stats FROM class_analysis").first("stats")).busy, undefined);
});

test("two requests at the same time ask the AI once", async () => {
  const calls = [], { env, add } = setup(fakeAi(calls));
  await add("teacher", "Satya", Date.now() - 90000, "hello");
  await transcribePiece(env, await env.DB.prepare("SELECT r2_key FROM class_audio").first("r2_key"));
  const r = await Promise.all([finishClass(env, 5, PAST), finishClass(env, 5, PAST)]);
  assert.ok(r.includes("ready"));
  assert.equal(calls.filter((m) => m.includes("llama")).length, 1);
});

test("a class still going on is left alone; one that finished early is not", async () => {
  const { env, add } = setup(fakeAi([]));
  await add("teacher", "Satya", Date.now() - 20000, "hello");
  assert.equal(await finishClass(env, 5, SOON), "live");
  await env.DB.prepare("UPDATE class_audio SET started_at = ?").bind(new Date(Date.now() - 300000).toISOString()).run();
  assert.equal(await finishClass(env, 5, SOON), "ready");
});

test("speech after a pending analysis makes it again; an approved one is never changed", async () => {
  const calls = [], { env, add } = setup(fakeAi(calls)), llm = () => calls.filter((m) => m.includes("llama")).length;
  await add("teacher", "Satya", Date.now() - 90000, "hello"); await finishClass(env, 5, PAST);
  await add("teacher", "Satya", Date.now() - 30000, "more"); assert.equal(await finishClass(env, 5, PAST), "ready");
  assert.equal(llm(), 2);
  assert.match(await env.DB.prepare("SELECT transcript FROM class_analysis").first("transcript"), /more/);
  await env.DB.prepare("UPDATE class_analysis SET status = 'approved'").run();
  await add("teacher", "Satya", Date.now() - 20000, "again"); assert.equal(await finishClass(env, 5, PAST), "ready");
  assert.equal(llm(), 2);
});

test("if the AI fails nothing is left behind, and a claim that was cut off is taken over", async () => {
  let bad = true; const ok = fakeAi([]), { env, add } = setup(async (m, i) => { if (bad && m.includes("llama")) throw new Error("busy"); return ok(m, i); });
  await add("teacher", "Satya", Date.now() - 90000, "hello");
  assert.equal(await finishClass(env, 5, PAST), "later");
  assert.equal(await env.DB.prepare("SELECT COUNT(*) AS n FROM class_analysis").first("n"), 0);
  bad = false;
  const claim = (t) => env.DB.prepare("INSERT OR REPLACE INTO class_analysis (session_id, transcript, stats) VALUES (5, '', ?)").bind(JSON.stringify({ busy: t })).run();
  await claim(Date.now()); assert.equal(await finishClass(env, 5, PAST), "working");
  await claim(Date.now() - 200000); await classAiQueue(env);
  assert.equal(JSON.parse(await env.DB.prepare("SELECT analysis FROM class_analysis").first("analysis")).summary, "Asha learned limits.");
});
