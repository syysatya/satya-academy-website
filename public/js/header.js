/* Satya Academy shared header utilities (Phase 1: foundation).

   This file is loaded with "defer" on every page but DOES NOTHING by itself:
   - it adds no event listeners and changes no element until a page calls one of its functions;
   - it defines one global, window.SAHeader, and no other names (app.js already owns
     applyTheme, currentTheme, toggleTheme and $; they are left alone);
   - it reads and writes the same localStorage key as today, "sa-theme", with the same values
     ("light" | "dark", or nothing = follow the device).

   Each page family switches to these utilities in its own migration phase, and removes its old
   theme and menu code at the same time, so there is never more than one listener for anything.

   Usage (later phases):
     SAHeader.bindThemeToggle(document.querySelector("#theme-btn"));
     SAHeader.initMobileNav(document.querySelector(".sa-header__menu-btn"), document.querySelector("#sa-nav"));
     SAHeader.initDropdown(document.querySelector(".mt-btn"), document.querySelector("#mt-panel"));
     document.addEventListener("sa:themechange", (e) => redraw(e.detail.theme));  */
(function () {
  "use strict";
  if (window.SAHeader) return; // loaded twice: keep the first copy

  var THEME_KEY = "sa-theme";
  var root = document.documentElement;
  var openItems = [];          // menus and dropdowns that are currently open
  var keyListenerAdded = false;
  var clickListenerAdded = false;

  // ---------- Theme ----------
  function getStoredTheme() {
    try {
      var t = localStorage.getItem(THEME_KEY);
      return t === "light" || t === "dark" ? t : null;
    } catch (e) { return null; } // storage blocked (private mode, embedded preview)
  }
  function systemTheme() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  // The theme in effect now: the attribute if set, otherwise the device setting.
  function getTheme() {
    var set = root.getAttribute("data-theme");
    return set === "light" || set === "dark" ? set : systemTheme();
  }
  // Same rule as app.js applyTheme(): "light"/"dark" sets the attribute, anything else removes it.
  function applyTheme(theme) {
    if (theme === "light" || theme === "dark") root.setAttribute("data-theme", theme);
    else root.removeAttribute("data-theme");
    try {
      document.dispatchEvent(new CustomEvent("sa:themechange", { detail: { theme: getTheme() } }));
    } catch (e) { /* very old browser */ }
  }
  function setTheme(theme) {
    try {
      if (theme === "light" || theme === "dark") localStorage.setItem(THEME_KEY, theme);
      else localStorage.removeItem(THEME_KEY);
    } catch (e) { /* storage blocked: still apply for this page */ }
    applyTheme(theme);
  }
  function toggleTheme() {
    var next = getTheme() === "dark" ? "light" : "dark";
    setTheme(next);
    return next;
  }
  // Wires a button to toggle the theme. Safe to call twice on the same button.
  function bindThemeToggle(button, options) {
    if (!button || button.dataset.saThemeBound === "1") return;
    button.dataset.saThemeBound = "1";
    var onChange = options && typeof options.onChange === "function" ? options.onChange : null;
    function label() {
      var t = getTheme();
      button.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
      button.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
    }
    label();
    button.addEventListener("click", function () {
      var t = toggleTheme();
      label();
      if (onChange) onChange(t);
    });
  }

  // ---------- Shared open/close behaviour ----------
  function ensureGlobalListeners() {
    if (!keyListenerAdded) {
      keyListenerAdded = true;
      document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape" || !openItems.length) return;
        var last = openItems[openItems.length - 1];
        last.close(true);
      });
    }
    if (!clickListenerAdded) {
      clickListenerAdded = true;
      document.addEventListener("click", function (event) {
        openItems.slice().forEach(function (item) {
          if (!item.button.contains(event.target) && !item.panel.contains(event.target)) item.close(false);
        });
      });
    }
  }
  function makeDisclosure(button, panel, opts) {
    if (!button || !panel) return null;
    if (button.dataset.saBound === "1") return button._saDisclosure || null;
    button.dataset.saBound = "1";
    if (!panel.id) panel.id = "sa-panel-" + Math.random().toString(36).slice(2, 8);
    button.setAttribute("aria-controls", panel.id);
    button.setAttribute("aria-expanded", "false");
    panel.hidden = true;

    var item = {
      button: button,
      panel: panel,
      isOpen: function () { return !panel.hidden; },
      open: function () {
        if (!panel.hidden) return;
        panel.hidden = false;
        button.setAttribute("aria-expanded", "true");
        openItems.push(item);
        if (opts.onOpen) opts.onOpen(item);
      },
      close: function (refocus) {
        if (panel.hidden) return;
        panel.hidden = true;
        button.setAttribute("aria-expanded", "false");
        openItems = openItems.filter(function (x) { return x !== item; });
        if (refocus) button.focus();
        if (opts.onClose) opts.onClose(item);
      },
      toggle: function () { if (panel.hidden) item.open(); else item.close(false); }
    };
    button._saDisclosure = item;
    button.addEventListener("click", function (event) { event.stopPropagation(); item.toggle(); });
    ensureGlobalListeners();
    return item;
  }
  function focusables(panel) {
    return Array.prototype.slice.call(panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'));
  }

  // ---------- Mobile navigation ----------
  // A menu button that shows and hides the main navigation on narrow screens.
  // The panel closes when a link inside it is chosen, on Escape, on a click outside,
  // and when the window becomes wider than the breakpoint (default 768 px).
  function initMobileNav(button, panel, options) {
    var breakpoint = (options && options.breakpoint) || 768;
    var item = makeDisclosure(button, panel, {});
    if (!item || panel.dataset.saNavBound === "1") return item;
    panel.dataset.saNavBound = "1";
    panel.addEventListener("click", function (event) {
      if (event.target.closest && event.target.closest("a[href]")) item.close(false);
    });
    if (window.matchMedia) {
      var mq = window.matchMedia("(min-width: " + (breakpoint + 1) + "px)");
      var onWide = function (e) { if (e.matches) item.close(false); };
      if (mq.addEventListener) mq.addEventListener("change", onWide); else if (mq.addListener) mq.addListener(onWide);
    }
    return item;
  }

  // ---------- Dropdown ----------
  // A button that opens a panel of links (for example the Math Tools menu).
  // Down arrow on the button opens it and moves to the first link; Up/Down move between links;
  // Escape closes it and returns focus to the button.
  function initDropdown(button, panel) {
    var item = makeDisclosure(button, panel, {});
    if (!item || panel.dataset.saDropBound === "1") return item;
    panel.dataset.saDropBound = "1";
    button.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        item.open();
        var f = focusables(panel);
        if (f[0]) f[0].focus();
      }
    });
    panel.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      var f = focusables(panel);
      var i = f.indexOf(document.activeElement);
      if (i < 0) return;
      event.preventDefault();
      var next = event.key === "ArrowDown" ? Math.min(i + 1, f.length - 1) : Math.max(i - 1, 0);
      f[next].focus();
    });
    return item;
  }

  function closeAll() { openItems.slice().forEach(function (item) { item.close(false); }); }

  window.SAHeader = Object.freeze({
    THEME_KEY: THEME_KEY,
    getStoredTheme: getStoredTheme,
    getTheme: getTheme,
    applyTheme: applyTheme,
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    bindThemeToggle: bindThemeToggle,
    initMobileNav: initMobileNav,
    initDropdown: initDropdown,
    closeAll: closeAll
  });
})();
