// Lesson text can link to the site's own interactive worksheets (shown as a button) and nothing else local.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";
const ctx = { document: { addEventListener() {} }, addEventListener() {}, esc: (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;") };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(readFileSync("public/markdown.js", "utf8"), ctx);
test("worksheet link becomes a button and its page exists", () => {
  const src = readFileSync("content/high-school-geometry/1-points-lines-planes.md", "utf8");
  const m = ctx.lessonHtml(src).match(/<a href="(\/worksheets\/[^"]+)" class="btn"/);
  assert.ok(m); assert.ok(existsSync(`public${m[1]}.html`));
});
test("other local links stay plain text", () => {
  for (const u of ["/api/logout", "/worksheets/../portal", "javascript:alert(1)"]) assert.ok(!ctx.lessonHtml(`[x](${u})`).includes("<a "));
  assert.ok(!ctx.lessonHtml("[x](https://example.com)").includes('class="btn"'));
});
