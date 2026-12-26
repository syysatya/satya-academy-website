// Site switches the server reports (GET /api/features). Interactive lesson sheets are on only where
// LEARN_SHEETS = "on" (the test site for now, see docs/SHEETS.md). Until the answer comes back the sheet
// buttons stay hidden, so the live site never shows them, even for a moment.
(function () {
  var me = document.currentScript, needs = me && me.getAttribute("data-needs");
  var style = document.createElement("style");
  style.textContent = '[data-add="sheet"],[data-add="ws"],[data-go="sheetmaker"],[data-go="wslib"],[data-sheets]{display:none!important}' + (needs === "sheets" ? "body{visibility:hidden}" : "");
  document.head.appendChild(style);
  fetch("/api/features", { credentials: "same-origin" })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .catch(function () { return {}; })
    .then(function (f) {
      window.SA_FEATURES = f || {};
      if (f && f.sheets) { style.remove(); return; }
      if (needs !== "sheets") return;
      var show = function () {
        document.body.innerHTML = '<main style="max-width:32rem;margin:4rem auto;padding:1rem;font-family:system-ui,sans-serif;text-align:center"><h1 style="font-size:1.3rem">Not available yet</h1><p>This page is not switched on for this site yet.</p><p><a href="/">Back to home</a></p></main>';
        document.body.style.visibility = "visible";
      };
      if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
    });
})();
