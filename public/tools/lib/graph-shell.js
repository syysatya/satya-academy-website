/* The frame around the graphing tools: light/dark, Help, Study together and the on-screen maths keyboard.
   Load it in <head> (it sets the colours before the page is drawn). Styles: graph-shell.css. */
(function () {
  "use strict";
  var root = document.documentElement, embed = /[?&]embed=1(&|$)/.test(location.search);
  if (embed) root.classList.add("embed");
  // The page follows the site's sun button (sa-theme). Inside the class board (embed) it follows Settings → Graph there.
  var KEY = embed ? "sa-graph-theme" : "sa-theme", now = "";
  var mq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : { matches: false };
  function dark() { return now ? now === "dark" : mq.matches; }
  function set(t) {
    now = t === "light" || t === "dark" ? t : "";
    root.classList.toggle("gt-light", now === "light"); root.classList.toggle("gt-dark", now === "dark");
    paint();
  }
  function paint() {
    root.classList.toggle("gs-isdark", dark()); root.classList.toggle("gs-islight", !dark());
    var b = document.getElementById("gs-theme"), label = dark() ? "Light mode" : "Dark mode";
    if (b) { b.title = label; b.setAttribute("aria-label", "Switch to " + label.toLowerCase()); }
    [window.graph, window.graph3d].forEach(function (g) { if (g && g.redraw) g.redraw(); });
  }
  function read() { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  set(read());
  addEventListener("storage", function (e) { if (e.key === KEY || e.key === null) set(read()); });
  if (mq.addEventListener) mq.addEventListener("change", paint);

  document.addEventListener("DOMContentLoaded", function () {
    var $ = function (id) { return document.getElementById(id); };
    paint();
    if ($("gs-theme")) $("gs-theme").addEventListener("click", function () {
      var t = dark() ? "light" : "dark"; try { localStorage.setItem(KEY, t); } catch (e) {} set(t);
    });
    // Inside the student portal the way back is the list of tools, not the main site.
    var framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
    var back = document.querySelector(".gs-back");
    if (framed && back) { back.href = "/tools/"; back.setAttribute("aria-label", "Back to all tools"); back.querySelector("span").textContent = "All tools"; }

    var help = $("gs-help");
    if (help) {
      $("gs-helpbtn").addEventListener("click", function () { help.showModal(); });
      $("gs-helpclose").addEventListener("click", function () { help.close(); });
      help.addEventListener("click", function (e) { if (e.target === help) help.close(); });
    }
    var room = $("gs-room"), rb = $("gs-roombtn");
    if (room && rb) {
      var showRoom = function (on) { room.hidden = !on; rb.setAttribute("aria-expanded", String(on)); };
      rb.addEventListener("click", function () { showRoom(room.hidden); });
      if (/[?&]room=/.test(location.search)) showRoom(true);
      // Joining a room, or a message about it, always opens the strip.
      var wasLive = false;
      new MutationObserver(function () {
        var live = !!room.querySelector(".sr-code"), note = room.querySelector(".sr-note");
        if ((live && !wasLive) || (note && note.textContent)) showRoom(true);
        wasLive = live;
      }).observe(room, { childList: true, subtree: true });
    }
    // Leave room for the on-screen maths keyboard so the line being typed stays in view.
    var kb = window.mathVirtualKeyboard;
    if (kb && kb.addEventListener && !embed) {
      var fitKb = function () {
        root.style.setProperty("--kb", (kb.visible ? Math.round(kb.boundingRect.height) : 0) + "px");
        var a = document.activeElement; if (kb.visible && a && a.scrollIntoView) setTimeout(function () { a.scrollIntoView({ block: "nearest" }); }, 60);
      };
      // "visible" can change just after the event, so look again a moment later.
      ["geometrychange", "virtual-keyboard-toggle"].forEach(function (n) { kb.addEventListener(n, function () { fitKb(); setTimeout(fitKb, 150); }); });
    }
  });
})();
