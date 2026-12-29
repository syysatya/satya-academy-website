// Runs just before each deployment on Cloudflare (wrangler.jsonc "build"). It lets browsers keep the site's scripts and styles:
//   /app.js in a page becomes /v/<fingerprint>/app.js, a copy that never changes, so it is not asked for again on the next visit.
// A changed file gets a new fingerprint and pages themselves are always checked, so everyone gets an update straight away,
// and a page can never be paired with an older script.
// Only touches Cloudflare's own copy of the project: on your computer it does nothing unless you give it a folder.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

// Opening a page in the seconds while an update spreads can ask for a file that has not arrived yet, and the browser would keep
// that "not found" answer. This goes in each page before its first versioned file: fetch it afresh, then reload (at most once a minute).
const REPAIR = `<script data-repair>addEventListener("error",function(e){var t=e.target,u=t&&(t.src||t.href);if(!u||u.indexOf(location.origin+"/v/"))return;try{if(Date.now()-(+sessionStorage.getItem("sa-repair")||0)<6e4)return;sessionStorage.setItem("sa-repair",Date.now())}catch(x){return}setTimeout(function(){Promise.all([].map.call(document.querySelectorAll('script[src^="/v/"],link[href^="/v/"]'),function(n){return fetch(n.src||n.href,{cache:"reload"})})).then(function(){location.reload()},function(){location.reload()})},3000)},true)</script>`;

export function versionFiles(root) {
  const made = new Map(); let pages = 0;
  const versioned = (name) => {
    if (!made.has(name)) {
      const file = join(root, name);
      if (!existsSync(file)) { made.set(name, null); return null; }
      const data = readFileSync(file), hash = createHash("sha256").update(data).digest("hex").slice(0, 12);
      mkdirSync(join(root, "v", hash), { recursive: true });
      writeFileSync(join(root, "v", hash, name), data);
      made.set(name, `/v/${hash}/${name}`);
    }
    return made.get(name);
  };
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (relative(root, join(dir, e.name)) === "v" ? [] : walk(join(dir, e.name))) : e.name.endsWith(".html") ? [join(dir, e.name)] : []);
  for (const page of walk(root)) {
    const html = readFileSync(page, "utf8");
    // Only whole <script src="/x.js"> and <link rel="stylesheet" href="/x.css"> tags for files at the top of the site.
    const out = html.replace(/(<script\b[^>]*?\ssrc=")\/([\w.-]+\.js)(")/g, (all, a, name, b) => { const v = versioned(name); return v ? a + v + b : all; })
      .replace(/<link\b[^>]*>/g, (tag) => /\brel="stylesheet"/.test(tag) ? tag.replace(/(\shref=")\/([\w.-]+\.css)(")/, (all, a, name, b) => { const v = versioned(name); return v ? a + v + b : all; }) : tag);
    if (out !== html) { const first = out.search(/<(?:script|link)\b[^>]*"\/v\//); writeFileSync(page, out.slice(0, first) + REPAIR + out.slice(first)); pages++; }
  }
  return { files: [...made.values()].filter(Boolean).length, pages };
}

const folder = process.argv[1]?.endsWith("version-files.mjs") ? process.argv[2] || (process.env.WORKERS_CI ? "public" : "") : "";
if (folder) { const r = versionFiles(folder); console.log(`Versioned ${r.files} scripts and styles in ${r.pages} pages.`); }
