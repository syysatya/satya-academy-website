// Lesson text can show the site's own interactive worksheets inside the lesson, and link to nothing else local.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import vm from "node:vm";
const ctx = { document: { addEventListener() {} }, addEventListener() {}, esc: (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;") };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(readFileSync("public/markdown.js", "utf8"), ctx);
const dir = "content/high-school-geometry/", lessons = readdirSync(dir).filter((f) => f.endsWith(".md"));
for (const f of lessons) {
  const html = ctx.lessonHtml(readFileSync(dir + f, "utf8"));
  test(`${f}: the worksheet is shown inside the lesson, and its page and pictures exist`, () => {
    const m = html.match(/<iframe class="sheetframe" src="(\/worksheets\/[^"?]+)\?embed=1"/);
    assert.ok(m); assert.ok(existsSync(`public${m[1]}.html`));
    const pics = [...html.matchAll(/<img src="([^"]+)"/g)].map((x) => x[1]);
    assert.ok(pics.length > 0); pics.forEach((p) => assert.ok(existsSync("public" + p), p));
  });
  test(`${f}: the quiz has 15 complete questions`, () => {
    const q = JSON.parse(readFileSync(dir + f.replace(".md", ".quiz.json"), "utf8")).questions;
    assert.equal(q.length, 15);
    q.forEach((x) => { assert.ok(x.stem && x.explanation); assert.equal(new Set(x.choices).size, 4); assert.ok(x.correctIndex >= 0 && x.correctIndex < 4); });
  });
}
test("a worksheet inside a sentence stays a button link", () => assert.match(ctx.lessonHtml("Try [this](/worksheets/geometry/points-lines-planes) now"), /<a href="\/worksheets\/[^"]+" class="btn"/));
test("other local links stay plain text", () => {
  for (const u of ["/api/logout", "/worksheets/../portal", "javascript:alert(1)"]) { const h = ctx.lessonHtml(`[x](${u})`); assert.ok(!h.includes("<a ") && !h.includes("<iframe")); }
});
