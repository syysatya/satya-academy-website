// A small stand-in for Cloudflare D1 on Node's built-in SQLite, for tests only.
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

class Statement {
  constructor(db, sql) { this.db = db; this.sql = sql; this.args = []; }
  bind(...args) { const s = new Statement(this.db, this.sql); s.args = args.map((a) => (a === undefined ? null : typeof a === "boolean" ? Number(a) : a)); return s; }
  async first(col) { const row = this.db.prepare(this.sql).get(...this.args) ?? null; return row && col ? row[col] : row ? { ...row } : null; }
  async all() { return { results: this.db.prepare(this.sql).all(...this.args).map((r) => ({ ...r })), success: true }; }
  async run() { const r = this.db.prepare(this.sql).run(...this.args); return { success: true, meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; }
  runSync() { if (/^\s*(SELECT|WITH)\b/i.test(this.sql)) return { success: true, results: this.db.prepare(this.sql).all(...this.args).map((r) => ({ ...r })), meta: { changes: 0 } }; // as in D1: reads in a batch return their rows
    const r = this.db.prepare(this.sql).run(...this.args); return { success: true, meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; }
}
export function makeD1() {
  const db = new DatabaseSync(":memory:");
  const root = new URL("../..", import.meta.url).pathname;
  db.exec(readFileSync(join(root, "cloudflare/schema.sql"), "utf8"));
  const mig = join(root, "cloudflare/migrations");
  for (const f of readdirSync(mig).filter((f) => f.endsWith(".sql")).sort()) db.exec(readFileSync(join(mig, f), "utf8"));
  return {
    raw: db,
    prepare: (sql) => new Statement(db, sql),
    async batch(stmts) {
      db.exec("BEGIN");
      try { const out = stmts.map((s) => s.runSync()); db.exec("COMMIT"); return out; } catch (e) { db.exec("ROLLBACK"); throw e; }
    },
  };
}
