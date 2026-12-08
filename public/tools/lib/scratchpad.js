/* Scratchpad: a "Scratchpad" button that slides out a Satya Board for rough work beside the page.
   Rough work is NOT saved: it stays while the page is open and is gone when the page is closed.
   Add to a page with:  <script src="/tools/lib/scratchpad.js" defer></script>
   The board itself loads only when the student first opens the Scratchpad. */
(function () {
  "use strict";
  if (window.SatyaScratchpad) return;
  var LIB = "/tools/lib/";
  var loading = null, board = null, open = false, wide = false;

  function css(href) { if (!document.querySelector('link[href="' + href + '"]')) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l); } }
  function js(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function load() {
    if (!loading) {
      css(LIB + "satya-board.css");
      loading = (window.PerfectFreehand ? Promise.resolve() : js(LIB + "vendor/perfect-freehand/perfect-freehand.min.js"))
        .then(function () { return window.SatyaBoard ? null : js(LIB + "satya-board.js"); });
    }
    return loading;
  }
  css(LIB + "satya-board.css");

  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "sp-open"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "sp-panel");
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/></svg><span>Scratchpad</span>';
  var panel = document.createElement("aside");
  panel.id = "sp-panel"; panel.className = "sp-panel"; panel.hidden = true; panel.setAttribute("aria-label", "Scratchpad for rough work");
  panel.innerHTML = '<div class="sp-head"><b>Scratchpad</b><span class="sp-note">Rough work. Not saved: it clears when you close this page.</span>' +
    '<button type="button" class="sp-wide">Wider</button><button type="button" class="sp-close" aria-label="Close the scratchpad">✕</button></div><div class="sp-board"></div>';

  function toggle(show) {
    open = show === undefined ? !open : show;
    panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)); document.documentElement.classList.toggle("sp-on", open);
    if (!open) { btn.focus(); return; }
    load().then(function () {
      if (!board) board = window.SatyaBoard.create(panel.querySelector(".sp-board"), { page: { w: 800, h: 1100 }, paper: "grid" });
      board.focus();
    }, function () { panel.querySelector(".sp-board").textContent = "The scratchpad could not load. Check your internet connection and try again."; loading = null; });
  }
  btn.addEventListener("click", function () { toggle(); });
  panel.querySelector(".sp-close").addEventListener("click", function () { toggle(false); });
  panel.querySelector(".sp-wide").addEventListener("click", function (e) {
    wide = !wide; panel.classList.toggle("sp-wider", wide); e.target.textContent = wide ? "Narrower" : "Wider";
  });
  panel.addEventListener("keydown", function (e) { if (e.key === "Escape") toggle(false); });

  function mount() { document.body.appendChild(btn); document.body.appendChild(panel); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  window.SatyaScratchpad = { open: function () { toggle(true); }, close: function () { toggle(false); } };
})();
