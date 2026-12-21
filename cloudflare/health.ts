// System health for the admin: database size and rows, file storage, server speed, and (when connected)
// Cloudflare's own usage numbers for the last 7 days, compared with the free-plan daily limits.
//   GET /api/admin/health   (admin only; called from adminRoutes in platform.ts)
// Cloudflare usage needs two optional secrets: CF_ACCOUNT_ID and CF_API_TOKEN (a token with "Account Analytics: Read").
import type { Env } from "./worker";
import { json } from "./platform";

// Free-plan limits (Workers Free + D1 + R2 free tier).
export const LIMITS = { requestsPerDay: 100000, d1RowsReadPerDay: 5000000, d1RowsWrittenPerDay: 100000, d1StorageBytes: 5e9, r2StorageBytes: 10e9, cpuMsPerRequest: 10 };

type Row = Record<string, unknown>;

async function database(env: Env) {
  const t0 = Date.now();
  const ping = await env.DB.prepare("SELECT 1 AS ok").run();
  const pingMs = Date.now() - t0;
  const tables = (await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name").all<{ name: string }>()).results.map((r) => r.name);
  // D1 allows only a few terms per compound SELECT, so count 5 tables per query and send all queries in one batch.
  const q = (n: string) => `SELECT '${n.replace(/'/g, "''")}' AS name, COUNT(*) AS rows FROM "${n.replace(/"/g, '""')}"`;
  const stmts: D1PreparedStatement[] = [];
  for (let i = 0; i < tables.length; i += 5) stmts.push(env.DB.prepare(tables.slice(i, i + 5).map(q).join(" UNION ALL ")));
  const counts = (await env.DB.batch<{ name: string; rows: number }>(stmts)).flatMap((r) => r.results);
  counts.sort((a, b) => b.rows - a.rows);
  return { sizeBytes: Number((ping.meta as Row).size_after) || 0, pingMs, tables: counts, totalRows: counts.reduce((a, c) => a + c.rows, 0) };
}

async function files(env: Env) {
  let bytes = 0, count = 0, cursor: string | undefined, pages = 0, partial = false;
  do {
    const r = await env.FILES.list({ cursor, limit: 1000 });
    r.objects.forEach((o) => { bytes += o.size; count++; });
    cursor = r.truncated ? r.cursor : undefined;
    if (++pages >= 20 && cursor) { partial = true; break; }
  } while (cursor);
  return { bytes, count, partial };
}

const day = (d: Date) => d.toISOString().slice(0, 10);

async function cloudflare(env: Env, worker: string, dbId: string) {
  if (!env.CF_ACCOUNT_ID || !env.CF_API_TOKEN) return { connected: false };
  const now = new Date(), from = new Date(now.getTime() - 7 * 864e5);
  const query = `query($a: String!, $w: String!, $db: String!, $from: Time!, $to: Time!, $since: Time!, $d0: Date!, $d1: Date!) { viewer { accounts(filter: { accountTag: $a }) {
    workers: workersInvocationsAdaptive(limit: 10, filter: { scriptName: $w, datetime_geq: $from, datetime_leq: $to }, orderBy: [date_ASC]) {
      dimensions { date } sum { requests errors subrequests } quantiles { cpuTimeP50 cpuTimeP99 } }
    d1: d1AnalyticsAdaptiveGroups(limit: 10, filter: { databaseId: $db, date_geq: $d0, date_leq: $d1 }, orderBy: [date_ASC]) {
      dimensions { date } sum { readQueries writeQueries rowsRead rowsWritten } }
    heavy: d1QueriesAdaptiveGroups(limit: 10, filter: { databaseId: $db, datetime_geq: $since, datetime_leq: $to }, orderBy: [sum_rowsRead_DESC]) {
      count dimensions { query } sum { rowsRead queryDurationMs } }
  } } }`;
  try {
    const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST", headers: { Authorization: `Bearer ${env.CF_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { a: env.CF_ACCOUNT_ID, w: worker, db: dbId, from: from.toISOString(), to: now.toISOString(), since: new Date(now.getTime() - 864e5).toISOString(), d0: day(from), d1: day(now) } }),
    });
    const data = (await res.json()) as { data?: { viewer: { accounts: Row[] } }; errors?: { message: string }[] };
    if (data.errors?.length) return { connected: true, error: data.errors[0].message };
    const acc = data.data?.viewer.accounts[0] || {};
    // Workers rows are per date already (one group per date when only the date dimension is asked for).
    const workers = ((acc.workers as Row[]) || []).map((g: any) => ({ date: g.dimensions.date, requests: g.sum.requests, errors: g.sum.errors, subrequests: g.sum.subrequests, cpuP50: g.quantiles.cpuTimeP50 / 1000, cpuP99: g.quantiles.cpuTimeP99 / 1000 }));
    const d1 = ((acc.d1 as Row[]) || []).map((g: any) => ({ date: g.dimensions.date, ...g.sum }));
    // Heaviest queries in the last 24 hours: what to index or rewrite first.
    const heavy = ((acc.heavy as Row[]) || []).map((g: any) => ({ query: String(g.dimensions.query).replace(/\s+/g, " ").slice(0, 160), runs: g.count, rowsRead: g.sum.rowsRead,
      perRun: g.count ? Math.round(g.sum.rowsRead / g.count) : 0, ms: Math.round(g.sum.queryDurationMs) }));
    return { connected: true, workers, d1, heavy };
  } catch (e) {
    return { connected: true, error: String(e) };
  }
}

// "Tidy database": refreshes the database's own statistics so it picks the fastest way to run each query. Safe to run any time.
export async function tidyDatabase(env: Env): Promise<Response> {
  const t0 = Date.now();
  await env.DB.prepare("PRAGMA optimize").run();
  return json({ ok: true, ms: Date.now() - t0 });
}

export async function healthReport(env: Env, request: Request): Promise<Response> {
  const t0 = Date.now();
  const staging = new URL(request.url).hostname.includes("staging");
  const worker = staging ? "satya-academy-staging" : "satya-academy-website";
  const dbId = staging ? "9abe698f-b1f6-4221-90f3-818acd64cca1" : "45eb5d8d-2087-4c3b-8a8e-9375b36231e9";
  const [db, r2, cf] = await Promise.all([
    database(env).catch((e) => ({ error: String(e) })),
    files(env).catch((e) => ({ error: String(e) })),
    cloudflare(env, worker, dbId),
  ]);
  return json({ site: staging ? "Test site" : "Live site", worker, checkedAt: new Date().toISOString(), serverMs: Date.now() - t0, limits: LIMITS, db, files: r2, cloudflare: cf });
}
