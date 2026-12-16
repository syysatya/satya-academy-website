// Test site only: Google Calendar syncs classes into the LIVE database, so every 5 minutes the test site copies the
// classes that changed there (class_sessions, and any new calendar) into its own database. It only reads the live
// database (binding LIVE_DB, set only in the "staging" env of wrangler.jsonc); the live site has no LIVE_DB and skips this.
import type { Env } from "./worker";

type Row = Record<string, unknown>;
export async function classMirror(env: Env): Promise<number> {
  const live = (env as Env & { LIVE_DB?: D1Database }).LIVE_DB, db = env.DB;
  if (!live) return 0;
  await db.prepare("CREATE TABLE IF NOT EXISTS mirror_state (k TEXT PRIMARY KEY, v TEXT NOT NULL)").run();
  const since = (await db.prepare("SELECT v FROM mirror_state WHERE k = 'class_sessions'").first<{ v: string }>())?.v || "2026-12-13 00:00:00";
  const rows = (await live.prepare("SELECT * FROM class_sessions WHERE updated_at > ? ORDER BY updated_at LIMIT 400").bind(since).all<Row>()).results;
  if (!rows.length) return 0;
  // Calendars these classes belong to, if the test site does not have them yet.
  const cals = [...new Set(rows.map((r) => String(r.calendar_id)))];
  const have = new Set((await db.prepare(`SELECT calendar_id AS c FROM calendar_sources WHERE calendar_id IN (${cals.map(() => "?").join(",")})`).bind(...cals).all<{ c: string }>()).results.map((r) => r.c));
  const missing = cals.filter((c) => !have.has(c)), stmts: D1PreparedStatement[] = [];
  if (missing.length) for (const c of (await live.prepare(`SELECT * FROM calendar_sources WHERE calendar_id IN (${missing.map(() => "?").join(",")})`).bind(...missing).all<Row>()).results) {
    const k = Object.keys(c);
    stmts.push(db.prepare(`INSERT OR IGNORE INTO calendar_sources (${k.join(",")}) VALUES (${k.map(() => "?").join(",")})`).bind(...k.map((x) => c[x] as never)));
  }
  for (const r of rows) {
    const k = Object.keys(r);
    stmts.push(db.prepare(`INSERT INTO class_sessions (${k.join(",")}) VALUES (${k.map(() => "?").join(",")})
      ON CONFLICT (id) DO UPDATE SET ${k.filter((x) => x !== "id").map((x) => `${x} = excluded.${x}`).join(", ")}`).bind(...k.map((x) => r[x] as never)));
  }
  stmts.push(db.prepare("INSERT INTO mirror_state (k, v) VALUES ('class_sessions', ?1) ON CONFLICT (k) DO UPDATE SET v = ?1").bind(String(rows[rows.length - 1].updated_at)));
  await db.batch(stmts);
  return rows.length;
}
