import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
const sql = readFileSync(new URL("../cloudflare/migrations/0078_college_prices.sql", import.meta.url), "utf8");

test("college packages: two levels, right prices, safe to run twice", () => {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE packages (id INTEGER PRIMARY KEY, name TEXT, subject TEXT, classes INTEGER, price_inr REAL, price_usd REAL, validity_days INTEGER, active INTEGER, sort INTEGER)");
  db.exec(sql); db.exec(sql);
  const rows = db.prepare("SELECT * FROM packages ORDER BY sort").all();
  assert.equal(rows.length, 8);
  assert.deepEqual(rows.filter((r) => r.classes === 24).map((r) => [r.price_inr, r.price_usd]), [[48000, 528], [60000, 672]]);
  assert.deepEqual(rows.filter((r) => r.classes === 144).map((r) => r.price_inr), [259200, 324000]);
});
