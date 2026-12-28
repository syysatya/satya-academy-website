// Scripts and styles get a fingerprint in their address at deployment (scripts/version-files.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { versionFiles } from "../scripts/version-files.mjs";
const site = () => { const d = mkdtempSync(join(tmpdir(), "site-")); cpSync(new URL("../public/", import.meta.url).pathname, d, { recursive: true, filter: (f) => !/\.(png|jpe?g|webp|pdf|csv)$/.test(f) }); return d; };

test("every versioned address points to an exact copy, and a changed file gets a new address", () => {
  const d = site(); assert.ok(versionFiles(d).files > 20);
  const html = readFileSync(join(d, "teacher.html"), "utf8"), urls = [...html.matchAll(/"(\/v\/[0-9a-f]{12}\/([^"]+))"/g)];
  assert.ok(urls.length > 25); assert.doesNotMatch(html, /<script src="\/[\w.-]+\.js"/);
  for (const [, url, name] of urls) assert.deepEqual(readFileSync(join(d, url)), readFileSync(join(d, name)));
  assert.equal(html.split("data-repair").length, 2); assert.ok(html.indexOf("data-repair") < html.indexOf('"/v/') || html.indexOf("data-repair") < html.search(/(src|href)="\/v\//));
  assert.match(html, /https:\/\/cdn\.jsdelivr\.net/); // outside files untouched
  const d2 = site(); writeFileSync(join(d2, "app.js"), "// changed"); versionFiles(d2);
  const at = (x) => readFileSync(join(x, "teacher.html"), "utf8").match(/\/v\/\w+\/app\.js/)[0];
  assert.notEqual(at(d), at(d2)); assert.ok(existsSync(join(d2, at(d2))));
});
test("running it twice changes nothing more", () => {
  const d = site(); versionFiles(d); const a = readFileSync(join(d, "teacher.html"), "utf8"); versionFiles(d);
  assert.equal(readFileSync(join(d, "teacher.html"), "utf8"), a);
});
