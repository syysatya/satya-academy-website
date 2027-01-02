// Shared helpers for the Satya Academy login, teacher and student pages.
try { if (/^\/(learn|portal|teach|teacher|parent)\/?$/.test(location.pathname)) localStorage.setItem("sa-in", "1"); } catch (e) { /* see dash-nav.js */ }
async function api(path, opts = {}) {
  const init = { method: opts.method || "GET", credentials: "same-origin", headers: {} };
  if (opts.json !== undefined) { init.method = "POST"; init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(opts.json); }
  if (opts.form) { init.method = "POST"; init.body = opts.form; }
  if (init.method !== "GET") { _apiCache.clear(); window.SA_EARLY = null; }
  // A page may ask for its first data in its <head>, before the scripts arrive (see teacher.html). Each answer is used once.
  const early = init.method === "GET" && window.SA_EARLY && window.SA_EARLY[path];
  if (early) delete window.SA_EARLY[path];
  const res = await (early ? early.catch(() => fetch(path, init)) : fetch(path, init));
  let data = {};
  try { data = await res.json(); } catch (e) { /* non-JSON response */ }
  if (!res.ok) { const err = new Error(data.error || "Something went wrong. Please try again."); err.status = res.status; err.code = data.code; err.data = data; throw err; }
  return data;
}
// Pages that open often keep their data for 2 minutes and are preloaded quietly, so they open at once.
// Any change (POST/DELETE) clears the cache, so you always see your own edits.
const _apiCache = new Map();
function apiCached(path, ttl = 120000) {
  const e = _apiCache.get(path);
  if (e && Date.now() - e.t < ttl) return e.p;
  const p = api(path).catch((err) => { _apiCache.delete(path); throw err; });
  _apiCache.set(path, { t: Date.now(), p });
  return p;
}
function preload(paths) { (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => paths.forEach((p) => apiCached(p).catch(() => {}))); }
// The last data a page showed, so it can be drawn at once while fresh data loads. Kept in this browser tab only,
// tied to the logged-in user, and wiped on logout or when the login has ended.
let SAVED_FOR = 0;
function savedGet(key) { try { const s = JSON.parse(sessionStorage.getItem("sa-saved:" + key)); return s && SAVED_FOR && s.user === SAVED_FOR ? s.data : null; } catch (e) { return null; } }
function savedSet(key, data) { try { if (SAVED_FOR) sessionStorage.setItem("sa-saved:" + key, JSON.stringify({ user: SAVED_FOR, data })); } catch (e) { /* storage off or full */ } }
function savedClear() { try { Object.keys(sessionStorage).filter((k) => k.startsWith("sa-saved:")).forEach((k) => sessionStorage.removeItem(k)); } catch (e) { /* storage off */ } }
function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
// Draws maths written between $...$ (or \\( \\)) with KaTeX, on pages that load it. Text stays plain if KaTeX is missing.
function mathify(el) {
  if (!el) return;
  if (window.typesetMath) typesetMath(el); // lesson text (markdown.js) is already drawn; finish anything waiting for KaTeX
  if (!window.renderMathInElement) return;
  try {
    renderMathInElement(el, { throwOnError: false, ignoredClasses: ["md", "katex"], delimiters: [
      { left: "$$", right: "$$", display: true }, { left: "\\[", right: "\\]", display: true },
      { left: "$", right: "$", display: false }, { left: "\\(", right: "\\)", display: false }] });
  } catch (e) { /* leave the plain text */ }
}
function $(selector, root) { return (root || document).querySelector(selector); }
function toast(message, bad) {
  document.querySelectorAll(".toast").forEach((t) => t.remove());
  const el = document.createElement("div");
  el.className = "toast" + (bad ? " bad" : "");
  el.setAttribute("role", "status");
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), bad ? 5000 : 2500);
}
function fileUrl(key) { return "/api/files/" + String(key).replace("uploads/", ""); }
function randomPassword() {
  const letters = "abcdefghjkmnpqrstuvwxyz", digits = "23456789", bytes = crypto.getRandomValues(new Uint8Array(10));
  let out = ""; bytes.forEach((b, i) => { out += i < 7 ? letters[b % letters.length] : digits[b % digits.length]; });
  return out;
}
// A date without a time ("2027-01-05") for people to read: "Tue, Jan 5", with the year only when it is another year.
function niceDate(value) {
  const m = String(value || "").match(/^(\d{4})-(\d\d)-(\d\d)/); if (!m) return String(value || "");
  const d = new Date(+m[1], m[2] - 1, +m[3]);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) });
}
// Today where the reader is, as "YYYY-MM-DD" (toISOString would give the date in London: already tomorrow on an American evening).
function todayHere() { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; }
function formatDate(value) { return value ? String(value).slice(0, 10) : ""; }
// Soft click sound on buttons, tabs and links that look like buttons. Each person can turn it off (saved on the device).
const CLICK = { on: true, ac: null };
try { CLICK.on = localStorage.getItem("sa-click") !== "off"; } catch (e) { /* storage off: sounds stay on */ }
function clickSound() {
  if (!CLICK.on) return;
  try {
    const c = CLICK.ac || (CLICK.ac = new (window.AudioContext || window.webkitAudioContext)()), go = () => {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
      o.type = "triangle"; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.03);
      g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.05); };
    if (c.state === "suspended") c.resume().then(go).catch(() => {}); else go();
  } catch (e) { /* no sound on this device */ }
}
document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("button,.btn,summary,[role=tab],.pillnav a,.popmenu a"); if (b && !b.disabled) clickSound(); }, true);
function clickSoundButton(b) {
  const draw = () => { b.textContent = `${CLICK.on ? "🔊" : "🔇"} Click sounds: ${CLICK.on ? "on" : "off"}`; b.setAttribute("aria-pressed", String(CLICK.on)); };
  draw(); b.addEventListener("click", (e) => { e.stopPropagation(); CLICK.on = !CLICK.on; try { localStorage.setItem("sa-click", CLICK.on ? "on" : "off"); } catch (x) {} draw(); clickSound(); });
}
// "Report a problem": anyone logged in sends a bug to Admin -> Bug tracker (cloudflare/bugs.ts).
function reportBug() {
  let d = document.getElementById("bugdlg");
  if (!d) {
    d = document.createElement("dialog"); d.id = "bugdlg"; d.style.cssText = "width:min(520px,94vw);border:1px solid var(--line);border-radius:14px;background:var(--surface);color:inherit";
    d.innerHTML = `<form method="dialog" id="bugform"><h3 style="margin-top:0">🐞 Report a problem</h3>
      <label>What went wrong?<input name="title" maxlength="160" required placeholder="e.g. Homework page does not open"></label>
      <label>Details <span class="muted">(what you did, what you expected)</span><textarea name="details" rows="4" maxlength="4000"></textarea></label>
      <label>How bad is it?<select name="severity"><option value="low">Small (looks odd)</option><option value="medium" selected>Medium (annoying)</option><option value="high">High (can't do something)</option><option value="critical">Critical (class or page broken)</option></select></label>
      <div class="actions"><button class="btn" type="submit" value="send">Send</button><button class="btn secondary" type="button" data-x>Cancel</button></div></form>`;
    document.body.appendChild(d);
    d.querySelector("[data-x]").onclick = () => d.close();
    d.querySelector("form").addEventListener("submit", async (e) => {
      e.preventDefault(); const f = new FormData(e.target), b = e.target.querySelector("[type=submit]"); b.disabled = true;
      try { await api("/api/bugs", { json: { title: f.get("title"), details: f.get("details"), severity: f.get("severity"), page: location.pathname + location.hash } });
        d.close(); e.target.reset(); toast("Thank you! The problem was sent to the admin."); }
      catch (err) { toast(err.message, true); } finally { b.disabled = false; }
    });
  }
  d.showModal();
}
async function logout() { savedClear(); SAVED_FOR = 0; try { await api("/api/auth/logout", { json: {} }); } catch (e) { /* ignore */ } location.href = "/login"; }
// Loads the logged-in user or sends the visitor to the login page.
async function requireUser(role) {
  try {
    const { user } = await api("/api/auth/me");
    if (user.role !== role) { location.href = user.role === "admin" ? "/teacher" : "/portal"; return null; }
    if (user.web && location.pathname.startsWith("/portal")) { location.replace("/learn"); return null; } // website learners: courses, not the tutoring portal
    SAVED_FOR = user.id;
    return user;
  } catch (e) { if (e.status === 401) savedClear(); location.href = "/login?next=" + encodeURIComponent(location.pathname + location.search + location.hash); return null; } // come back to this page after logging in
}
// Change-password form, shown in a container. onDone runs after success.
function showPasswordForm(container, forced, onDone) {
  container.innerHTML = `<div class="card"><h2 style="margin-top:0">${forced ? "Choose your own password" : "Change password"}</h2>
    ${forced ? '<p class="muted">Your teacher gave you a temporary password. Please choose a new one before you continue.</p>' : ""}
    <form id="pwform"><label for="pw-cur">Current password</label><input id="pw-cur" type="password" autocomplete="current-password" required>
    <label for="pw-new">New password (at least 8 characters)</label><input id="pw-new" type="password" autocomplete="new-password" minlength="8" required>
    <label for="pw-new2">Type the new password again</label><input id="pw-new2" type="password" autocomplete="new-password" minlength="8" required>
    <p class="error" id="pw-err" role="alert"></p>
    <div class="actions"><button class="btn" type="submit">Save new password</button>${forced ? "" : '<button class="btn secondary" type="button" id="pw-cancel">Cancel</button>'}</div></form></div>`;
  const form = $("#pwform", container);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const err = $("#pw-err", container); err.textContent = "";
    if ($("#pw-new", container).value !== $("#pw-new2", container).value) { err.textContent = "The two new passwords don't match."; return; }
    try {
      await api("/api/auth/change-password", { json: { currentPassword: $("#pw-cur", container).value, newPassword: $("#pw-new", container).value } });
      toast("Password changed"); onDone();
    } catch (e) { err.textContent = e.message; }
  });
  const cancel = $("#pw-cancel", container);
  if (cancel) cancel.addEventListener("click", onDone);
}

// ---- Theme (light/dark) shared by all pages ----
function applyTheme(t) { if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); }
function currentTheme() {
  const set = document.documentElement.getAttribute("data-theme");
  if (set) return set;
  return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function toggleTheme() {
  const next = currentTheme() === "dark" ? "light" : "dark";
  try { localStorage.setItem("sa-theme", next); } catch (e) { /* storage blocked */ }
  applyTheme(next);
}
(function () { try { applyTheme(localStorage.getItem("sa-theme")); } catch (e) { /* ignore */ } })();
// Navigation that never wraps: items that don't fit move into a "More ▾" menu at the end (desktop),
// and come back when there is room. The page you are on always stays visible. Used by every dashboard's top menu.
function fitNav(nav) {
  if (!nav) return;
  let more = nav.querySelector(":scope > .navmore");
  if (!more) {
    more = document.createElement("details"); more.className = "navdrop navmore";
    more.innerHTML = '<summary>More</summary><div class="popmenu"></div>';
    more.querySelector(".popmenu").addEventListener("click", (e) => { if (e.target.closest("a,button")) more.open = false; });
    nav.appendChild(more);
  }
  const menu = more.querySelector(".popmenu");
  [...menu.children].forEach((el) => nav.insertBefore(el, more));
  more.hidden = true; nav.classList.add("navfit");
  if (window.innerWidth <= 760) { // phones keep the scrolling row (top menus open from ☰): bring the current page into view
    const cur = nav.querySelector('[aria-selected="true"]');
    if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - nav.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
    return;
  }
  if (nav.scrollWidth <= nav.clientWidth + 1) return;
  more.hidden = false;
  const items = [...nav.children].filter((el) => el !== more);
  const isCurrent = (el) => el.getAttribute("aria-current") === "page" || el.getAttribute("aria-selected") === "true" || !!el.querySelector?.('[aria-current="page"]');
  for (let i = items.length - 1; i >= 0 && nav.scrollWidth > nav.clientWidth + 1; i--) {
    if (isCurrent(items[i]) || items[i].hasAttribute("data-pin")) continue; // data-pin: never goes under More
    menu.insertBefore(items[i], menu.firstChild);
  }
  more.classList.toggle("has-current", !!menu.querySelector('[aria-current="page"],[aria-selected="true"]'));
}
function watchNav(nav) {
  if (!nav || nav.dataset.fit) return; nav.dataset.fit = "1";
  let t = 0; const again = () => { clearTimeout(t); t = setTimeout(() => fitNav(nav), 30); };
  new ResizeObserver(again).observe(nav.parentElement || nav);
  new MutationObserver(again).observe(nav, { subtree: true, attributes: true, attributeFilter: ["aria-current", "aria-selected"] });
  fitNav(nav);
}
document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".pillnav").forEach(watchNav));
// ---- Phones: the top bar keeps the logo, bell and account; its menu and buttons open from a ☰ button (styles: "Phones" in app.css) ----
function phoneMenu(bar) {
  const nav = bar.querySelector(".pillnav");
  if (window.self !== window.top) return; // shown inside the portal, which has its own menu
  if (bar.querySelector(".menubtn") || bar.querySelectorAll(".pillnav a, .btn").length < 2 || (nav && nav.id === "crumbs")) return; // one button fits as it is
  const b = document.createElement("button");
  b.type = "button"; b.className = "iconbtn menubtn"; b.textContent = "☰";
  const set = (open) => { bar.classList.toggle("open", open); b.setAttribute("aria-expanded", String(open)); b.setAttribute("aria-label", open ? "Close menu" : "Open menu"); b.textContent = open ? "✕" : "☰"; };
  set(false); bar.appendChild(b); bar.classList.add("hasmenu");
  b.addEventListener("click", () => set(!bar.classList.contains("open")));
  bar.addEventListener("click", (e) => { if (e.target.closest("a, .btn, .userchip, .sa-bell")) set(false); });
  document.addEventListener("click", (e) => { if (bar.classList.contains("open") && !bar.contains(e.target)) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && bar.classList.contains("open")) { set(false); b.focus(); } });
}
document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("header.topbar").forEach(phoneMenu));
// ---- Phones: a table too wide for the screen shows each row as a card, with the column names as labels ----
// Lesson tables (.md), the weekly hours grid and the question-bank grid stay as tables and scroll sideways.
const PHONE = window.matchMedia("(max-width: 760px)");
function phoneTables() {
  if (!PHONE.matches) return;
  document.querySelectorAll("table").forEach((t) => {
    if (!t.tHead || t.closest(".md, .rich, .av-hours, .katex") || t.matches(".bankcov, .keep")) return;
    const heads = [...t.tHead.rows[t.tHead.rows.length - 1].cells];
    if (heads.some((h) => h.colSpan > 1)) return;
    if (!t.classList.contains("phonecards")) {
      const box = t.parentElement, pad = getComputedStyle(box), room = box.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
      if (!box.clientWidth || (heads.length < 4 && t.offsetWidth <= room + 1)) return; // hidden, or it fits
      t.classList.add("phonecards");
    }
    [...t.tBodies].forEach((body) => [...body.rows].forEach((r) => {
      if (r.dataset.pc) return; r.dataset.pc = "1";
      [...r.cells].forEach((c, i) => { const l = i && c.colSpan === 1 && heads[i] ? heads[i].textContent.trim() : ""; if (l) c.dataset.l = l; });
    }));
  });
}
document.addEventListener("DOMContentLoaded", () => {
  let queued = false;
  const again = () => { if (queued || !PHONE.matches) return; queued = true; requestAnimationFrame(() => { queued = false; phoneTables(); }); };
  again(); PHONE.addEventListener("change", again);
  new MutationObserver(again).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("toggle", again, true); // tables inside <details>
});
// Hover help: a short "what it is · how to use it" note on menu items, for every dashboard (admin, teacher, student, parent).
// Add or edit a note here; it is matched by the menu item's visible label.
const NAV_HELP = {
  "Dashboard": "Your home page: today's classes, things waiting for you and quick links.",
  "Students": "All students. Click a name to see classes, homework, quizzes, the goal and the learning plan.",
  "My students": "Your students. Open one to set their goal and learning plan, give homework and see progress.",
  "Teachers": "Teacher accounts: add a teacher, set pay per class and assign students.",
  "Trial requests": "Free-trial requests from the website form. Contact the family, then mark each one done.",
  "Classes": "Upcoming and past classes from Google Calendar. Click Join to start a class; past classes show attendance.",
  "Availability": "Weekly hours you can teach, plus time off. Students only see free slots when rescheduling.",
  "Courses": "Courses with units and lessons. Open one to edit lessons, publish it, or make it public or private.",
  "Curriculum": "Lessons and topics of each course, and how each student is doing on them.",
  "Homework to mark": "Homework students have handed in. Open it, give a mark and feedback; the student is notified.",
  "Question bank": "All practice questions with tags. Add, edit or import questions (CSV); they feed the Quiz builder.",
  "Payments": "Class packages and Razorpay payments. See paid, pending and remaining classes per student.",
  "Billing": "Monthly invoices for parents (hourly or fixed fee). Create, check and send them.",
  "Reports": "PTM progress reports. Make one before each parent meeting and share the link.",
  "Announcements": "Messages shown to students and parents on their dashboards.",
  "Reviews": "Parent feedback and reviews collected from the website.",
  "Glimpse": "Class logs. After each class, tick what kind of class it was, the topics, a short summary and homework.",
  "Class requests": "Reschedule, cancel and make-up requests from students and parents. Approve or decline them.",
  "Student LPs": "Saved plans for a course (units in order, weeks each). Use one to set a student's goal.",
  "Earnings": "Your completed classes this month, what they pay, and your payslips.",
  "Teacher feedback": "Ratings and comments about each teacher. Only you see them until you share one.",
  "Payroll": "Each teacher's pay for a month. Check it, approve it, then record the payment.",
  "Assign": "Give homework, a quiz, a unit test or a mid-term to a student.",
  "Subject Explorer": "Fly through every subject as a planet: tap one to see its units and open their math tools.",
  "Quiz builder": "Pick topics, difficulty and number of questions to make a quiz; save it to finish later.",
  "Homework": "Your homework: open it, do it on the page or upload your work, and see marks and feedback.",
  "My Learning Plan": "Your learning plan: lessons done, what's next and your strong and weak areas.",
  "Math Tools": "Free interactive tools to explore and play with math: graphs, slope fields and more.",
  "My profile": "Your name, time zone and password.",
};
function addNavHelp(root) {
  (root || document).querySelectorAll(".pillnav a, .pillnav button, .popmenu a, .popmenu button, .adm-grid a, .adm-grid button").forEach((el) => {
    if (el.title) return;
    const label = el.textContent.replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\s+/g, " ").trim().replace(/ \d+$/, "");
    if (NAV_HELP[label]) el.title = NAV_HELP[label];
  });
}
document.addEventListener("DOMContentLoaded", () => { addNavHelp(); new MutationObserver(() => addNavHelp()).observe(document.body, { childList: true, subtree: true }); });

// Dropdown menus (<details class="navdrop">, e.g. "More"): close on a click outside or Escape.
document.addEventListener("click", (e) => { document.querySelectorAll("details.navdrop[open]").forEach((d) => { if (!d.contains(e.target)) d.open = false; }); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll("details.navdrop[open]").forEach((d) => { d.open = false; }); });

// ---------- "New" dots ----------
// A small dot beside a new feature. It goes away when the user opens the feature (markSeen), or 30 days after the
// date below. To mark a new feature: add "<key>": "YYYY-MM-DD" here, then put newDot("<key>") next to its name.
const NEW_FEATURES = { classvideos: "2027-01-01", "quick-session": "2027-01-01", kpis: "2026-12-27", product: "2026-12-26", "site-teachers": "2026-12-25", tfeedback: "2026-12-25", payroll: "2026-12-25", "class-pay": "2026-12-25", revenue: "2026-12-24", sheetmaker: "2026-12-19", "package-offer": "2026-12-18", "packages-tab": "2026-12-18", "packages-page": "2026-12-18", people: "2026-12-18", "student-manage": "2026-12-18", sessions: "2026-12-16", bugs: "2026-12-16", payments: "2026-12-15", "parent-packages": "2026-12-15", "admin-availability": "2026-12-15", "tidy-db": "2026-12-15" };
function seenNew(key) { try { return localStorage.getItem("seen_" + key) === "1"; } catch { return false; } }
function markSeen(key) { try { localStorage.setItem("seen_" + key, "1"); } catch { /* storage off: dot stays until it expires */ } document.querySelectorAll(`.new-dot[data-new="${key}"]`).forEach((d) => d.remove()); }
function newDot(key) {
  const d = NEW_FEATURES[key]; if (!d || seenNew(key) || Date.now() > Date.parse(d + "T00:00") + 30 * 86400000) return "";
  return `<span class="new-dot" data-new="${key}" title="New" aria-label="New"></span>`;
}

// Automatic bug reports: a JavaScript error on a logged-in page goes to the admin Bug tracker by itself
// (at most 3 per page visit, each message once per browser session; the server keeps one open report per message).
(function () {
  var sent = 0, NOISE = /ResizeObserver loop|^Script error\.?$|Non-Error promise rejection|AbortError|NetworkError|Failed to fetch|Load failed|extension:\/\//i;
  function report(msg, stack) {
    msg = String(msg || "Unknown error").slice(0, 120);
    if (NOISE.test(msg) || NOISE.test(String(stack || "")) || sent >= 3 || location.pathname === "/login") return;
    var key = "sa_err:" + msg;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch (e) {}
    sent++;
    fetch("/api/bugs", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, keepalive: true,
      body: JSON.stringify({ auto: true, severity: "high", title: "Auto: " + msg, page: location.pathname + location.hash,
        details: String(stack || "").slice(0, 3000) + "\n\nBrowser: " + navigator.userAgent }) }).catch(function () {});
  }
  window.addEventListener("error", function (e) { report(e.message, e.error && e.error.stack ? e.error.stack : (e.filename || "") + ":" + (e.lineno || "")); });
  window.addEventListener("unhandledrejection", function (e) { var r = e.reason; report(r && r.message ? r.message : r, r && r.stack); });
})();
