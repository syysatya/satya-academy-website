// Files such as homework PDFs open in a new tab at /api/... With a custom 404 page, Cloudflare answers those page visits itself
// unless /api/* is told to run the Worker first. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("links under /api/ opened in a new tab reach the Worker, not the 404 page", () => {
  const line = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8").split("\n").find((l) => l.trim().startsWith('"assets"'));
  const assets = JSON.parse(`{${line.trim().replace(/,$/, "")}}`).assets;
  assert.ok(assets.run_worker_first === true || assets.run_worker_first.includes("/api/*"));
});
