/* Satya Academy: Math Tools menu, the /tools/ hub, the subject pages and the "Related tools" box under each tool.
   The list of tools lives in /data/math-tools.json. Edit that file to add a tool or a subject.
   It adds the "Explore" and "Graphing" dropdowns to the homepage menu and fills the hub, subject pages and related-tools boxes. */
// The links back to your own dashboard (dash-nav.js).
(function () { var s = document.createElement("script"); s.src = "/dash-nav.js"; document.head.appendChild(s); })();
// Inside the student portal (in a frame), hide the tools' own top bar and footer: the portal's menu is above.
(function () {
  try {
    if (window.self !== window.top) {
      document.documentElement.classList.add("sa-framed");
      var st = document.createElement("style");
      st.textContent = ".sa-framed .sa-bar,.sa-framed .sa-foot{display:none!important}";
      document.head.appendChild(st);
    }
  } catch (e) { /* framed by another site: leave as is */ }
})();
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
  /* Small visual previews for each tool (also used by the homepage tool cards). Keyed by the end of the tool URL. */
  var A = 'stroke="#ffb38a" stroke-width="1.2" fill="none" opacity=".55"';
  var L = 'stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"';
  var THUMBS = {
    "fraction-calculator": '<circle cx="20" cy="20" r="12" ' + L + '/><path d="M20 20V8A12 12 0 1 1 8 20Z" fill="#e8531d"/>',
    "quadratic-solver": '<path d="M4 30H36M20 4V36" ' + A + '/><path d="M7 8Q20 46 33 8" ' + L + '/><circle cx="11.5" cy="22" r="2.2" fill="#e8531d"/><circle cx="28.5" cy="22" r="2.2" fill="#e8531d"/>',
    "graphing-calculator": '<path d="M4 20H36M20 4V36" ' + A + '/><path d="M4 20C9 6 13 6 17 20S27 34 32 20 36 12 36 12" ' + L + '/>',
    "3d-graphing-calculator": '<path d="M20 21V5M20 21L5 32M20 21L35 32" ' + A + '/><path d="M6 17Q20 38 34 17" ' + L + '/><ellipse cx="20" cy="17" rx="14" ry="5" stroke="#e8531d" stroke-width="2.2" fill="none"/>',
    "satya-calculator": '<rect x="10" y="4" width="20" height="32" rx="4" ' + L + '/><rect x="14" y="8" width="12" height="9" rx="1.5" fill="#e8531d"/><path d="M15 22H15.1M20 22H20.1M25 22H25.1M15 26.5H15.1M20 26.5H20.1M25 26.5H25.1M15 31H15.1M20 31H20.1M25 31H25.1" ' + L + '/>',
    "whiteboard": '<rect x="6" y="8" width="28" height="19" rx="3" ' + L + '/><path d="M15 33L17 27M25 33L23 27" ' + L + '/><path d="M11 21Q15 11 19 18T28 14" stroke="#e8531d" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    "mind-map": '<path d="M20 20L9 10M20 20L31 10M20 20L9 31M20 20L31 31" ' + L + '/><circle cx="20" cy="20" r="5" fill="#e8531d"/><circle cx="9" cy="10" r="3" fill="#fff"/><circle cx="31" cy="10" r="3" fill="#fff"/><circle cx="9" cy="31" r="3" fill="#fff"/><circle cx="31" cy="31" r="3" fill="#fff"/>',
    "volumes": '<path d="M9 14Q20 20 31 8M9 26Q20 20 31 32" ' + L + '/><ellipse cx="9" cy="20" rx="2.5" ry="6" ' + L + '/><ellipse cx="31" cy="20" rx="4" ry="12" stroke="#e8531d" stroke-width="2.2" fill="none"/>',
    "conic-sections": '<ellipse cx="20" cy="20" rx="15" ry="9" ' + L + '/><circle cx="12" cy="20" r="2" fill="#e8531d"/><circle cx="28" cy="20" r="2" fill="#e8531d"/>',
    "unit-circle": '<path d="M4 20H36M20 4V36" ' + A + '/><circle cx="20" cy="20" r="12" ' + L + '/><path d="M20 20L29 12" stroke="#e8531d" stroke-width="2.4" stroke-linecap="round"/><circle cx="29" cy="12" r="2.3" fill="#e8531d"/>',
    "curve-analysis": '<path d="M5 30C11 4 17 6 20 20S29 36 35 8" ' + L + '/><circle cx="13.5" cy="11" r="2.2" fill="#e8531d"/><circle cx="27" cy="29" r="2.2" fill="#e8531d"/>',
    "limits": '<path d="M5 31Q15 29 20 18T35 7" ' + L + '/><circle cx="20" cy="18" r="2.8" fill="#0b2a55" stroke="#e8531d" stroke-width="2"/><path d="M20 22V34" stroke="#ffb38a" stroke-dasharray="2 2"/>',
    "slope-fields": [8, 20, 32].map(function (x) { return [8, 20, 32].map(function (y) { var k = (x - 20) / 18 - (y - 20) / 30; return '<path d="M' + (x - 4) + " " + (y + 4 * k) + "L" + (x + 4) + " " + (y - 4 * k) + '" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'; }).join(""); }).join("") + '<path d="M4 30Q20 26 36 10" stroke="#e8531d" stroke-width="2.2" fill="none"/>'
  };
  function thumb(url) {
    var key = String(url || "").replace(/\/$/, "").split("/").pop();
    var body = THUMBS[key] || '<path d="M8 30L16 18L23 24L32 10" ' + L + '/>';
    var el = document.createElement("span");
    el.className = "mt-thumb"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="10" fill="#0b2a55"/>' + body + "</svg>";
    return el;
  }
  window.SA_TOOL_THUMB = thumb;
  document.querySelectorAll("a.math-tool-card").forEach(function (card) {
    if (card.querySelector(".mt-thumb")) return;
    var t = thumb(card.getAttribute("href")); t.classList.add("card-thumb"); card.insertBefore(t, card.firstChild);
  });
  /* Extra dropdowns beside Explore ("menus" in the list). Their tools are left out of the Explore dropdown. */
  function extraMenus(data) {
    var live = {};
    liveSubjects(data).forEach(function (s) { s.tools.forEach(function (t) { live[t.id] = t; }); });
    return (data.menus || []).map(function (m) {
      return { id: m.id, name: m.name, tools: (m.tools || []).map(function (id) { return live[id]; }).filter(Boolean) };
    }).filter(function (m) { return m.tools.length; });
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
    ".mt-link{display:flex!important;align-items:center;gap:.6rem}.mt-thumb{flex:none;display:inline-flex;transition:transform .15s}.mt-thumb svg{display:block;border-radius:10px}.mt-link:hover .mt-thumb{transform:scale(1.08)}",
    ".mt-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:1rem 1.5rem}",
    ".mt-panel h3{font:700 .95rem/1.2 'Bricolage Grotesque',Georgia,sans-serif;margin:0 0 .35rem;color:var(--muted,#4a5d7a);letter-spacing:0}",
    ".mt-lead{margin:0 0 .8rem;color:var(--muted,#4a5d7a);font-size:.95rem}",
    ".mt-panel ul{list-style:none;margin:0;padding:0}",
    "header.nav .mt-panel a,.mt-panel a{display:block;margin:0;padding:.4rem .55rem;border-radius:8px;color:var(--text,#0c1d3a);font-weight:500;text-decoration:none}",
    "header.nav .mt-panel a:hover,header.nav .mt-panel a:focus-visible{background:var(--pencil,#e8531d);color:#fff}",
    "header.nav .mt-panel a.mt-all{margin-top:.9rem;padding-top:.7rem;border-top:1px solid var(--line,#d3deee);border-radius:0 0 8px 8px;color:var(--link,#0f47a1);font-weight:600}",
    "header.nav .mt-panel a.mt-all:hover{color:#fff}",
    "@media(max-width:640px){.mt-menu{display:block}header.nav .mt-btn{padding:.35rem .55rem;font-size:.92rem;margin-left:0}}"
  ].join("\n");

  function toolList(tools) {
    return h("ul", {}, tools.map(function (t) {
      return h("li", {}, [h("a", { href: t.url, "class": "mt-link" }, [thumb(t.url), h("span", { text: t.name })])]);
    }));
  }
  function buildMenus(data) {
    var nav = document.querySelector("header.nav nav");
    if (!nav || document.querySelector(".mt-menu")) return;
    var header = nav.closest("header");
    var host = header.parentNode;
    document.head.appendChild(h("style", { text: CSS }));

    if (getComputedStyle(host).position === "static") host.style.position = "relative";

    var menus = extraMenus(data), moved = {};
    menus.forEach(function (m) { m.tools.forEach(function (t) { moved[t.id] = true; }); });
    var subjects = liveSubjects(data).map(function (s) {
      return { name: s.name, tools: s.tools.filter(function (t) { return !moved[t.id]; }) };
    }).filter(function (s) { return s.tools.length; });

    /* Insert after "Subjects" if present, otherwise at the start of the menu. */
    var anchor = nav.querySelector('[data-mt-after]') || nav.querySelector('a[href="#subjects"]');
    var before = anchor ? anchor.nextSibling : nav.firstChild;
    var cols = h("div", { "class": "mt-cols" }, subjects.map(function (s) {
      return h("div", { role: "group", "aria-label": s.name }, [h("h3", { text: s.name }), toolList(s.tools)]);
    }));
    dropdown(nav, header, host, before, "mt-panel", "Explore", 760, [h("p", { "class": "mt-lead", text: "Small interactive tools, one idea at a time" }), cols, h("a", { "class": "mt-all", "href": "/tools/", "text": "See all tools →" })]);
    menus.forEach(function (m) { dropdown(nav, header, host, before, "mt-panel-" + m.id, m.name, 320, [toolList(m.tools)]); });
  }

  function dropdown(nav, header, host, before, id, name, maxWidth, content) {
    var btn = h("button", { type: "button", "class": "mt-btn", "aria-expanded": "false", "aria-controls": id },
      [document.createTextNode(name), h("span", { "class": "mt-caret", "aria-hidden": "true", text: "▾" })]);
    var wrap = h("div", { "class": "mt-menu" }, [btn]);
    var panel = h("div", { id: id, "class": "mt-panel", "role": "region", "aria-label": name, "hidden": "" }, content);
    nav.insertBefore(wrap, before);
    /* The panel sits next to the header (not inside it) so the header's clipping cannot cut it off. */
    host.insertBefore(panel, header.nextSibling);

    function place() {
      var hr = host.getBoundingClientRect(), br = btn.getBoundingClientRect(), hd = header.getBoundingClientRect();
      var narrow = window.innerWidth <= 640, gutter = 12;
      panel.style.top = Math.round(hd.bottom - hr.top + 6) + "px";
      if (narrow) { panel.style.left = gutter + "px"; panel.style.right = gutter + "px"; panel.style.width = "auto"; return; }
      var w = Math.min(maxWidth, hr.width - gutter * 2);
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


  /* ---------- Small pictures for cards and subjects (drawn in a 160 × 90 box) ---------- */
  var S = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  function poly(fn, x0, x1, extra) {
    var p = [];
    for (var i = 0; i <= 48; i++) { var x = x0 + (x1 - x0) * i / 48; p.push(x.toFixed(1) + "," + fn(x).toFixed(1)); }
    return '<polyline points="' + p.join(" ") + '" ' + S + (extra || "") + "/>";
  }
  function dot(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 4) + '" fill="currentColor"/>'; }
  var AXES = '<path d="M12 70H148M24 8V82" stroke="currentColor" stroke-width="1.5" opacity=".35"/>';
  function slopes() {
    var s = "";
    for (var i = 0; i < 7; i++) for (var j = 0; j < 4; j++) {
      var x = 22 + 19 * i, y = 14 + 20 * j, a = Math.atan((x - 80) / 60 + (45 - y) / 40), dx = 7 * Math.cos(a), dy = -7 * Math.sin(a);
      s += '<line x1="' + (x - dx).toFixed(1) + '" y1="' + (y - dy).toFixed(1) + '" x2="' + (x + dx).toFixed(1) + '" y2="' + (y + dy).toFixed(1) + '" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>';
    }
    return s + poly(function (x) { return 76 - 0.0045 * Math.pow(x - 14, 2); }, 14, 140);
  }
  var ART = {
    fraction: '<rect x="22" y="20" width="116" height="18" rx="3" ' + S + '/><rect x="22" y="20" width="58" height="18" rx="3" fill="currentColor" opacity=".5"/><path d="M80 20V38" ' + S + '/>' +
      '<rect x="22" y="52" width="116" height="18" rx="3" ' + S + '/><rect x="22" y="52" width="38.7" height="18" rx="3" fill="currentColor" opacity=".5"/><path d="M60.7 52V70M99.3 52V70" ' + S + '/>',
    parabola: '<path d="M12 60H148M80 8V82" stroke="currentColor" stroke-width="1.5" opacity=".35"/>' + poly(function (x) { return 70 - 0.0329 * Math.pow(x - 80, 2); }, 38, 122) + dot(62.6, 60) + dot(97.4, 60) + dot(80, 70, 3),
    cone: '<path d="M50 8L110 82M110 8L50 82" ' + S + '/><ellipse cx="80" cy="8" rx="30" ry="4" ' + S + ' opacity=".5"/><ellipse cx="80" cy="82" rx="30" ry="4" ' + S + ' opacity=".5"/><ellipse cx="80" cy="30" rx="14" ry="4.5" transform="rotate(-14 80 30)" fill="currentColor" opacity=".55"/>',
    circle: '<path d="M30 45H130M80 6V84" stroke="currentColor" stroke-width="1.5" opacity=".35"/><circle cx="80" cy="45" r="33" ' + S + '/><path d="M80 45L105.3 23.8" ' + S + '/><path d="M105.3 23.8V45" stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 4"/>' + dot(105.3, 23.8),
    curve: AXES + poly(function (x) { return 45 - 24 * Math.sin(2 * Math.PI * (x - 14) / 90); }, 14, 146) + dot(36.5, 21) + dot(81.5, 69) + dot(126.5, 21),
    slope: slopes(),
    arithmetic: '<rect x="20" y="16" width="12" height="60" rx="2" ' + S + '/><rect x="38" y="16" width="12" height="60" rx="2" ' + S + '/><rect x="62" y="40" width="12" height="12" rx="2" fill="currentColor" opacity=".55"/><rect x="62" y="58" width="12" height="12" rx="2" fill="currentColor" opacity=".55"/><rect x="80" y="58" width="12" height="12" rx="2" fill="currentColor" opacity=".55"/><path d="M110 46H140M125 31V61" ' + S + '/>',
    algebra: AXES + '<path d="M18 78L142 14" ' + S + '/>' + dot(80, 46) + '<path d="M80 46H112V30" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>',
    functions: AXES + poly(function (x) { return 70 - 4 * Math.exp((x - 24) / 30); }, 24, 102) + poly(function (x) { return 70 - 30 * Math.log((x - 20) / 4) / Math.log(12); }, 24, 146, ' opacity=".55"'),
    geometry: '<path d="M30 76L128 76L92 14Z" ' + S + '/><circle cx="79" cy="51" r="47" stroke="currentColor" stroke-width="2" fill="none" opacity=".35"/>' + dot(30, 76) + dot(128, 76) + dot(92, 14),
    trigonometry: '<path d="M12 45H148" stroke="currentColor" stroke-width="1.5" opacity=".35"/>' + poly(function (x) { return 45 - 28 * Math.sin(2 * Math.PI * (x - 14) / 66); }, 14, 146) + poly(function (x) { return 45 - 28 * Math.cos(2 * Math.PI * (x - 14) / 66); }, 14, 146, ' opacity=".45"'),
    calculus: (function () { var s = AXES; for (var i = 0; i < 6; i++) { var x = 30 + i * 18, y = 70 - (8 + 0.006 * Math.pow(x + 9 - 24, 2)); s += '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="18" height="' + (70 - y).toFixed(1) + '" fill="currentColor" opacity=".3" stroke="currentColor" stroke-width="1.5"/>'; } return s + poly(function (x) { return 70 - (8 + 0.006 * Math.pow(x - 24, 2)); }, 24, 146); })(),
    "differential-equations": slopes(),
    statistics: (function () { var s = '<path d="M12 78H148" stroke="currentColor" stroke-width="1.5" opacity=".35"/>'; for (var i = 0; i < 9; i++) { var x = 26 + i * 12, hgt = 58 * Math.exp(-Math.pow((x + 6 - 80) / 26, 2) / 2); s += '<rect x="' + x + '" y="' + (78 - hgt).toFixed(1) + '" width="11" height="' + hgt.toFixed(1) + '" fill="currentColor" opacity=".3"/>'; } return s + poly(function (x) { return 78 - 60 * Math.exp(-Math.pow((x - 80) / 26, 2) / 2); }, 14, 146); })(),
    "linear-algebra": '<path d="M30 74L66 74L94 34L58 34Z" fill="currentColor" opacity=".18"/><path d="M30 74H130M30 74V8" stroke="currentColor" stroke-width="1.5" opacity=".35"/><path d="M30 74L66 74M30 74L58 34" ' + S + '/><path d="M60 70l6 4-6 4M50 36l8-2-1 8" ' + S + '/>',
    discrete: (function () { var s = ""; for (var r = 0; r < 5; r++) for (var c = 0; c <= r; c++) s += '<circle cx="' + (80 + (c - r / 2) * 22) + '" cy="' + (12 + r * 17) + '" r="6.5" fill="currentColor" opacity="' + ((c === 0 || c === r) ? ".9" : ".4") + '"/>'; return s; })()
  };
  function artNode(key, color) {
    var span = h("span", { "class": "sa-art", "aria-hidden": "true", style: "--c:" + (color || "#0f47a1") });
    span.innerHTML = '<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid meet">' + (ART[key] || ART.calculus) + "</svg>";
    return span;
  }

  /* ---------- Reading the list ---------- */
  function catalog(data) {
    var lv = {}, ty = {}, all = [];
    (data.levels || []).forEach(function (l) { lv[l.id] = l.name; });
    (data.types || []).forEach(function (t) { ty[t.id] = t.name; });
    (data.subjects || []).forEach(function (s) {
      (s.tools || []).forEach(function (t) { if (t && t.name) all.push({ t: t, s: s, live: !t.soon && !!t.url }); });
    });
    return { lv: lv, ty: ty, all: all, subjects: data.subjects || [], levels: data.levels || [], types: data.types || [] };
  }
  function tagsNode(c, t, soonTag) {
    var tags = (t.levels || []).map(function (id) { return h("span", { "class": "sa-tag", text: c.lv[id] || id }); });
    if (t.type) tags.push(h("span", { "class": "sa-tag sa-type", text: c.ty[t.type] || t.type }));
    if (soonTag) tags.push(h("span", { "class": "sa-tag sa-type", text: soonTag }));
    return h("div", { "class": "sa-tags" }, tags);
  }
  function card(c, x) {
    return h("a", { "class": "sa-card", href: x.t.url }, [
      artNode(x.t.icon || x.s.id, x.s.color),
      h("div", { "class": "sa-body" }, [
        h("span", { "class": "sa-subj" }, [h("i", { style: "background:" + (x.s.color || "#0f47a1") }), document.createTextNode(x.s.name)]),
        h("h3", { text: x.t.name }), x.t.description ? h("p", { text: x.t.description }) : null,
        tagsNode(c, x.t), h("span", { "class": "sa-open", text: "Open tool →" })
      ])
    ]);
  }
  function soonList(c, items, showSubject) {
    return h("ul", { "class": "sa-soon" }, items.map(function (x) {
      return h("li", {}, [h("b", { text: x.t.name }), x.t.description ? h("span", { text: x.t.description }) : null, tagsNode(c, x.t, showSubject ? x.s.name : null)]);
    }));
  }
  function subjectTile(c, s) {
    var live = c.all.filter(function (x) { return x.s === s && x.live; }).length, all = c.all.filter(function (x) { return x.s === s; }).length;
    return h("a", { "class": "sa-subject", href: "/tools/" + s.id + "/" }, [artNode(s.id, s.color),
      h("span", {}, [h("b", { text: s.name }), h("small", { text: live ? live + " ready · " + (all - live) + " coming" : (all ? all + " coming soon" : "Coming soon") })])]);
  }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

  /* ---------- /tools/ hub ---------- */
  function buildHub(data) {
    var root = document.getElementById("sa-hub");
    if (!root) return;
    var c = catalog(data), $ = function (id) { return document.getElementById(id); };
    var q = $("sa-q"), fs = $("sa-f-subject"), fl = $("sa-f-level"), ft = $("sa-f-type");
    c.subjects.forEach(function (s) { fs.appendChild(h("option", { value: s.id, text: s.name })); });
    c.levels.forEach(function (l) { fl.appendChild(h("option", { value: l.id, text: l.name })); });
    c.types.forEach(function (t) { ft.appendChild(h("option", { value: t.id, text: t.name + " (" + t.about.toLowerCase() + ")" })); });
    var nLive = c.all.filter(function (x) { return x.live; }).length;
    $("sa-count").textContent = plural(nLive, "tool") + " ready across " + plural(c.subjects.filter(function (s) { return c.all.some(function (x) { return x.s === s && x.live; }); }).length, "subject") + ", with " + (c.all.length - nLive) + " more on the way.";

    var feat = c.all.filter(function (x) { return x.live && x.t.featured; });
    $("sa-featured-grid").replaceChildren.apply($("sa-featured-grid"), feat.map(function (x) { return card(c, x); }));
    $("sa-subject-grid").replaceChildren.apply($("sa-subject-grid"), c.subjects.map(function (s) { return subjectTile(c, s); }));

    var params = new URLSearchParams(location.search);
    q.value = params.get("q") || ""; fs.value = params.get("subject") || ""; fl.value = params.get("level") || ""; ft.value = params.get("type") || "";
    if (fs.selectedIndex < 0) fs.value = ""; if (fl.selectedIndex < 0) fl.value = ""; if (ft.selectedIndex < 0) ft.value = "";

    function matches(x) {
      var words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      var hay = [x.t.name, x.t.description, x.s.name].concat(x.t.topics || [], x.t.courses || []).join(" ").toLowerCase();
      return (!fs.value || x.s.id === fs.value) && (!fl.value || (x.t.levels || []).indexOf(fl.value) >= 0) && (!ft.value || x.t.type === ft.value) &&
        words.every(function (w) { return hay.indexOf(w) >= 0; });
    }
    function render() {
      var filtered = !!(q.value.trim() || fs.value || fl.value || ft.value);
      $("sa-featured").hidden = filtered; $("sa-browse").hidden = filtered; $("sa-clear").hidden = !filtered;
      var hits = c.all.filter(matches), live = hits.filter(function (x) { return x.live; }), soon = hits.filter(function (x) { return !x.live; });
      var out = $("sa-results"); out.textContent = "";
      $("sa-results-title").textContent = filtered ? "Matching tools (" + live.length + ")" : "All ready tools (" + live.length + ")";
      if (!live.length) out.appendChild(h("p", { "class": "sa-empty", text: soon.length ? "No ready tools match yet, but some are on the way: see the list below." : "No tools match. Try other words or clear the filters." }));
      if (live.length) out.appendChild(h("div", { "class": "sa-grid" }, live.map(function (x) { return card(c, x); })));
      $("sa-next").hidden = !soon.length;
      $("sa-next-title").textContent = "Coming next (" + soon.length + ")";
      $("sa-next-d").open = filtered || soon.length <= 6;
      $("sa-next-list").replaceChildren(soonList(c, soon, true));
      var p = new URLSearchParams();
      if (q.value.trim()) p.set("q", q.value.trim()); if (fs.value) p.set("subject", fs.value); if (fl.value) p.set("level", fl.value); if (ft.value) p.set("type", ft.value);
      try { history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : "")); } catch (e) {}
    }
    [q, fs, fl, ft].forEach(function (el) { el.addEventListener(el === q ? "input" : "change", render); });
    $("sa-clear").addEventListener("click", function () { q.value = fs.value = fl.value = ft.value = ""; render(); q.focus(); });
    render();
  }

  /* ---------- /tools/<subject>/ pages ---------- */
  function buildSubject(data) {
    var root = document.getElementById("sa-subject-page");
    if (!root) return;
    var c = catalog(data), id = root.getAttribute("data-subject"), s = c.subjects.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var mine = c.all.filter(function (x) { return x.s === s; }), live = mine.filter(function (x) { return x.live; }), soon = mine.filter(function (x) { return !x.live; });
    var art = document.getElementById("sa-subart"); if (art) art.replaceWith(artNode(s.id, s.color));
    document.getElementById("sa-subcount").textContent = live.length ? plural(live.length, "tool") + " ready, " + soon.length + " coming next." : "The first tools are on the way.";
    var ready = document.getElementById("sa-ready");
    ready.textContent = "";
    ready.appendChild(live.length ? h("div", { "class": "sa-grid sa-big" }, live.map(function (x) { return card(c, x); })) : h("p", { "class": "sa-empty", text: "No tools are ready in this subject yet. The list below shows what is coming." }));
    document.getElementById("sa-next").hidden = !soon.length;
    document.getElementById("sa-next-list").replaceChildren(soonList(c, soon, false));
    document.getElementById("sa-subject-grid").replaceChildren.apply(document.getElementById("sa-subject-grid"), c.subjects.filter(function (x) { return x !== s; }).map(function (x) { return subjectTile(c, x); }));
  }

  /* ---------- "Related tools" under each tool ---------- */
  function buildRelated(data) {
    var root = document.getElementById("sa-related");
    if (!root) return;
    var c = catalog(data), id = root.getAttribute("data-tool"), me = c.all.filter(function (x) { return x.t.id === id; })[0];
    var pick = [], add = function (x) { if (pick.length < 3 && x.live && x !== me && pick.indexOf(x) < 0) pick.push(x); };
    c.all.forEach(function (x) { if (me && x.s === me.s) add(x); });
    c.all.forEach(function (x) { if (x.t.featured) add(x); });
    c.all.forEach(add);
    if (!pick.length) return;
    root.replaceChildren(h("h2", { text: "Related tools" }), h("div", { "class": "sa-grid" }, pick.map(function (x) { return card(c, x); })));
    root.hidden = false;
  }

  function failed() {
    var r = document.getElementById("sa-results") || document.getElementById("sa-ready");
    if (r) r.replaceChildren(h("p", { "class": "sa-empty", text: "The list of tools could not load. Please refresh the page." }));
  }

  fetch(DATA_URL, { credentials: "same-origin" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      buildMenus(data);
      [buildHub, buildSubject, buildRelated].forEach(function (fn) { try { fn(data); } catch (e) { if (window.console) console.error(e); } });
    })
    .catch(failed);
})();
