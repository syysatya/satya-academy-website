import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(new URL("../public/data/subjects.json", import.meta.url)));
const home = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");

test("every subject lists courses for every level and country", () => {
  for (const s of d.subjects) for (const l of d.levels) {
    const c = s.courses[l.id];
    const lists = Array.isArray(c) ? [c] : d.countries.map((x) => c[x.id]);
    for (const list of lists) { assert.ok(list?.length, `${s.id} ${l.id}`); assert.equal(new Set(list).size, list.length); }
  }
});
test("the trial form accepts what the subjects page sends", () => {
  for (const s of d.subjects) { assert.ok(home.includes(`<option>${s.name}</option>`), s.name); assert.ok(home.includes(`/subjects#${s.id}"`)); }
  for (const c of d.countries) { assert.ok(c.curriculum.length <= 80); for (const g of Object.values(c.grades)) assert.ok(g.length <= 80); }
});
