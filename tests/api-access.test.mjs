// Safety net: every /api/ route must refuse a visitor who is not logged in, except the routes that are public on purpose.
// It finds the routes by reading the worker's source, calls each one with no login (GET and POST), and fails on any 2xx
// answer that is not on the PUBLIC list below. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
register("./helpers/cf-stub.mjs", import.meta.url);
const worker = (await import("../cloudflare/worker.ts")).default;

const root = new URL("../cloudflare/", import.meta.url);
const routes = new Set();
for (const f of readdirSync(root).filter((f) => f.endsWith(".ts"))) {
  const src = readFileSync(new URL(f, root), "utf8");
  for (const m of src.matchAll(/["'`](\/api\/[A-Za-z0-9_\-/]+)["'`]/g)) routes.add(m[1]);
  for (const m of src.matchAll(/\/\^(\\\/api\\\/[^/]*?)\$\//g)) routes.add(m[1].replace(/\\\//g, "/").replace(/\(\\d\+\)/g, "1").replace(/\([^)]*\)/g, "x").replace(/[\\^$?*+]/g, ""));
}
// Public on purpose: visitors use these without logging in.
// Also public on purpose: logging out, public course pages, the push-notification public key, published teacher profiles.
const PUBLIC = [/\/logout$/, /^\/api\/learn\/public\b/, /^\/api\/push\/key$/, /^\/api\/signup\/config$/, /^\/api\/home$/, /^\/api\/teachers$/, /^\/api\/visit$/, /^\/api\/(health|features)$/, /^\/api\/(login|logout|parent\/login)$/, /^\/api\/practice\b/, /^\/api\/(trial|trials|contact|demo-form|enroll|reviews|packages|testimonials|feedback)\b/, /^\/api\/rooms?\b/, /^\/api\/payments\/(webhook|razorpay)/];
const env = { DB: makeD1(), ASSETS: { fetch: async () => new Response("not found", { status: 404 }) }, FILES: { get: async () => null, put: async () => null, delete: async () => null, list: async () => ({ objects: [] }) }, ALLOWED_ORIGIN: "https://satyaacademy.org" };
const ctx = { waitUntil() {}, passThroughOnException() {} };

test("API routes refuse visitors who are not logged in", async () => {
  assert.ok(routes.size > 50, "found " + routes.size + " routes");
  const leaks = [];
  for (const path of routes) {
    if (PUBLIC.some((r) => r.test(path))) continue;
    for (const method of ["GET", "POST"]) {
      const req = new Request("https://satyaacademy.org" + path, { method, headers: { Origin: "https://satyaacademy.org", "Content-Type": "application/json" }, body: method === "POST" ? "{}" : undefined });
      let res; try { res = await worker.fetch(req, env, ctx); } catch (e) { continue; } // a crash is not a leak (other tests cover it)
      if (res && res.status >= 200 && res.status < 300) leaks.push(method + " " + path + " → " + res.status);
    }
  }
  assert.deepEqual(leaks, [], "These answered a visitor with no login:\n" + leaks.join("\n"));
});

test("a logged-in student cannot use admin or teacher routes", async () => {
  const TOKEN = "c".repeat(64), sha = createHash("sha256").update(TOKEN).digest("hex");
  env.DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (2, 'asha', 'Asha', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha}', 2, datetime('now', '+1 day'));`);
  const leaks = [];
  for (const path of routes) {
    if (!/^\/api\/(admin|teach|teacher)\//.test(path)) continue;
    for (const method of ["GET", "POST"]) {
      const req = new Request("https://satyaacademy.org" + path, { method, headers: { Origin: "https://satyaacademy.org", Cookie: "sa_session=" + TOKEN, "Content-Type": "application/json" }, body: method === "POST" ? "{}" : undefined });
      let res; try { res = await worker.fetch(req, env, ctx); } catch (e) { continue; }
      if (res && res.status >= 200 && res.status < 300 && !/\/logout$/.test(path)) leaks.push(method + " " + path + " → " + res.status);
    }
  }
  assert.deepEqual(leaks, [], "A student reached these:\n" + leaks.join("\n"));
});

test("automatic error reports keep one open report per message", async () => {
  const post = () => worker.fetch(new Request("https://satyaacademy.org/api/bugs", { method: "POST", headers: { Origin: "https://satyaacademy.org", Cookie: "sa_session=" + "c".repeat(64), "Content-Type": "application/json" },
    body: JSON.stringify({ auto: true, title: "Auto: x is undefined", details: "stack", page: "/portal" }) }), env, ctx);
  assert.equal((await post()).status, 200); assert.equal((await post()).status, 200);
  const n = env.DB.raw.prepare("SELECT COUNT(*) AS n FROM bug_reports WHERE title = 'Auto: x is undefined'").get().n;
  assert.equal(n, 1);
});
