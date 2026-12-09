// Notifications bell and the beta notice, for the student portal, the parent page and the quiz builder.
// Add <script src="/notify.js" defer></script>; the bell goes into .topbar-right (or the header).
(function () {
  "use strict";
  var BETA_KEY = "sa-beta-hidden-until";
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var css = el("style", "", ".sa-beta{display:flex;gap:.8rem;align-items:center;justify-content:center;flex-wrap:wrap;padding:.5rem 1rem;background:var(--warn-bg,#fff4d6);color:var(--warn,#8a5a00);font-size:.9rem;text-align:center}" +
    ".sa-beta button{border:0;background:none;color:inherit;text-decoration:underline;cursor:pointer;font:inherit}" +
    ".sa-bell{position:relative}.sa-bell .n{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#d62828;color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center}" +
    ".sa-npanel{position:absolute;right:0;top:calc(100% + 8px);width:min(360px,92vw);max-height:70vh;overflow:auto;background:var(--surface);border:1px solid var(--line);border-radius:16px;box-shadow:var(--shadow);z-index:60;padding:.4rem}" +
    ".sa-npanel[hidden]{display:none}.sa-npanel a,.sa-npanel div.it{display:block;padding:.6rem .7rem;border-radius:10px;color:var(--ink);text-decoration:none}.sa-npanel a:hover{background:var(--surface2)}" +
    ".sa-npanel .new{border-left:3px solid #d62828}.sa-npanel small{color:var(--muted)}");
  document.head.appendChild(css);

  // Beta notice: hidden for 7 days after "Got it".
  var hiddenUntil = 0; try { hiddenUntil = Number(localStorage.getItem(BETA_KEY)) || 0; } catch (e) { /* storage blocked */ }
  if (Date.now() > hiddenUntil) {
    var b = el("div", "sa-beta", "<span>\uD83D\uDEE0\uFE0F <strong>Beta:</strong> the new Satya Academy site is still being built, so a few things may not work perfectly yet. If something looks wrong, please tell Satya on WhatsApp.</span><button type=\"button\">Got it</button>");
    b.setAttribute("role", "note");
    b.querySelector("button").addEventListener("click", function () { b.remove(); try { localStorage.setItem(BETA_KEY, String(Date.now() + 7 * 86400000)); } catch (e) { /* ignore */ } });
    document.body.insertBefore(b, document.body.firstChild);
  }

  // Bell
  var host = document.querySelector(".topbar-right") || document.querySelector("header.topbar");
  if (!host) return;
  var isParent = location.pathname.indexOf("/parent") === 0;
  var wrap = el("span", "sa-bell"), btn = el("button", "iconbtn", "\uD83D\uDD14"), panel = el("div", "sa-npanel");
  btn.type = "button"; btn.setAttribute("aria-label", "Notifications"); btn.setAttribute("aria-expanded", "false"); panel.hidden = true;
  wrap.appendChild(btn); wrap.appendChild(panel);
  if (host.classList.contains("topbar-right")) host.insertBefore(wrap, host.firstChild); else host.insertBefore(wrap, host.lastElementChild);
  var data = null;
  function badge(n) { var old = btn.querySelector(".n"); if (old) old.remove(); if (n) btn.appendChild(el("span", "n", n > 9 ? "9+" : String(n))); btn.setAttribute("aria-label", n ? n + " new notifications" : "Notifications"); }
  function load() {
    fetch("/api/notifications", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d) { data = d; badge(d.unread); } }).catch(function () {});
  }
  function render() {
    var list = (data && data.notifications) || [];
    panel.innerHTML = list.length ? list.map(function (n) {
      var inner = "<strong>" + esc(n.title) + "</strong>" + (n.body ? "<br><span>" + esc(n.body) + "</span>" : "") + "<br><small>" + (isParent && n.student ? esc(n.student) + " · " : "") + esc(String(n.createdAt).slice(0, 10)) + "</small>";
      var link = n.link && !(isParent && n.link.indexOf("/portal") === 0) ? n.link : "";
      return link ? "<a class=\"" + (n.isNew ? "new" : "") + "\" href=\"" + esc(link) + "\">" + inner + "</a>" : "<div class=\"it " + (n.isNew ? "new" : "") + "\">" + inner + "</div>";
    }).join("") : "<div class=\"it\"><small>No notifications yet.</small></div>";
  }
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    panel.hidden = !panel.hidden; btn.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) {
      render();
      if (data && data.unread) { fetch("/api/notifications/seen", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: "{}" }); badge(0); data.unread = 0; }
    }
  });
  document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
  load(); setInterval(load, 5 * 60000);
})();
