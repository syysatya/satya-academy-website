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
  if (!el || !window.renderMathInElement) return;
  try {
    renderMathInElement(el, { throwOnError: false, delimiters: [
      { left: "$$", right: "$$", display: true }, { left: "\\[", right: "\\]", display: true },
      { left: "$", right: "$", display: false }, { left: "\\(", right: "\\)", display: false }] });
  } catch (e) { /* leave the plain text */ }
}
// Turns lesson notes into HTML. Everything is escaped first; maths between $...$ is left for KaTeX.
// Supports: "## Heading", "### Subheading", "- bullet", "1. numbered", "**bold**", blank-line paragraphs, and boxes:
// ":::key Title", ":::example Title", ":::tip Title", ":::warning Title", ":::solution" (a "Show solution" button), each closed by ":::".
function lessonHtml(src) {
  const inline = (s) => esc(s).split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/).map((part, i) => (i % 2 ? part : part.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"))).join("");
  const out = [], stack = []; let para = [], list = null;
  const flushPara = () => { if (para.length) { out.push(`<p>${para.map(inline).join(" ")}</p>`); para = []; } };
  const flushList = () => { if (list) { out.push(`<${list.tag}>${list.items.map((x) => `<li>${inline(x)}</li>`).join("")}</${list.tag}>`); list = null; } };
  const flush = () => { flushPara(); flushList(); };
  const labels = { key: "Key idea", example: "Example", tip: "Tip", warning: "Watch out" };
  String(src || "").replace(/\r/g, "").split("\n").forEach((raw) => {
    const line = raw.trim(); let m;
    if ((m = line.match(/^:::(\w+)\s*(.*)$/))) {
      flush(); const kind = m[1].toLowerCase(), title = m[2];
      if (kind === "solution") { out.push(`<details class="solution"><summary>${title ? inline(title) : "Show solution"}</summary>`); stack.push("</details>"); }
      else { const k = labels[kind] ? kind : "key"; out.push(`<div class="box ${k}"><p class="boxtitle">${labels[k]}${title ? ": " + inline(title) : ""}</p>`); stack.push("</div>"); }
      return;
    }
    if (line === ":::") { flush(); if (stack.length) out.push(stack.pop()); return; }
    if (!line) { flush(); return; }
    if ((m = line.match(/^(#{2,3})\s+(.*)$/))) { flush(); out.push(`<h${m[1].length + 1}>${inline(m[2])}</h${m[1].length + 1}>`); return; }
    if ((m = line.match(/^[-*]\s+(.*)$/)) || (m = line.match(/^\d+[.)]\s+(.*)$/))) {
      flushPara(); const tag = /^\d/.test(line) ? "ol" : "ul";
      if (!list || list.tag !== tag) { flushList(); list = { tag, items: [] }; }
      list.items.push(m[1]); return;
    }
    if (/^\$\$.*\$\$$/.test(line)) { flush(); out.push(`<div class="mathblock">${esc(line)}</div>`); return; }
    flushList(); para.push(line);
  });
  flush(); while (stack.length) out.push(stack.pop());
  return out.join("\n");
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