// Puts every text of the Pre-Calculus 11 packs through the site's own lesson renderer with strict formulas, so a typing mistake never reaches a student.
// Run: mkdir -p /tmp/kx && npm i --prefix /tmp/kx katex@0.16.11 && node scripts/pre-calculus-11/check-tex.mjs
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const katex = createRequire("/tmp/kx/")("katex"), root = new URL("../../", import.meta.url);
let where = "", n = 0, bad = 0; const say = (...a) => { bad++; console.log(where, ...a); };
const kx = { renderToString: (t) => { n++; if (/[a-z]{3,}/i.test(t.replace(/\\text\{[^}]*\}|\\(triangle|angle) [A-Z]{3}|\\[a-z]+|Prt/gi, ""))) say("words inside a formula:", t); try { katex.renderToString(t, { throwOnError: true, strict: "ignore" }); } catch (e) { say(e.message.slice(0, 160)); } return "<m>"; } };
const window = { katex: kx, addEventListener() {} }, document = { addEventListener() {}, getElementById: () => null, head: { insertAdjacentHTML() {} } };
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const ctx = { esc, window, document, katex: kx, console }; ctx.globalThis = ctx;
vm.runInNewContext(readFileSync(new URL("public/markdown.js", root), "utf8"), ctx);
const render = window.renderMarkdown || window.md || Object.values(window).find((f) => typeof f === "function" && f.name !== "addEventListener" && /protect/.test(String(f)));
if (!render) { console.log("renderer not found:", Object.keys(window)); process.exit(1); }
for (let u = 1; u < 10; u++) for (const t of JSON.parse(readFileSync(new URL(`content/pre-calculus-11/packs/unit-${u}.json`, root), "utf8")).topics) {
  where = t.lesson; const all = [t.focus, ...t.questions.flatMap((q) => [q.stem, q.explanation, ...q.choices]), ...t.frqs.flatMap((q) => [q.stem, q.solution])];
  for (const s of all) { const h = render(s); if (/\\[a-z]|\$[^\d\s]|:::|!\[/i.test(h)) say("left unrendered:", h.replace(/<[^>]+>/g, "").slice(0, 120)); }
}
console.log(n, "formulas,", bad, "problems"); process.exit(bad ? 1 : 0);
