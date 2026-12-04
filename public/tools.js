/* Satya Academy: Math Tools menu and hub page.
   The list of tools lives in /data/math-tools.json. Edit that file to add a tool or a subject.
   This script (1) adds a "Math Tools" dropdown to the homepage menu and (2) fills the /tools/ page. */
(function () {
  "use strict";
  var DATA_URL = "/data/math-tools.json";

  function h(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") node.textContent = attrs[k]; else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }
  function liveSubjects(data) {
    return (data.subjects || []).map(function (s) {
      return { id: s.id, name: s.name, tools: (s.tools || []).filter(function (t) { return t && t.name && t.url && !t.soon; }) };
    }).filter(function (s) { return s.tools.length; });
  }

  var CSS = [
    ".mt-menu{display:inline-block;position:relative}",
    "header.nav .mt-btn{font:inherit;font-weight:500;color:var(--chalk,#fff);background:none;border:0;cursor:pointer;margin-left:.25rem;padding:.4rem .8rem;border-radius:8px;transition:background .2s,color .2s}",
    "header.nav .mt-btn:hover,header.nav .mt-btn[aria-expanded=true]{background:var(--pencil,#e8531d);color:#fff}",
    "header.nav .mt-btn .mt-caret{display:inline-block;margin-left:.3rem;font-size:.75em;transition:transform .2s}",
    "header.nav .mt-btn[aria-expanded=true] .mt-caret{transform:rotate(180deg)}",
    ".mt-panel{position:absolute;z-index:1000;box-sizing:border-box;background:var(--surface,#fff);color:var(--text,#0c1d3a);border:1px solid var(--line,#d3deee);border-radius:16px;box-shadow:0 18px 40px rgba(7,27,54,.28);padding:1.1rem 1.25rem 1rem;font:400 1rem/1.4 Figtree,system-ui,sans-serif}",
    ".mt-panel[hidden]{display:none}",
    ".mt-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:1rem 1.5rem}",
    ".mt-panel h3{font:700 .95rem/1.2 'Bricolage Grotesque',Georgia,sans-serif;margin:0 0 .35rem;color:var(--muted,#4a5d7a);letter-spacing:0}",
    ".mt-panel ul{list-style:none;margin:0;padding:0}",
    "header.nav .mt-panel a,.mt-panel a{display:block;margin:0;padding:.4rem .55rem;border-radius:8px;color:var(--text,#0c1d3a);font-weight:500;text-decoration:none}",
    "header.nav .mt-panel a:hover,header.nav .mt-panel a:focus-visible{background:var(--pencil,#e8531d);color:#fff}",
    "header.nav .mt-panel a.mt-all{margin-top:.9rem;padding-top:.7rem;border-top:1px solid var(--line,#d3deee);border-radius:0 0 8px 8px;color:var(--link,#0f47a1);font-weight:600}",
    "header.nav .mt-panel a.mt-all:hover{color:#fff}",
    "@media(max-width:640px){.mt-menu{display:block}header.nav .mt-btn{padding:.35rem .55rem;font-size:.92rem;margin-left:0}}"
  ].join("\n");

  function buildMenu(subjects) {
    var nav = document.querySelector("header.nav nav");
    if (!nav || document.querySelector(".mt-menu")) return;
    var header = nav.closest("header");
    var host = header.parentNode;
    document.head.appendChild(h("style", { text: CSS }));

    var btn = h("button", { type: "button", "class": "mt-btn", "aria-expanded": "false", "aria-controls": "mt-panel" },
      [document.createTextNode("Math Tools"), h("span", { "class": "mt-caret", "aria-hidden": "true", text: "▾" })]);
    var wrap = h("div", { "class": "mt-menu" }, [btn]);

    var cols = h("div", { "class": "mt-cols" }, subjects.map(function (s) {
      return h("div", { role: "group", "aria-label": s.name }, [
        h("h3", { text: s.name }),
        h("ul", {}, s.tools.map(function (t) {
          return h("li", {}, [h("a", { href: t.url, text: t.name })]);
        }))
      ]);
    }));
    var panel = h("div", { id: "mt-panel", "class": "mt-panel", "role": "region", "aria-label": "Math Tools", "hidden": "" },
      [cols, h("a", { "class": "mt-all", "href": "/tools/", "text": "See all math tools ✎" })]);

    /* Insert after "Subjects" if present, otherwise at the start of the menu. */
    var anchor = nav.querySelector('a[href="#subjects"]');
    if (anchor && anchor.nextSibling) nav.insertBefore(wrap, anchor.nextSibling);
    else if (anchor) nav.appendChild(wrap); else nav.insertBefore(wrap, nav.firstChild);
    /* The panel sits next to the header (not inside it) so the header's clipping cannot cut it off. */
    host.insertBefore(panel, header.nextSibling);
    if (getComputedStyle(host).position === "static") host.style.position = "relative";

    function place() {
      var hr = host.getBoundingClientRect(), br = btn.getBoundingClientRect(), hd = header.getBoundingClientRect();
      var narrow = window.innerWidth <= 640, gutter = 12;
      panel.style.top = Math.round(hd.bottom - hr.top + 6) + "px";
      if (narrow) { panel.style.left = gutter + "px"; panel.style.right = gutter + "px"; panel.style.width = "auto"; return; }
      var w = Math.min(760, hr.width - gutter * 2);
      var left = br.left - hr.left;
      if (left + w > hr.width - gutter) left = hr.width - gutter - w;
      panel.style.width = w + "px"; panel.style.right = "auto";
      panel.style.left = Math.max(gutter, Math.round(left)) + "px";
    }
    function open() { panel.hidden = false; btn.setAttribute("aria-expanded", "true"); place(); }
    function close(refocus) { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); if (refocus) btn.focus(); }
    btn.addEventListener("click", function () { panel.hidden ? open() : close(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) close(true); });
    document.addEventListener("click", function (e) { if (!panel.hidden && !panel.contains(e.target) && !wrap.contains(e.target)) close(false); });
    panel.addEventListener("focusout", function (e) { if (!panel.hidden && e.relatedTarget && !panel.contains(e.relatedTarget) && e.relatedTarget !== btn) close(false); });
    window.addEventListener("resize", function () { if (!panel.hidden) place(); });
  }

  function buildHub(data) {
    var root = document.getElementById("tools-hub");
    if (!root) return;
    root.textContent = "";
    var any = false;
    (data.subjects || []).forEach(function (s) {
      var tools = (s.tools || []).filter(function (t) { return t && t.name; });
      if (!tools.length) return;
      any = true;
      var grid = h("div", { "class": "tool-grid" }, tools.map(function (t) {
        var inner = [h("h3", { text: t.name }), t.description ? h("p", { text: t.description }) : null];
        if (t.soon || !t.url) return h("div", { "class": "tool-card soon" }, inner.concat([h("span", { "class": "tool-link", text: "Coming soon" })]));
        return h("a", { "class": "tool-card", href: t.url }, inner.concat([h("span", { "class": "tool-link", text: "Open tool →" })]));
      }));
      root.appendChild(h("section", { "aria-labelledby": "sub-" + s.id }, [h("h2", { id: "sub-" + s.id, text: s.name }), grid]));
    });
    if (!any) root.appendChild(h("p", { text: "Tools are coming soon." }));
  }

  fetch(DATA_URL, { credentials: "same-origin" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) { buildMenu(liveSubjects(data)); buildHub(data); })
    .catch(function () { /* If the list cannot load, the page keeps working without the dropdown. */ });
})();
