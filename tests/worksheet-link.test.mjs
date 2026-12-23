// Lesson text can show the site's own interactive worksheets inside the lesson, and link to nothing else local.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";
const ctx = { document: { addEventListener() {} }, addEventListener() {}, esc: (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;") };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(readFileSync("public/markdown.js", "utf8"), ctx);
const src = readFileSync("content/high-school-geometry/1-points-lines-planes.md", "utf8"), html = ctx.lessonHtml(src);
test("a worksheet alone on its line is shown inside the lesson, and its page exists", () => {
  const m = html.match(/<iframe class="sheetframe" src="(\/worksheets\/[^"?]+)\?embed=1"/);
  assert.ok(m); assert.ok(existsSync(`public${m[1]}.html`));
});
test("a worksheet inside a sentence stays a button link", () => assert.match(ctx.lessonHtml("Try [this](/worksheets/geometry/points-lines-planes) now"), /<a href="\/worksheets\/[^"]+" class="btn"/));
test("every picture in the notes exists", () => {
  const pics = [...html.matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(pics.length, 5); pics.forEach((p) => assert.ok(existsSync("public" + p), p));
});
test("other local links stay plain text", () => {
  for (const u of ["/api/logout", "/worksheets/../portal", "javascript:alert(1)"]) { const h = ctx.lessonHtml(`[x](${u})`); assert.ok(!h.includes("<a ") && !h.includes("<iframe")); }
});
