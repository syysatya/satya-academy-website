// Renders every formula in the AP Calculus packs strictly, so a typing mistake never reaches a student.
// Run: mkdir -p /tmp/kx && npm i --prefix /tmp/kx katex@0.16.11 && node scripts/ap-calculus/check-tex.mjs
import { createRequire } from "node:module";
import { readdirSync, readFileSync } from "node:fs";
const katex = createRequire("/tmp/kx/")("katex"), dir = new URL("../../content/ap-calculus/packs/", import.meta.url);
let n = 0, bad = 0; const say = (...a) => { bad++; console.log(...a); };
for (const f of readdirSync(dir)) for (const t of JSON.parse(readFileSync(new URL(f, dir), "utf8")).topics)
  for (const q of [...t.questions, ...t.frqs]) for (const s of [q.stem, q.explanation || q.solution, ...(q.choices || [])]) {
    if ((s.match(/\$/g) || []).length % 2) say(t.lesson, "odd number of $:", s.slice(0, 90));
    if (/\[\[|¶|\\\\[([]/.test(s)) say(t.lesson, "leftover mark, or \\\\ followed by a bracket:", s.slice(0, 90));
    for (const m of s.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+)\$/g)) { n++; try { katex.renderToString(m[1] || m[2], { throwOnError: true, strict: "ignore" }); } catch (e) { say(t.lesson, e.message.slice(0, 160)); } }
  }
console.log(n, "formulas,", bad, "problems"); process.exit(bad ? 1 : 0);
