// UI smoke tests for the shared design system (Phase 1 foundation).
// Run with: node --test tests/*.test.mjs   (no network, no browser, no dependencies)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative } from "node:path";
import vm from "node:vm";

const ROOT = new URL("..", import.meta.url).pathname;
const PUBLIC = join(ROOT, "public");
const read = (p) => readFileSync(join(ROOT, p), "utf8");

function htmlPages(dir = PUBLIC) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (name !== "vendor") out.push(...htmlPages(p)); }
    else if (name.endsWith(".html")) out.push(p);
  }
  return out.sort();
}
const PAGES = htmlPages();
const rel = (p) => relative(ROOT, p);
const headOf = (html) => html.slice(0, html.toLowerCase().indexOf("</head>"));

// ---------------------------------------------------------------- pages link the design system
test("there are pages to check", () => {
  assert.ok(PAGES.length >= 29, `expected at least 29 pages, found ${PAGES.length}`);
});

for (const page of PAGES) {
  test(`${rel(page)}: links tokens, base, components in order before the page's own styles`, () => {
    const head = headOf(readFileSync(page, "utf8"));
    assert.ok(head.length > 0, "page has a </head>");
    const at = (needle) => head.indexOf(needle);
    const tokens = at('href="/css/tokens.css"');
    const base = at('href="/css/base.css"');
    const comps = at('href="/css/components.css"');
    assert.ok(tokens >= 0, "tokens.css linked in <head>");
    assert.ok(base > tokens, "base.css after tokens.css");
    assert.ok(comps > base, "components.css after base.css");
    for (const f of ["tokens", "base", "components"]) {
      assert.equal(head.split(`href="/css/${f}.css"`).length - 1, 1, `${f}.css linked exactly once`);
    }
    // Every other stylesheet or <style> block (except web-font CSS) comes after components.css.
    const others = [...head.matchAll(/<link\b[^>]*rel=["']?stylesheet[^>]*>|<style\b/gi)]
      .filter((m) => !/\/css\/(tokens|base|components)\.css|fonts\.googleapis\.com/.test(m[0]));
    for (const m of others) assert.ok(m.index > comps, `page stylesheet "${m[0].slice(0, 60)}" loads after components.css`);
    // The header script is deferred and included once.
    const scripts = head.match(/<script[^>]*src="\/js\/header\.js"[^>]*>/g) || [];
    assert.equal(scripts.length, 1, "header.js included once");
    assert.match(scripts[0], /\bdefer\b/, "header.js has defer");
  });
}

test("docs/tool-template.html links the design system, so new tools start correctly", () => {
  const head = headOf(read("docs/tool-template.html"));
  assert.ok(head.indexOf("/css/tokens.css") < head.indexOf("/css/base.css"));
  assert.ok(head.indexOf("/css/base.css") < head.indexOf("/css/components.css"));
});

// ---------------------------------------------------------------- IDs the scripts depend on
const REQUIRED_IDS = {
  "public/portal.html": ["main", "nav", "chip", "menu", "av", "nm", "m-pw", "m-out", "theme"],
  "public/learn.html": ["main", "home", "crumbs", "theme", "backbtn"],
  "public/practice.html": ["main", "nav-progress", "theme", "loginbtn", "portalbtn"],
  "public/teacher.html": ["main", "who", "chpw", "out", "view"],
  "public/login.html": ["form", "u", "p", "err", "go"],
  "public/setup.html": ["form", "code", "name", "u", "p", "err"],
  "public/index.html": ["theme-btn", "trial-booking", "trial-note", "cur", "cur-close", "cur-body", "math-tools", "contact"],
};
for (const [file, ids] of Object.entries(REQUIRED_IDS)) {
  test(`${file}: required element IDs are still present`, () => {
    const html = read(file);
    for (const id of ids) assert.ok(html.includes(`id="${id}"`), `#${id} missing`);
  });
}

// ---------------------------------------------------------------- trial booking form
test("trial booking form: same id, same field names, honeypot and Turnstile intact", () => {
  const html = read("public/index.html");
  const form = html.match(/<form id="trial-booking"[\s\S]*?<\/form>/);
  assert.ok(form, "form#trial-booking exists");
  const names = [...form[0].matchAll(/\bname="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(names, ["trial-booking", "website", "parent_name", "email", "phone", "student_name", "grade",
    "subject", "curriculum", "preferred_date", "preferred_time", "timezone", "message", "parent_consent"]);
  assert.match(form[0], /class="form-honeypot" aria-hidden="true"/, "honeypot wrapper unchanged");
  assert.match(form[0], /<div class="cf-turnstile" data-sitekey="0x4AAAAAAGeZriXCUv6AKfV8"><\/div>/, "Turnstile widget unchanged");
  assert.match(html, /challenges\.cloudflare\.com\/turnstile\/v0\/api\.js/, "Turnstile script still loaded");
  assert.match(html, /href="https:\/\/merithub\.com\/login\/satyaacademy"/, "MeritHub live class link unchanged");
});

// ---------------------------------------------------------------- protected files
test("redirect and header files are untouched", () => {
  const sha = (p) => createHash("sha256").update(readFileSync(join(ROOT, p))).digest("hex");
  assert.equal(sha("public/_headers"), "9a5e9b0d37bd6ddd145944c9e313f6117a019ab4e00939c7c04a523189d09991");
  assert.equal(sha("public/_redirects"), "b5b9896c26c3682ae739976776c6fbdc9c8e2557a9613f681ee72d51bd829f9c");
});

// ---------------------------------------------------------------- storage keys
test("theme and tool storage keys are unchanged", () => {
  assert.match(read("public/app.js"), /localStorage\.setItem\("sa-theme"/);
  assert.match(read("public/app.js"), /localStorage\.getItem\("sa-theme"\)/);
  assert.match(read("public/index.html"), /localStorage\.setItem\("sa-theme"/);
  for (const p of ["public/portal.html", "public/learn.html", "public/practice.html", "public/privacy.html",
    "public/thank-you.html", "public/feedback-thank-you.html", "public/index.html"]) {
    assert.match(read(p), /localStorage\.getItem\("sa-theme"\)/, `${p} still restores the saved theme`);
  }
  assert.match(read("public/js/header.js"), /var THEME_KEY = "sa-theme";/);
  assert.match(read("public/tools/functions/graphing-calculator.html"), /"sa-graph\.v1/);
  assert.match(read("public/tools/differential-equations/slope-fields.html"), /'sa-slopefield\.v1/);
  assert.match(read("public/tools/calculus/curve-analysis.html"), /'curve-calc/);
});

// ---------------------------------------------------------------- CSS stays inert until opt-in
function stripComments(css) { return css.replace(/\/\*[\s\S]*?\*\//g, ""); }
// Returns top-level statements: { prelude, body } for blocks, { statement } for ";"-terminated.
function topLevel(css) {
  const out = []; let i = 0;
  while (i < css.length) {
    while (i < css.length && /\s/.test(css[i])) i++;
    if (i >= css.length) break;
    let j = i;
    while (j < css.length && css[j] !== "{" && css[j] !== ";") j++;
    if (css[j] === ";") { out.push({ statement: css.slice(i, j).trim() }); i = j + 1; continue; }
    let depth = 0, k = j;
    for (; k < css.length; k++) { if (css[k] === "{") depth++; else if (css[k] === "}" && --depth === 0) break; }
    out.push({ prelude: css.slice(i, j).trim(), body: css.slice(j + 1, k) });
    i = k + 1;
  }
  return out;
}
// Every style rule (selector + declarations) inside a block, descending into @media.
function styleRules(body) {
  const rules = [];
  for (const s of topLevel(body)) {
    if (!s.prelude) continue;
    if (s.prelude.startsWith("@media")) rules.push(...styleRules(s.body));
    else if (s.prelude.startsWith("@keyframes")) continue;
    else rules.push({ selector: s.prelude, body: s.body });
  }
  return rules;
}
// Splits a selector list on top-level commas only (commas inside :where(...) stay).
function splitSelectors(sel) {
  const parts = []; let depth = 0, start = 0;
  for (let i = 0; i < sel.length; i++) {
    if (sel[i] === "(") depth++; else if (sel[i] === ")") depth--;
    else if (sel[i] === "," && depth === 0) { parts.push(sel.slice(start, i)); start = i + 1; }
  }
  parts.push(sel.slice(start));
  return parts.map((p) => p.trim());
}
const CSS = Object.fromEntries(["tokens", "base", "components"].map((n) => [n, stripComments(read(`public/css/${n}.css`))]));

for (const [name, css] of Object.entries(CSS)) {
  test(`${name}.css: every rule is inside its cascade layer, so existing page CSS always wins`, () => {
    for (const s of topLevel(css)) {
      if (s.statement) { assert.match(s.statement, /^@layer sa\.tokens, sa\.base, sa\.components$/); continue; }
      if (s.prelude === "@font-face" && name === "tokens") continue;
      assert.equal(s.prelude, `@layer sa.${name}`, `unexpected top-level block "${s.prelude}"`);
    }
  });
}

test("tokens.css: every selector has zero specificity and never sets color-scheme on :root", () => {
  const layer = topLevel(CSS.tokens).find((s) => s.prelude === "@layer sa.tokens");
  for (const r of styleRules(layer.body)) {
    for (const part of splitSelectors(r.selector)) assert.match(part, /^:where\(/, `selector "${part}" is not wrapped in :where()`);
    if (/color-scheme/.test(r.body)) assert.match(r.selector, /data-sa-theme/, `color-scheme set on "${r.selector}"`);
  }
});

test("tokens.css: legacy variable names are only defined inside data-sa-family compatibility blocks", () => {
  const LEGACY = ["--bg", "--surface", "--surface2", "--text", "--ink", "--muted", "--line", "--btn", "--btn-hover",
    "--link", "--accent", "--chip", "--chip-ink", "--ok", "--warn", "--bad", "--focus", "--shadow", "--track",
    "--board", "--chalk", "--pencil", "--pencil-ink", "--royal", "--sa-muted", "--sa-line", "--sa-royal", "--sa-pencil", "--sa-chip"];
  const layer = topLevel(CSS.tokens).find((s) => s.prelude === "@layer sa.tokens");
  for (const r of styleRules(layer.body)) {
    const defined = [...r.body.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]);
    const legacy = defined.filter((v) => LEGACY.includes(v));
    if (legacy.length) assert.match(r.selector, /data-sa-family=/, `"${r.selector}" defines ${legacy.join(", ")}`);
  }
});

test("base.css: page-wide rules only apply under html.sa-ui", () => {
  const layer = topLevel(CSS.base).find((s) => s.prelude === "@layer sa.base");
  for (const r of styleRules(layer.body)) {
    for (const part of splitSelectors(r.selector)) {
      assert.ok(/html\.sa-ui/.test(part) || /\.sa-(skip-link|visually-hidden)/.test(part), `"${part}" is not opt-in`);
    }
  }
});

test("components.css: components only apply inside .sa-ui or .sa-scope", () => {
  const layer = topLevel(CSS.components).find((s) => s.prelude === "@layer sa.components");
  const rules = styleRules(layer.body);
  assert.ok(rules.length > 40);
  for (const r of rules) assert.match(r.selector, /^:where\(\.sa-ui, \.sa-scope\) :where\(/, `"${r.selector}" is not scoped`);
  for (const c of ["sa-btn", "sa-card", "sa-badge", "sa-field", "sa-input", "sa-select", "sa-progress", "sa-alert",
    "sa-empty", "sa-skeleton", "sa-table", "sa-seg"]) assert.ok(rules.some((r) => r.selector.includes(`.${c}`)), `.${c} defined`);
});

test("shared CSS avoids :last-child-style selectors (they change how Chrome repaints existing pages)", () => {
  for (const [name, css] of Object.entries(CSS)) assert.doesNotMatch(css, /:(nth-)?last-child|:nth-last-of-type|:last-of-type/, `${name}.css`);
});

test("no existing page opts in yet (Phase 1 changes nothing visible)", () => {
  for (const page of PAGES) {
    if (page.endsWith("design-system.html")) continue;
    const html = readFileSync(page, "utf8");
    assert.doesNotMatch(html, /<html[^>]*class="[^"]*\bsa-ui\b/, `${rel(page)} has html.sa-ui`);
    assert.doesNotMatch(html, /\bsa-scope\b|data-sa-family=|data-sa-theme=/, `${rel(page)} opts in`);
  }
});

test("font files referenced by tokens.css exist, with their licences", () => {
  for (const m of CSS.tokens.matchAll(/url\("\/fonts\/([^"]+)"\)/g)) {
    assert.ok(statSync(join(PUBLIC, "fonts", m[1])).size > 5000, `${m[1]} exists`);
  }
  assert.match(readFileSync(join(PUBLIC, "fonts/LICENSE-Inter-OFL.txt"), "utf8"), /SIL Open Font License, Version 1\.1/);
  assert.match(readFileSync(join(PUBLIC, "fonts/LICENSE-Manrope-OFL.txt"), "utf8"), /SIL Open Font License, Version 1\.1/);
});

// ---------------------------------------------------------------- header.js does nothing on its own
function fakeBrowser() {
  const calls = { listeners: [], attrs: [] };
  const store = new Map();
  const root = {
    attrs: new Map(),
    getAttribute(n) { return this.attrs.has(n) ? this.attrs.get(n) : null; },
    setAttribute(n, v) { calls.attrs.push([n, v]); this.attrs.set(n, String(v)); },
    removeAttribute(n) { calls.attrs.push([n, null]); this.attrs.delete(n); },
  };
  const document = {
    documentElement: root,
    addEventListener(type) { calls.listeners.push(type); },
    dispatchEvent() { return true; },
  };
  const window = {
    document,
    localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener(type) { calls.listeners.push("window:" + type); },
  };
  class CustomEvent { constructor(type, init) { this.type = type; this.detail = init && init.detail; } }
  const ctx = vm.createContext({ window, document, localStorage: window.localStorage, CustomEvent, Math, Object, Array });
  return { ctx, calls, store, root, window };
}

test("header.js: loading it adds no listeners, changes no attributes and defines only SAHeader", () => {
  const { ctx, calls, window } = fakeBrowser();
  const before = new Set(Object.keys(window));
  vm.runInContext(read("public/js/header.js"), ctx);
  assert.deepEqual(calls.listeners, []);
  assert.deepEqual(calls.attrs, []);
  const added = Object.keys(window).filter((k) => !before.has(k));
  assert.deepEqual(added, ["SAHeader"]);
  for (const name of ["applyTheme", "currentTheme", "toggleTheme", "$"]) assert.equal(ctx[name], undefined, `${name} not defined globally`);
  // Loading twice keeps the first copy.
  const first = window.SAHeader;
  vm.runInContext(read("public/js/header.js"), ctx);
  assert.equal(window.SAHeader, first);
});

test("header.js: theme functions use the sa-theme key with the same values as app.js", () => {
  const { ctx, store, root, window } = fakeBrowser();
  vm.runInContext(read("public/js/header.js"), ctx);
  const H = window.SAHeader;
  assert.equal(H.THEME_KEY, "sa-theme");
  assert.equal(H.getTheme(), "light");
  assert.equal(H.toggleTheme(), "dark");
  assert.equal(store.get("sa-theme"), "dark");
  assert.equal(root.getAttribute("data-theme"), "dark");
  H.setTheme(null);
  assert.equal(store.has("sa-theme"), false);
  assert.equal(root.getAttribute("data-theme"), null);
  store.set("sa-theme", "bogus");
  assert.equal(H.getStoredTheme(), null);
});
