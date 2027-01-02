/* Satya Geometry: the shapes of the class board's geometry box, as plain board strokes (line, poly, ellipse, arrow, pen, text).
   No drawing or page code here, so tests can run it. Units are board units: 40 = 1 cm (the board's ruler), 25 = 1 small square.
     SatyaGeometry.TOOLS[name] -> { g: group, t: title, n: points needed, drag: 2 points by dragging, line: first tap picks a line, h: hint }
     SatyaGeometry.build(name, points, { s: thickness, unit: "cm" | "sq" | "", letters: ["A", ...] | null, line: [[x,y],[x,y]] }) -> strokes
   A dashed line is a "poly" with pr = 1 (drawn open and dashed). */
(function (root) {
  "use strict";
  var CM = 40, SQ = 25, PI = Math.PI;
  var DRAG = "Press and drag to draw it", ANG = "Tap the corner, then a point on each side", LINE = "Tap a line or a side first";
  var TOOLS = {
    "g-point": { g: "lines", t: "Point", n: 1, h: "Tap to place a point" },
    "g-seg": { g: "lines", t: "Segment", n: 2, drag: 1, h: DRAG },
    "g-line": { g: "lines", t: "Line", n: 2, drag: 1, h: DRAG },
    "g-ray": { g: "lines", t: "Ray", n: 2, drag: 1, h: DRAG },
    "g-dash": { g: "lines", t: "Dashed line", n: 2, drag: 1, h: DRAG },
    "g-para": { g: "lines", t: "Parallel", n: 1, line: 1, h: LINE, h2: "Now tap where the parallel line should pass" },
    "g-perp": { g: "lines", t: "Perpendicular", n: 1, line: 1, h: LINE, h2: "Now tap the point it should pass through" },
    "g-mid": { g: "lines", t: "Midpoint", n: 0, line: 1, h: LINE },
    "g-pbis": { g: "lines", t: "Perpendicular bisector", n: 0, line: 1, h: LINE },
    "g-angle": { g: "angles", t: "Draw an angle", n: 3, h: ANG },
    "g-meas": { g: "angles", t: "Measure an angle", n: 3, h: ANG },
    "g-abis": { g: "angles", t: "Angle bisector", n: 3, h: ANG },
    "g-tri": { g: "tri", t: "Any triangle", n: 3, h: "Tap the 3 corners" },
    "g-trir": { g: "tri", t: "Right triangle", n: 2, drag: 1, h: DRAG },
    "g-trie": { g: "tri", t: "Equilateral", n: 2, drag: 1, h: "Drag along the base" },
    "g-trii": { g: "tri", t: "Isosceles", n: 2, drag: 1, h: DRAG },
    "g-square": { g: "poly", t: "Square", n: 2, drag: 1, h: DRAG },
    "g-rect": { g: "poly", t: "Rectangle", n: 2, drag: 1, h: DRAG },
    "g-pgram": { g: "poly", t: "Parallelogram", n: 2, drag: 1, h: DRAG },
    "g-rhomb": { g: "poly", t: "Rhombus", n: 2, drag: 1, h: DRAG },
    "g-trap": { g: "poly", t: "Trapezium", n: 2, drag: 1, h: DRAG },
    "g-kite": { g: "poly", t: "Kite", n: 2, drag: 1, h: DRAG },
    "g-pent": { g: "poly", t: "Pentagon", n: 2, drag: 1, h: "Drag from the centre" },
    "g-hex": { g: "poly", t: "Hexagon", n: 2, drag: 1, h: "Drag from the centre" },
    "g-oct": { g: "poly", t: "Octagon", n: 2, drag: 1, h: "Drag from the centre" },
    "g-poly": { g: "poly", t: "Any polygon", n: 20, free: 1, h: "Tap each corner, then tap the first one again to finish" },
    "g-circ": { g: "circ", t: "Circle", n: 2, drag: 1, h: "Drag from the centre" },
    "g-circ3": { g: "circ", t: "Circle through 3 points", n: 3, h: "Tap 3 points" },
    "g-semi": { g: "circ", t: "Semicircle", n: 2, drag: 1, h: "Drag along the diameter" },
    "g-sect": { g: "circ", t: "Sector", n: 3, h: "Tap the centre, then the two ends of the arc" },
    "g-cube": { g: "solid", t: "Cube", n: 2, drag: 1, h: DRAG },
    "g-cuboid": { g: "solid", t: "Cuboid", n: 2, drag: 1, h: DRAG },
    "g-cyl": { g: "solid", t: "Cylinder", n: 2, drag: 1, h: DRAG },
    "g-cone": { g: "solid", t: "Cone", n: 2, drag: 1, h: DRAG },
    "g-sph": { g: "solid", t: "Sphere", n: 2, drag: 1, h: "Drag from the centre" },
    "g-pyr": { g: "solid", t: "Pyramid", n: 2, drag: 1, h: DRAG },
    "g-prism": { g: "solid", t: "Triangular prism", n: 2, drag: 1, h: DRAG },
    "g-axes": { g: "graph", t: "x and y axes", n: 2, drag: 1, h: DRAG },
    "g-quad1": { g: "graph", t: "First quadrant", n: 2, drag: 1, h: DRAG },
    "g-nline": { g: "graph", t: "Number line", n: 2, drag: 1, h: DRAG }
  };
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function add(a, d, k) { k = k == null ? 1 : k; return [a[0] + d[0] * k, a[1] + d[1] * k]; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  function dir(a, b) { var d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }
  function arc(c, rx, ry, a0, a1) { var n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 0.12)), o = []; for (var i = 0; i <= n; i++) { var t = a0 + (a1 - a0) * i / n; o.push([c[0] + rx * Math.cos(t), c[1] + ry * Math.sin(t)]); } return o; }
  function foot(p, L) { var d = dir(L[0], L[1]), v = sub(p, L[0]); return add(L[0], d, v[0] * d[0] + v[1] * d[1]); }
  function centroid(P) { var x = 0, y = 0; P.forEach(function (q) { x += q[0]; y += q[1]; }); return [x / P.length, y / P.length]; }
  function angleOf(v, a, b) { var t = Math.atan2(b[1] - v[1], b[0] - v[0]) - Math.atan2(a[1] - v[1], a[0] - v[0]); return Math.atan2(Math.sin(t), Math.cos(t)); } // signed, -180..180
  function circum(a, b, c) {
    var d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); if (Math.abs(d) < 1) return null;
    var A = a[0] * a[0] + a[1] * a[1], B = b[0] * b[0] + b[1] * b[1], C = c[0] * c[0] + c[1] * c[1];
    return [(A * (b[1] - c[1]) + B * (c[1] - a[1]) + C * (a[1] - b[1])) / d, (A * (c[0] - b[0]) + B * (a[0] - c[0]) + C * (b[0] - a[0])) / d];
  }
  function measure(d, unit) { return unit === "cm" ? String(Math.round(d / CM * 10) / 10) + " cm" : unit === "sq" ? String(Math.round(d / SQ * 10) / 10) : ""; }

  function build(name, P, opt) {
    opt = opt || {};
    var s = opt.s || 3, out = [], li = 0;
    var a = P[0], b = P[1], c = P[2];
    function put(k, pts, o) { var st = { k: k, s: s, pts: pts, pr: false }; if (o) for (var i in o) st[i] = o[i]; out.push(st); }
    function line(p, q) { put("line", [p, q]); }
    function dash(p) { put("poly", p, { pr: true }); }
    function poly(p) { put("poly", p); }
    function curve(p) { put("pen", p, { pr: true }); } // even pressure: the same thickness all along
    function dot(p) { put("ellipse", [[p[0] - 2, p[1] - 2], [p[0] + 2, p[1] + 2]], { s: 6 }); }
    function circle(m, r) { put("ellipse", [[m[0] - r, m[1] - r], [m[0] + r, m[1] + r]]); }
    function text(t, x, y) { if (t) put("text", [[x - t.length * 5.6, y - 13]], { t: t, s: 3 }); } // centred on x, y
    function small(t, x, y, al) { put("text", [[al === "r" ? x - t.length * 7.6 : x - t.length * 3.9, y - 9]], { t: t, s: 1 }); } // numbers on axes: 15 px; "r": ends at x
    function letter(x, y) { if (opt.letters && opt.letters[li]) text(opt.letters[li++], x, y); }
    function side(p, q, away, extra) { // length label beside p-q, on the far side of "away"
      var t = measure(dist(p, q), opt.unit); if (!t) return; var d = dir(p, q), n = [-d[1], d[0]], m = mid(p, q);
      if (away && (away[0] - m[0]) * n[0] + (away[1] - m[1]) * n[1] > 0 || !away && n[1] > 0) n = [-n[0], -n[1]];
      var o = (extra || 0) + 17 + Math.abs(n[0]) * t.length * 4.5; text(t, m[0] + n[0] * o, m[1] + n[1] * o);
    }
    function tick(p, q) { var d = dir(p, q), m = mid(p, q), n = [-d[1], d[0]]; line(add(m, n, 7), add(m, n, -7)); }
    function square90(v, p, q) { var u = dir(v, p), w = dir(v, q), r = Math.min(14, dist(v, p) / 3, dist(v, q) / 3); poly([v, add(v, u, r), add(add(v, u, r), w, r), add(v, w, r)]); }
    function corner(v, p, q) { // arc (or a small square at 90°) with the size of the angle
      var t = angleOf(v, p, q), deg = Math.round(Math.abs(t) * 180 / PI), a0 = Math.atan2(p[1] - v[1], p[0] - v[0]), r = Math.max(12, Math.min(34, dist(v, p) * 0.5, dist(v, q) * 0.5));
      if (Math.abs(Math.abs(t) * 180 / PI - 90) < 0.5) square90(v, p, q); else curve(arc(v, r, r, a0, a0 + t));
      var m = a0 + t / 2; var half = Math.sin(Math.abs(t) / 2), fits = deg < 40, far = Math.min(170, Math.max(r + 22, (fits ? 15 : 20) / Math.max(half, 0.05))); // a narrow angle: further out, where the number fits between the sides
      (fits ? small : text)(deg + "°", v[0] + far * Math.cos(m), v[1] + Math.min(far, fits ? far : r + 20) * Math.sin(m));
    }
    function shape(V, sides) { // outline, corner letters, and lengths of the chosen sides
      var g = centroid(V); poly(V);
      V.forEach(function (v) { var d = dir(g, v); letter(v[0] + d[0] * 18, v[1] + d[1] * 18); });
      (sides || []).forEach(function (i) { side(V[i], V[(i + 1) % V.length], g); });
    }
    var x0, y0, x1, y1, w, h; if (a && b) { x0 = Math.min(a[0], b[0]); x1 = Math.max(a[0], b[0]); y0 = Math.min(a[1], b[1]); y1 = Math.max(a[1], b[1]); w = x1 - x0; h = y1 - y0; }
    function regular(n) { var r = dist(a, b), t0 = Math.atan2(b[1] - a[1], b[0] - a[0]), V = []; for (var i = 0; i < n; i++) V.push([a[0] + r * Math.cos(t0 + 2 * PI * i / n), a[1] + r * Math.sin(t0 + 2 * PI * i / n)]); shape(V, [0]); }
    function box3(X0, Y0, X1, Y1, d) { // cuboid: three faces you see, three hidden edges dashed
      poly([[X0, Y0 + d], [X1 - d, Y0 + d], [X1 - d, Y1], [X0, Y1]]); poly([[X0, Y0 + d], [X0 + d, Y0], [X1, Y0], [X1 - d, Y0 + d]]); poly([[X1 - d, Y0 + d], [X1, Y0], [X1, Y1 - d], [X1 - d, Y1]]);
      var k = [X0 + d, Y1 - d]; dash([k, [X0 + d, Y0]]); dash([k, [X1, Y1 - d]]); dash([k, [X0, Y1]]);
    }
    function ring(m, rx, ry) { curve(arc(m, rx, ry, 0, PI)); dash(arc(m, rx, ry, PI, 2 * PI)); } // front half solid, back half dashed
    function scale(o, d, lo, hi, step, every, lab) { // one stroke: the axis with all its ticks; then the numbers
      var n = [d[1], d[0]], p = [], tk = step < 40 ? 4 : 5;
      for (var i = lo; i <= hi; i++) { var q = add(o, d, i * step), l = i % every ? tk - 1.5 : tk + 1; p.push(q, add(q, n, l), add(q, n, -l), q); } put("poly", p, { s: 2 });
      for (i = lo; i <= hi; i++) if (i % every === 0 && (i || lab === "n")) { q = add(o, d, i * step); var t = String(i).replace("-", "\u2212"); if (lab === "y") small(t, q[0] - 11, q[1], "r"); else small(t, q[0] - (i < 0 ? 3 : 0), q[1] + 17); }
    }
    function arrow(p, q) { put("arrow", [p, q], { s: 2 }); }

    switch (name) {
      case "g-point": dot(a); letter(a[0] + 14, a[1] - 15); break;
      case "g-seg": line(a, b); dot(a); dot(b); var u = dir(a, b); letter(a[0] - u[0] * 18, a[1] - u[1] * 18); letter(b[0] + u[0] * 18, b[1] + u[1] * 18); side(a, b); break;
      case "g-line": case "g-ray": var e = dir(a, b), over = 1.5 * CM; put("arrow", [a, add(b, e, over)]); if (name === "g-line") put("arrow", [b, add(a, e, -over)]);
        dot(a); dot(b); letter(a[0] - e[1] * 20, a[1] + Math.abs(e[0]) * 20); letter(b[0] - e[1] * 20, b[1] + Math.abs(e[0]) * 20); break;
      case "g-dash": dash([a, b]); break;
      case "g-para": var L = opt.line, pd = dir(L[0], L[1]), hf = dist(L[0], L[1]) / 2; line(add(a, pd, -hf), add(a, pd, hf)); break;
      case "g-perp": var F = foot(a, opt.line), ld = dir(opt.line[0], opt.line[1]);
        if (dist(F, a) < 8) { var nn = [-ld[1], ld[0]], up = add(F, nn, nn[1] > 0 ? -3 * CM : 3 * CM); line(F, up); square90(F, up, add(F, ld, 60)); }
        else { line(a, F); square90(F, a, add(F, ld, 60)); side(a, F); } break;
      case "g-mid": var M = mid(opt.line[0], opt.line[1]); dot(M); tick(opt.line[0], M); tick(M, opt.line[1]); letter(M[0], M[1] - 20); break;
      case "g-pbis": var m0 = mid(opt.line[0], opt.line[1]), md = dir(opt.line[0], opt.line[1]), mn = [-md[1], md[0]], ln = Math.max(2 * CM, dist(opt.line[0], opt.line[1]) * 0.4);
        dash([add(m0, mn, -ln), add(m0, mn, ln)]); square90(m0, add(m0, mn, mn[1] > 0 ? -60 : 60), add(m0, md, 60)); tick(opt.line[0], m0); tick(m0, opt.line[1]); break;
      case "g-angle": line(a, b); if (c) { line(a, c); corner(a, b, c); } break;
      case "g-meas": if (c) corner(a, b, c); break;
      case "g-abis": if (c) { var t0 = Math.atan2(b[1] - a[1], b[0] - a[0]), t1 = angleOf(a, b, c), R = Math.max(dist(a, b), dist(a, c)), r1 = 30, r2 = 36;
        dash([a, [a[0] + R * Math.cos(t0 + t1 / 2), a[1] + R * Math.sin(t0 + t1 / 2)]]); curve(arc(a, r1, r1, t0, t0 + t1 / 2)); curve(arc(a, r2, r2, t0 + t1 / 2, t0 + t1)); } break;
      case "g-tri": if (c) shape([a, b, c], [0, 1, 2]); else line(a, b); break;
      case "g-trir": var K = [a[0], b[1]]; shape([a, K, b], [0, 1, 2]); if (w > 6 && h > 6) square90(K, a, b); break;
      case "g-trie": var v = sub(b, a), A = -PI / 3, C = [a[0] + v[0] * Math.cos(A) - v[1] * Math.sin(A), a[1] + v[0] * Math.sin(A) + v[1] * Math.cos(A)]; shape([C, a, b], [1]); tick(a, b); tick(b, C); tick(C, a); break;
      case "g-trii": var T = [[(x0 + x1) / 2, y0], [x0, y1], [x1, y1]]; shape(T, [0, 1]); tick(T[0], T[1]); tick(T[0], T[2]); break;
      case "g-square": var q = Math.max(w, h), sx = b[0] < a[0] ? -q : q, sy = b[1] < a[1] ? -q : q, lx = Math.min(a[0], a[0] + sx), ty = Math.min(a[1], a[1] + sy); shape([[lx, ty], [lx, ty + q], [lx + q, ty + q], [lx + q, ty]], [1]); if (q > 12) square90([lx, ty + q], [lx, ty], [lx + q, ty + q]); break;
      case "g-rect": shape([[x0, y0], [x0, y1], [x1, y1], [x1, y0]], [1, 2]); if (w > 12 && h > 12) square90([x0, y1], [x0, y0], [x1, y1]); break;
      case "g-pgram": shape([[x0 + w * 0.25, y0], [x0, y1], [x1 - w * 0.25, y1], [x1, y0]], [1, 2]); break;
      case "g-rhomb": shape([[(x0 + x1) / 2, y0], [x0, (y0 + y1) / 2], [(x0 + x1) / 2, y1], [x1, (y0 + y1) / 2]], [2]); break;
      case "g-trap": shape([[x0 + w * 0.25, y0], [x0, y1], [x1, y1], [x1 - w * 0.25, y0]], [0, 1, 3]); break;
      case "g-kite": shape([[(x0 + x1) / 2, y0], [x0, y0 + h * 0.35], [(x0 + x1) / 2, y1], [x1, y0 + h * 0.35]], [2, 3]); break;
      case "g-pent": regular(5); break; case "g-hex": regular(6); break; case "g-oct": regular(8); break;
      case "g-poly": if (P.length < 3) { if (b) line(a, b); } else shape(P, P.length <= 8 ? P.map(function (x, i) { return i; }) : []); break;
      case "g-circ": circle(a, dist(a, b)); dot(a); letter(a[0] - 12, a[1] + 16); if (opt.unit) { line(a, b); side(a, b); } break;
      case "g-circ3": if (c) { var O = circum(a, b, c); if (O && dist(O, a) < 3000) { circle(O, dist(O, a)); dot(O); } [a, b, c].forEach(function (z) { dot(z); }); } else line(a, b); break;
      case "g-semi": var sm = mid(a, b), sr = dist(a, b) / 2, st = Math.atan2(b[1] - a[1], b[0] - a[0]); poly(arc(sm, sr, sr, st - PI, st)); dot(sm); side(a, b, arc(sm, sr, sr, st - PI, st)[13] || a); break;
      case "g-sect": if (c) { var rr = dist(a, b), z0 = Math.atan2(b[1] - a[1], b[0] - a[0]), z = angleOf(a, b, c), ar = arc(a, rr, rr, z0, z0 + z); poly([a].concat(ar)); corner(a, b, ar[ar.length - 1]); side(a, b, ar[ar.length - 1]); } else line(a, b); break;
      case "g-cube": var cs = Math.min(w, h), cx = b[0] < a[0] ? a[0] - cs : a[0], cy = b[1] < a[1] ? a[1] - cs : a[1]; box3(cx, cy, cx + cs, cy + cs, cs * 0.28); break;
      case "g-cuboid": box3(x0, y0, x1, y1, Math.min(w, h) * 0.3); break;
      case "g-cyl": var ry = Math.min(w * 0.16, h * 0.25), xm = (x0 + x1) / 2; put("ellipse", [[x0, y0], [x1, y0 + 2 * ry]]); line([x0, y0 + ry], [x0, y1 - ry]); line([x1, y0 + ry], [x1, y1 - ry]); ring([xm, y1 - ry], w / 2, ry); break;
      case "g-cone": var cr = Math.min(w * 0.16, h * 0.25), ca = [(x0 + x1) / 2, y0]; line(ca, [x0, y1 - cr]); line(ca, [x1, y1 - cr]); ring([ca[0], y1 - cr], w / 2, cr); dash([ca, [ca[0], y1 - cr]]); break;
      case "g-sph": var sR = dist(a, b); circle(a, sR); ring(a, sR, sR * 0.28); dot(a); break;
      case "g-pyr": var pt = [(x0 + x1) / 2, y0], ph = h * 0.25, A1 = [x0, y1], B1 = [x1 - w * 0.25, y1], C1 = [x1, y1 - ph], D1 = [x0 + w * 0.25, y1 - ph]; poly([pt, A1, B1]); poly([pt, B1, C1]); dash([D1, A1]); dash([D1, C1]); dash([D1, pt]); break;
      case "g-prism": var tw = w * 0.45, dy = h * 0.25, f = [[x0 + tw / 2, y0 + dy], [x0, y1], [x0 + tw, y1]], bk = f.map(function (p) { return [p[0] + w - tw, p[1] - dy]; }); poly(f); line(f[0], bk[0]); line(f[2], bk[2]); line(bk[0], bk[2]); dash([f[1], bk[1]]); dash([bk[1], bk[0]]); dash([bk[1], bk[2]]); break;
      // Axes: one square is one unit on small graphs, two squares on big ones. At least 5 units each way, and numbers only where there is room.
      case "g-axes": case "g-quad1": var one = name === "g-quad1", hw = one ? w : w / 2, hh = one ? h : h / 2, S = Math.min(hw, hh) >= 300 ? 2 * SQ : SQ, ex = S === SQ ? 18 : 24, lim = S === SQ ? 20 : 12, nx = Math.max(5, Math.min(lim, Math.floor(hw / S))), ny = Math.max(5, Math.min(lim, Math.floor(hh / S))), ev = S > SQ ? 1 : Math.max(nx, ny) > 12 ? 5 : 2;
        var ox = Math.round((one ? x0 : (x0 + x1) / 2) / SQ) * SQ, oy = Math.round((one ? y1 : (y0 + y1) / 2) / SQ) * SQ;
        if (opt.w) { var rx = nx * S + 50, ry2 = ny * S + 50; ox = Math.round(Math.max(one ? 50 : rx, Math.min(opt.w - rx, ox)) / SQ) * SQ; oy = Math.round(Math.max(ry2, Math.min(opt.h - (one ? 50 : ry2), oy)) / SQ) * SQ; } // whole graph on the page
        var o = [ox, oy]; arrow(o, [ox + nx * S + ex, oy]); arrow(o, [ox, oy - ny * S - ex]); if (!one) { arrow(o, [ox - nx * S - ex, oy]); arrow(o, [ox, oy + ny * S + ex]); }
        scale(o, [1, 0], one ? 0 : -nx, nx, S, ev, "x"); scale(o, [0, -1], one ? 0 : -ny, ny, S, ev, "y"); text("x", ox + nx * S + ex + 13, oy); text("y", ox + 17, oy - ny * S - ex + 2); small("0", ox - 9, oy + 17, "r"); break;
      case "g-nline": var N = Math.max(5, Math.min(18, Math.floor(w / 2 / SQ))), ns = SQ, nv = 2, nc = [Math.round((x0 + x1) / 2 / SQ) * SQ, a[1]]; if (w / 2 >= 250) { ns = 2 * SQ; nv = 1; N = Math.max(5, Math.min(9, Math.floor(w / 2 / ns))); }
        if (opt.w) { var nr = N * ns + 40; nc[0] = Math.round(Math.max(nr, Math.min(opt.w - nr, nc[0])) / SQ) * SQ; }
        arrow(nc, [nc[0] + N * ns + 24, nc[1]]); arrow(nc, [nc[0] - N * ns - 24, nc[1]]); scale(nc, [1, 0], -N, N, ns, nv, "n"); break;
    }
    return out;
  }

  // A small picture of a tool for its button, drawn by the tool itself.
  var DEMO = { "g-point": [[50, 50]], "g-tri": [[10, 85], [90, 85], [65, 15]], "g-angle": [[12, 80], [92, 80], [70, 15]], "g-meas": [[12, 80], [92, 80], [70, 15]], "g-abis": [[12, 80], [92, 80], [60, 10]], "g-poly": [[10, 40], [45, 10], [90, 35], [70, 88], [25, 80]],
    "g-circ3": [[15, 65], [50, 10], [88, 55]], "g-sect": [[15, 80], [90, 80], [60, 20]], "g-para": [[50, 25]], "g-perp": [[50, 10]], "g-semi": [[8, 70], [92, 70]], "g-trie": [[10, 85], [90, 85]], "g-nline": [[0, 50], [240, 50]], "g-axes": [[0, 0], [220, 220]], "g-quad1": [[0, 0], [160, 160]] };
  function icon(name) {
    var T = TOOLS[name], mid0 = /centre/.test(T.h) && T.drag, L = [[8, 75], [92, 75]], pts = DEMO[name] || (T.n ? mid0 ? [[50, 50], [50, 8]] : /^g-(seg|line|ray|dash)$/.test(name) ? [[15, 80], [85, 20]] : [[8, 12], [92, 88]] : []);
    var S = build(name, pts, { s: 3, unit: "", line: L }).filter(function (x) { return x.k !== "text"; }); if (T.line) S.push({ k: "line", pts: L, s: 3 });
    var X = [], Y = []; S.forEach(function (x) { x.pts.forEach(function (q) { X.push(q[0]); Y.push(q[1]); }); });
    var lx = Math.min.apply(null, X), ly = Math.min.apply(null, Y), z = Math.max(Math.max.apply(null, X) - lx, Math.max.apply(null, Y) - ly, 30), pad = z * 0.08, f = function (v) { return Math.round(v * 10) / 10; };
    var ox = lx - (z - (Math.max.apply(null, X) - lx)) / 2, oy = ly - (z - (Math.max.apply(null, Y) - ly)) / 2;
    return '<svg viewBox="' + [f(ox - pad), f(oy - pad), f(z + 2 * pad), f(z + 2 * pad)].join(" ") + '" style="stroke-width:' + f(z * 0.065) + '" aria-hidden="true">' + S.map(function (x) {
      var p = x.pts, A = p[0], B = p[p.length - 1];
      if (x.k === "ellipse") { var rx = f(Math.abs(B[0] - A[0]) / 2), small = rx <= 2; return '<ellipse cx="' + f((A[0] + B[0]) / 2) + '" cy="' + f((A[1] + B[1]) / 2) + '" rx="' + (small ? f(z * 0.05) : rx) + '" ry="' + (small ? f(z * 0.05) : f(Math.abs(B[1] - A[1]) / 2)) + '"' + (small ? ' fill="currentColor"' : "") + "/>"; }
      var d = "M" + p.map(function (q) { return f(q[0]) + " " + f(q[1]); }).join("L") + (x.k === "poly" && !x.pr ? "Z" : "");
      if (x.k === "arrow") { var t = Math.atan2(B[1] - A[1], B[0] - A[0]), k = z * 0.15; d += "M" + f(B[0] - k * Math.cos(t - 0.5)) + " " + f(B[1] - k * Math.sin(t - 0.5)) + "L" + f(B[0]) + " " + f(B[1]) + "L" + f(B[0] - k * Math.cos(t + 0.5)) + " " + f(B[1] - k * Math.sin(t + 0.5)); }
      return '<path d="' + d + '"' + (x.k === "poly" && x.pr ? ' stroke-dasharray="' + f(z * 0.1) + " " + f(z * 0.1) + '"' : "") + "/>";
    }).join("") + "</svg>";
  }
  root.SatyaGeometry = { TOOLS: TOOLS, build: build, icon: icon, measure: measure, CM: CM, SQ: SQ };
})(typeof window !== "undefined" ? window : globalThis);
