// Counts a browser once a day for Admin → KPIs. Sends no personal data: only "new today" and whether it is new this month.
(function () {
  if (navigator.webdriver) return;
  try {
    var day = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10), last = localStorage.getItem("sa-visit") || "";
    if (last === day) return;
    fetch("/api/visit", { method: "POST", credentials: "same-origin", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ monthNew: last.slice(0, 7) !== day.slice(0, 7) }) })
      .then(function (r) { if (r.ok) localStorage.setItem("sa-visit", day); }).catch(function () {});
  } catch (e) { /* storage off: not counted, so nobody is counted again and again */ }
})();
