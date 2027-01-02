// The way back to your own dashboard from Math Tools, the quiz builder and the main site. Loaded by tools.js and quiz.html.
//   Visitors who never logged in on this device cause no request (the "sa-in" note is set by app.js on the dashboards).
(function () {
  try { if (window.self !== window.top) return; } catch (e) { return; } // inside the student portal its own menu is above
  function store(s, k, v) { try { if (v === undefined) return window[s].getItem(k); if (v === null) window[s].removeItem(k); else window[s].setItem(k, v); } catch (e) { /* private mode */ } return null; }
  var HOME = /^\/(learn|portal|teach|teacher|parent)\/?$/, q = function (s) { return document.querySelector(s); };
  // The dashboard you came from wins: the admin may be in the teaching view.
  try { var r = new URL(document.referrer); if (r.origin === location.origin && HOME.test(r.pathname)) { store("sessionStorage", "sa-from", r.pathname.replace(/\/$/, "")); store("localStorage", "sa-in", "1"); } } catch (e) { /* opened directly */ }
  function link(el, href, text) { if (!el) return; if (el.__was === undefined) el.__was = [el.getAttribute("href"), el.textContent]; el.setAttribute("href", href); if (text) el.textContent = text; }
  function paint(home) {
    link(q(".sa-bar .sa-in>a"), home, "← My dashboard");
    var login = q('.sa-bar nav a[href="/login"]'); if (login) login.hidden = true;
    var back = q(".gs-back"); if (back) { back.href = home; back.setAttribute("aria-label", "Back to my dashboard"); var s = back.querySelector("span"); if (s) s.textContent = "Dashboard"; }
    if (q("#portalbtn")) { link(q("#portalbtn"), home, "My dashboard"); q(".topbar .brand").href = home; }
    link(q("a.nav-login"), home, "My dashboard");
  }
  function start() {
    if (store("localStorage", "sa-in") !== "1") return;
    var known = store("sessionStorage", "sa-home"); if (known && HOME.test(known)) paint(known);
    fetch("/api/home", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d) return;
      if (!d.homes.length) { store("localStorage", "sa-in", null); store("sessionStorage", "sa-from", null); store("sessionStorage", "sa-home", null); if (known) location.reload(); return; } // logged out since
      var from = store("sessionStorage", "sa-from"), home = d.homes.indexOf(from) >= 0 ? from : d.homes[0];
      store("sessionStorage", "sa-home", home); paint(home);
    }).catch(function () { /* offline: the normal links stay */ });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
