// Admin System health (cloudflare/health.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { makeD1 } = await import("./helpers/d1.mjs");
const { healthReport } = await import("../cloudflare/health.ts");
const LIVE = "45eb5d8d-2087-4c3b-8a8e-9375b36231e9", TEST = "9abe698f-b1f6-4221-90f3-818acd64cca1";

test("storage and account totals come from Cloudflare's numbers, without listing files", async () => {
  let lists = 0; const real = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ data: { viewer: { accounts: [{ workers: [], d1: [], heavy: [],
    monthWorkers: [{ sum: { requests: 100, cpuTimeUs: 5000 } }], monthD1: [{ sum: { rowsRead: 30, rowsWritten: 4 } }],
    todayD1: [{ dimensions: { databaseId: TEST }, sum: { rowsRead: 3, rowsWritten: 1 } }, { dimensions: { databaseId: LIVE }, sum: { rowsRead: 5, rowsWritten: 2 } }],
    storage: [{ dimensions: { bucketName: "satya-academy-staging-files" }, max: { objectCount: 1, payloadSize: 1 } }, { dimensions: { bucketName: "satya-academy-files" }, max: { objectCount: 16060, payloadSize: 1016581504 } }] }] } } });
  try {
    const env = { DB: makeD1(), CF_ACCOUNT_ID: "a", CF_API_TOKEN: "t", FILES: { list: async () => { lists++; return { objects: [{ size: 7 }], truncated: false }; } } };
    const d = await (await healthReport(env, new Request("https://satyaacademy.org/api/admin/health"))).json();
    assert.deepEqual(d.files, { bytes: 1016581504, count: 16060, partial: false });
    assert.deepEqual(d.cloudflare.account, { requests: 100, cpuMs: 5, rowsRead: 30, rowsWritten: 4, today: { live: { rowsRead: 5, rowsWritten: 2 }, test: { rowsRead: 3, rowsWritten: 1 } } });
    assert.equal(lists, 0);
    const off = await (await healthReport({ ...env, CF_API_TOKEN: "" }, new Request("https://satyaacademy.org/api/admin/health"))).json();
    assert.deepEqual([off.files.count, off.files.bytes, lists], [1, 7, 1]); // not connected: counted the slow way
  } finally { globalThis.fetch = real; }
});
