// Shared helpers for the Satya Academy login, teacher and student pages.
async function api(path, opts = {}) {
  const init = { method: opts.method || "GET", credentials: "same-origin", headers: {} };
  if (opts.json !== undefined) { init.method = "POST"; init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(opts.json); }
  if (opts.form) { init.method = "POST"; init.body = opts.form; }
  const res = await fetch(path, init);
  let data = {};
  try { data = await res.json(); } catch (e) { /* non-JSON response */ }
  if (!res.ok) { const err = new Error(data.error || "Something went wrong. Please try again."); err.status = res.status; err.code = data.code; err.data = data; throw err; }
  return data;
}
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
function formatDate(value) { return value ? String(value).slice(0, 10) : ""; }
async function logout() { try { await api("/api/auth/logout", { json: {} }); } catch (e) { /* ignore */ } location.href = "/login"; }
// Loads the logged-in user or sends the visitor to the login page.
async function requireUser(role) {
  try {
    const { user } = await api("/api/auth/me");
    if (user.role !== role) { location.href = user.role === "admin" ? "/teacher" : "/portal"; return null; }
    return user;
  } catch (e) { location.href = "/login"; return null; }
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
  if (window.innerWidth <= 760) return; // phones keep the scrolling row
  if (nav.scrollWidth <= nav.clientWidth + 1) return;
  more.hidden = false;
  const items = [...nav.children].filter((el) => el !== more);
  const isCurrent = (el) => el.getAttribute("aria-current") === "page" || el.getAttribute("aria-selected") === "true" || !!el.querySelector?.('[aria-current="page"]');
  for (let i = items.length - 1; i >= 0 && nav.scrollWidth > nav.clientWidth + 1; i--) {
    if (isCurrent(items[i])) continue;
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
// Open dropdown menus (More ▾, other nav menus, ⋮ actions) close on a click or tap outside them, or on Escape.
document.addEventListener("click", (e) => {
  document.querySelectorAll("details.navdrop[open], details.kebab[open]").forEach((d) => { if (!d.contains(e.target)) d.open = false; });
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.querySelectorAll("details.navdrop[open], details.kebab[open]").forEach((d) => { d.open = false; });
});
