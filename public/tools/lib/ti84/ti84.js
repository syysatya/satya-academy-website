// Satya Calculator: TI-84-style keys, screens and menus, on top of engine.js (SatyaCalc).
// SatyaTI84.mount(element, { key: "storage name" }) draws one calculator. Our own code; no TI software or artwork.
// Screens: home, Y=, WINDOW, TBLSET, FORMAT, GRAPH (free cursor, TRACE, CALC), TABLE, MODE, menus, errors.
(function () {
  "use strict";
  var E = window.SatyaCalc;
  var SOON = "@soon";
  // [class, main label, 2nd label, alpha label, main action, 2nd action, alpha action]. An action is a token to type, or "@command".
  var F = [
    ["fn", "y=", "stat plot", "f1", "@yeq", "@menu:plots", "@menu:frac"], ["fn", "window", "tblset", "f2", "@window", "@tblset", "@menu:func"],
    ["fn", "zoom", "format", "f3", "@menu:zoom", "@format", SOON], ["fn", "trace", "calc", "f4", "@trace", "@menu:calc", "@menu:yvars"], ["fn", "graph", "table", "f5", "@graph", "@table", SOON]];
  var BLK = [
    ["k2", "2nd", "", "", "@2nd", "@2nd", "@2nd"], ["", "mode", "quit", "", "@mode", "@quit", "@mode"], ["", "del", "ins", "", "@del", "@ins", "@del"],
    ["ka", "alpha", "A-lock", "", "@alpha", "@alock", "@alpha"], ["", "X,T,θ,n", "link", "", "@xt", SOON, "X"], ["", "stat", "list", "", "@menu:stat", "@menu:list", SOON]];
  var K = [
    ["", "math", "test", "A", "@menu:math", "@menu:test", "A"], ["", "apps", "angle", "B", SOON, "@menu:angle", "B"], ["", "prgm", "draw", "C", SOON, SOON, "C"],
    ["", "vars", "distr", "", "@menu:vars", "@menu:distr", SOON], ["", "clear", "", "", "@clear", "@clear", "@clear"],
    ["", "x⁻¹", "matrix", "D", "⁻¹", "@menu:matrix", "D"], ["", "sin", "sin⁻¹", "E", "sin(", "sin⁻¹(", "E"], ["", "cos", "cos⁻¹", "F", "cos(", "cos⁻¹(", "F"], ["", "tan", "tan⁻¹", "G", "tan(", "tan⁻¹(", "G"], ["op", "^", "π", "H", "^", "π", "H"],
    ["", "x²", "√", "I", "²", "√(", "I"], ["", ",", "EE", "J", ",", "ᴇ", "J"], ["", "(", "{", "K", "(", "{", "K"], ["", ")", "}", "L", ")", "}", "L"], ["op", "÷", "e", "M", "÷", "e", "M"],
    ["", "log", "10ˣ", "N", "log(", "10^(", "N"], ["num", "7", "u", "O", "7", SOON, "O"], ["num", "8", "v", "P", "8", SOON, "P"], ["num", "9", "w", "Q", "9", SOON, "Q"], ["op", "×", "[", "R", "×", "[", "R"],
    ["", "ln", "eˣ", "S", "ln(", "e^(", "S"], ["num", "4", "L4", "T", "4", "L₄", "T"], ["num", "5", "L5", "U", "5", "L₅", "U"], ["num", "6", "L6", "V", "6", "L₆", "V"], ["op", "−", "]", "W", "−", "]", "W"],
    ["", "sto→", "rcl", "X", "→", "@rcl", "X"], ["num", "1", "L1", "Y", "1", "L₁", "Y"], ["num", "2", "L2", "Z", "2", "L₂", "Z"], ["num", "3", "L3", "θ", "3", "L₃", "θ"], ["op", "+", "mem", "\"", "+", "@menu:mem", "@none"],
    ["", "on", "off", "", "@quit", "@quit", "@quit"], ["num", "0", "catalog", "␣", "0", "@catalog", "@none"], ["num", ".", "i", ":", ".", "i", "@none"], ["num", "(−)", "ans", "?", "⁻", "Ans", "@none"], ["op", "enter", "entry", "solve", "@enter", "@entry", SOON]];

  var MENUS = {
    math: [["MATH", [["►Frac", "►Frac"], ["►Dec", "►Dec"], ["³", "³"], ["³√(", "³√("], ["ˣ√", "ˣ√"], ["fMin(", "fMin("], ["fMax(", "fMax("], ["nDeriv(", "nDeriv("], ["fnInt(", "fnInt("], ["summation Σ(", "Σ("], ["logBASE(", "logBASE("]]],
      ["NUM", [["abs(", "abs("], ["round(", "round("], ["iPart(", "iPart("], ["fPart(", "fPart("], ["int(", "int("], ["min(", "min("], ["max(", "max("], ["lcm(", "lcm("], ["gcd(", "gcd("], ["remainder(", "remainder("], ["►n/d◄►Un/d", "►n/d◄►Un/d"], ["►F◄►D", "►F◄►D"]]],
      ["CMPLX", [["conj(", "conj("], ["real(", "real("], ["imag(", "imag("], ["angle(", "angle("], ["abs(", "abs("], ["►Rect", "►Rect"], ["►Polar", "►Polar"]]],
      ["PROB", [["rand", "rand"], ["nPr", " nPr "], ["nCr", " nCr "], ["!", "!"], ["randInt(", "randInt("]]],
      ["FRAC", [["n/d", "⁄"], ["►F◄►D", "►F◄►D"], ["►n/d◄►Un/d", "►n/d◄►Un/d"]]]],
    frac: [["FRAC", [["n/d", "⁄"], ["►F◄►D", "►F◄►D"], ["►n/d◄►Un/d", "►n/d◄►Un/d"]]]],
    func: [["FUNC", [["summation Σ(", "Σ("], ["nDeriv(", "nDeriv("], ["fnInt(", "fnInt("], ["logBASE(", "logBASE("]]]],
    test: [["TEST", [["=", "="], ["≠", "≠"], [">", ">"], ["≥", "≥"], ["<", "<"], ["≤", "≤"]]], ["LOGIC", [["and", " and "], ["or", " or "], ["xor", " xor "], ["not(", "not("]]]],
    angle: [["ANGLE", [["°", "°"], ["′", "′"], ["ʳ", "ʳ"], ["►DMS", "►DMS"], ["R►Pr(", "R►Pr("], ["R►Pθ(", "R►Pθ("], ["P►Rx(", "P►Rx("], ["P►Ry(", "P►Ry("]]]],
    mem: [["MEMORY", [["About", "@about"], ["Clear Home screen", "@clrhome"], ["Clear variables A–Z", "@clrvars"], ["Reset (RAM cleared)", "@reset"]]]],
    zoom: [["ZOOM", [["ZBox", "@zbox"], ["Zoom In", "@z:in"], ["Zoom Out", "@z:out"], ["ZDecimal", "@z:dec"], ["ZSquare", "@z:sq"], ["ZStandard", "@z:std"], ["ZTrig", "@z:trig"], ["ZInteger", "@z:int"], ["ZoomStat", "@z:stat"], ["ZoomFit", "@z:fit"], ["ZQuadrant1", "@z:q1"], ["ZFrac1/2", "@z:f2"], ["ZFrac1/3", "@z:f3"]]],
      ["MEMORY", [["ZPrevious", "@z:prev"], ["ZoomSto", "@z:sto"], ["ZoomRcl", "@z:rcl"]]]],
    calcP: [["CALCULATE", [["value", "@c:value"], ["dy/dx", "@c:dydx"], ["dy/dt", "@c:dydt"], ["dx/dt", "@c:dxdt"]]]],
    calcR: [["CALCULATE", [["value", "@c:value"], ["dy/dx", "@c:dydx"], ["dr/dθ", "@c:drdt"]]]],
    calc: [["CALCULATE", [["value", "@c:value"], ["zero", "@c:zero"], ["minimum", "@c:min"], ["maximum", "@c:max"], ["intersect", "@c:int"], ["dy/dx", "@c:dydx"], ["∫f(x)dx", "@c:integ"]]]],
    vars: [["VARS", [["Window…", "@menu:wvars"]]], ["Y-VARS", [["Function…", "@menu:yvars"]]]],
    wvars: [["X/Y", [["Xmin", "Xmin"], ["Xmax", "Xmax"], ["Xscl", "Xscl"], ["Ymin", "Ymin"], ["Ymax", "Ymax"], ["Yscl", "Yscl"]]], ["TABLE", [["TblStart", "TblStart"], ["ΔTbl", "ΔTbl"]]]],
    yvars: [["FUNCTION", E.YS.map(function (y) { return [y, y]; })]],
    stat: [["EDIT", [["Edit…", "@sted"], ["SortA(", "SortA("], ["SortD(", "SortD("], ["ClrAllLists", "@clrlists"]]],
      ["CALC", [["1-Var Stats", "@w:1var"], ["2-Var Stats", "@w:2var"], ["Med-Med", "@w:med"], ["LinReg(ax+b)", "@w:lin"], ["QuadReg", "@w:quad"], ["CubicReg", "@w:cubic"], ["QuartReg", "@w:quart"], ["LinReg(a+bx)", "@w:lina"], ["LnReg", "@w:ln"], ["ExpReg", "@w:exp"], ["PwrReg", "@w:pwr"]]],
      ["TESTS", [["Z-Test…", "@t:z"], ["T-Test…", "@t:t"], ["2-SampZTest…", "@t:z2"], ["2-SampTTest…", "@t:t2"], ["1-PropZTest…", "@t:p1"], ["2-PropZTest…", "@t:p2"], ["ZInterval…", "@t:zi"], ["TInterval…", "@t:ti"],
        ["2-SampZInt…", "@t:zi2"], ["2-SampTInt…", "@t:ti2"], ["1-PropZInt…", "@t:pi1"], ["2-PropZInt…", "@t:pi2"], ["χ²-Test…", "@t:chi"], ["χ²GOF-Test…", "@t:gof"], ["2-SampFTest…", "@t:f2"], ["LinRegTTest…", "@t:lrt"], ["LinRegTInt…", "@t:lri"], ["ANOVA(", "ANOVA("]]]],
    matrix: [["NAMES", []], ["MATH", [["det(", "det("], ["ᵀ", "ᵀ"], ["dim(", "dim("], ["identity(", "identity("], ["randM(", "randM("], ["augment(", "augment("], ["ref(", "ref("], ["rref(", "rref("], ["rowSwap(", "rowSwap("], ["row+(", "row+("], ["*row(", "*row("], ["*row+(", "*row+("]]], ["EDIT", []]],
    list: [["NAMES", E.LS.map(function (l) { return [l, l]; })], ["OPS", [["SortA(", "SortA("], ["SortD(", "SortD("], ["dim(", "dim("], ["seq(", "seq("], ["cumSum(", "cumSum("], ["ΔList(", "ΔList("], ["augment(", "augment("]]],
      ["MATH", [["min(", "min("], ["max(", "max("], ["mean(", "mean("], ["median(", "median("], ["sum(", "sum("], ["prod(", "prod("], ["stdDev(", "stdDev("], ["variance(", "variance("]]]],
    distr: [["DISTR", ["normalpdf(", "normalcdf(", "invNorm(", "invT(", "tpdf(", "tcdf(", "χ²pdf(", "χ²cdf(", "Fpdf(", "Fcdf(", "binompdf(", "binomcdf(", "poissonpdf(", "poissoncdf(", "geometpdf(", "geometcdf("].map(function (f) { return [f, f]; })]],
    plots: [["STAT PLOTS", [["Plot1…", "@plot:0"], ["Plot2…", "@plot:1"], ["Plot3…", "@plot:2"], ["PlotsOff", "@plotsoff"], ["PlotsOn", "@plotson"]]]]
  };
  var PLOTROWS = [["on", [[true, "On"], [false, "Off"]]], ["type", [["scatter", "Scatter"], ["xyline", "xyLine"], ["hist", "Histogram"], ["box", "Box"]]], ["x", [["L₁", "L₁"], ["L₂", "L₂"], ["L₃", "L₃"], ["L₄", "L₄"], ["L₅", "L₅"], ["L₆", "L₆"]], "Xlist:"],
    ["y", [["L₁", "L₁"], ["L₂", "L₂"], ["L₃", "L₃"], ["L₄", "L₄"], ["L₅", "L₅"], ["L₆", "L₆"]], "Ylist:"], ["mark", [["□", "□"], ["+", "+"], ["•", "•"]], "Mark:"]];
  var PLOTCOL = ["#1f4fd1", "#d62828", "#1a8a3a"];
  var REG = { med: "Med-Med", lin: "LinReg(ax+b)", quad: "QuadReg", cubic: "CubicReg", quart: "QuartReg", lina: "LinReg(a+bx)", ln: "LnReg", exp: "ExpReg", pwr: "PwrReg", "1var": "1-Var Stats", "2var": "2-Var Stats" };
  var CATALOG = E.FUNCS.concat(E.CONV, ["Ans", "rand", " nPr ", " nCr ", " and ", " or ", " xor ", "ˣ√", "i", "π", "e", "→", "°", "′", "″", "ʳ", "!", "=", "≠", ">", "≥", "<", "≤"])
    .filter(function (t, i, a) { return a.indexOf(t) === i; }).sort(function (a, b) { return a.trim().replace(/^►/, "").localeCompare(b.trim().replace(/^►/, ""), "en", { sensitivity: "base" }); });
  var MODES = [
    ["print", [["mp", "MATHPRINT"], ["classic", "CLASSIC"]]],
    ["fmt", [["normal", "NORMAL"], ["sci", "SCI"], ["eng", "ENG"]]],
    ["fix", [[-1, "FLOAT"], [0, "0"], [1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"], [6, "6"], [7, "7"], [8, "8"], [9, "9"]]],
    ["angle", [["rad", "RADIAN"], ["deg", "DEGREE"]]],
    ["graph", [["func", "FUNCTION"], ["par", "PARAMETRIC"], ["pol", "POLAR"], ["seq", "SEQ"]]],
    ["cplx", [["real", "REAL"], ["a+bi", "a+bi"], ["polar", "re^(θi)"]]],
    ["fracType", [["n/d", "n/d"], ["Un/d", "Un/d"]], "FRACTION TYPE:"],
    ["ans", [["auto", "AUTO"], ["dec", "DEC"], ["frac", "FRAC-APPROX"]], "ANSWERS:"]];
  var FORMATS = [["coord", [["on", "CoordOn"], ["off", "CoordOff"]]], ["grid", [["off", "GridOff"], ["dot", "GridDot"], ["line", "GridLine"]]], ["axes", [["on", "AxesOn"], ["off", "AxesOff"]]], ["label", [["off", "LabelOff"], ["on", "LabelOn"]]], ["expr", [["on", "ExprOn"], ["off", "ExprOff"]]]];
  var DEF_MODE = { print: "mp", fmt: "normal", fix: -1, angle: "rad", graph: "func", cplx: "real", fracType: "n/d", ans: "auto" };
  var DEF_WIN = { Xmin: -10, Xmax: 10, Xscl: 1, Ymin: -10, Ymax: 10, Yscl: 1, Tmin: 0, Tmax: 2 * Math.PI, Tstep: Math.PI / 24, "θmin": 0, "θmax": 2 * Math.PI, "θstep": Math.PI / 24 };
  var T_RAD = [0, 2 * Math.PI, Math.PI / 24], T_DEG = [0, 360, 7.5]; // T and θ windows that ZStandard sets
  var SUB = ["₁", "₂", "₃", "₄", "₅", "₆"];
  var DEF_FMT = { coord: "on", grid: "off", axes: "on", label: "off", expr: "on" };
  var COLORS = ["#1f4fd1", "#d62828", "#111111", "#c0219b", "#1a8a3a", "#e8751a", "#8a5a2b", "#0c2a6b", "#3aa0e8", "#c9a800"]; // Y₁…Y₀
  var GW = 265, GH = 165; // graph pixels, as on the TI-84 Plus CE (so ZDecimal steps by .05)
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  var short = function (v) { return isFinite(v) ? E.numText(Number(v.toPrecision(8)), {}) : "undef"; };
  var cell = function (v) { return isFinite(v) ? E.numText(Number(v.toPrecision(6)), {}) : "ERROR"; };

  function mount(root, opts) {
    opts = opts || {};
    var KEY = opts.key || "satya-calc84";
    var S = { mode: Object.assign({}, DEF_MODE), vars: {}, ans: 0, hist: [], L: { t: [], c: 0 }, shift: "", alock: false, ins: true,
      screen: "home", back: "home", menu: null, sel: -1, err: null, msg: null, entries: [], entryAt: -1, modeAt: [0, 0], fmtAt: [0, 0], cat: 0,
      Y: E.YS.map(function () { return { t: [], c: 0, on: true }; }),
      P: SUB.map(function () { return { on: true, x: { t: [], c: 0 }, y: { t: [], c: 0 } }; }), R: SUB.map(function () { return { t: [], c: 0, on: true }; }), win: Object.assign({}, DEF_WIN), fmt: Object.assign({}, DEF_FMT), tbl: { start: 0, step: 1 },
      zprev: null, zsto: null, ed: null, g: null, tb: null,
      lists: { "L₁": [], "L₂": [], "L₃": [], "L₄": [], "L₅": [], "L₆": [] }, mats: {}, me: null, fm: null, plots: [0, 1, 2].map(function () { return { on: false, type: "scatter", x: "L₁", y: "L₂", mark: "□" }; }), se: null, wz: null, plotAt: [0, 0], plotK: 0 };
    try {
      var sv = opts.fresh ? null : JSON.parse(localStorage.getItem(KEY) || "null");
      if (sv) { Object.assign(S.mode, sv.mode || {}); S.vars = sv.vars || {}; S.ans = sv.ans != null ? sv.ans : 0; S.hist = (sv.hist || []).slice(-40); S.entries = (sv.entries || []).slice(-20);
        if (sv.Y) sv.Y.forEach(function (y, i) { if (S.Y[i]) { S.Y[i].t = y.t || []; S.Y[i].on = y.on !== false; } });
        if (sv.P) sv.P.forEach(function (q, i) { if (S.P[i]) { S.P[i].on = q.on !== false; S.P[i].x.t = q.x || []; S.P[i].y.t = q.y || []; } });
        if (sv.R) sv.R.forEach(function (q, i) { if (S.R[i]) { S.R[i].t = q.t || []; S.R[i].on = q.on !== false; } });
        Object.assign(S.win, sv.win || {});
        if (S.mode.angle === "deg" && !(sv.win && sv.win.Tmax != null)) { S.win.Tmin = S.win["θmin"] = 0; S.win.Tmax = S.win["θmax"] = 360; S.win.Tstep = S.win["θstep"] = 7.5; } // saved before T/θ windows existed: start them in degrees Object.assign(S.fmt, sv.fmt || {}); Object.assign(S.tbl, sv.tbl || {}); S.zsto = sv.zsto || null;
        if (sv.lists) Object.keys(S.lists).forEach(function (k) { if (Array.isArray(sv.lists[k])) S.lists[k] = sv.lists[k]; });
        if (sv.mats) S.mats = sv.mats;
        if (sv.plots) sv.plots.forEach(function (pl, i) { if (S.plots[i]) Object.assign(S.plots[i], pl); }); }
    } catch (e) {}
    var save = function () { if (opts.fresh) return; try { localStorage.setItem(KEY, JSON.stringify({ mode: S.mode, vars: S.vars, ans: S.ans, hist: S.hist.slice(-40), entries: S.entries.slice(-20),
      Y: S.Y.map(function (y) { return { t: y.t, on: y.on }; }), P: S.P.map(function (q) { return { on: q.on, x: q.x.t, y: q.y.t }; }), R: S.R.map(function (y) { return { t: y.t, on: y.on }; }), win: S.win, fmt: S.fmt, tbl: S.tbl, zsto: S.zsto, lists: S.lists, plots: S.plots, mats: S.mats })); } catch (e) {} };

    root.classList.add("sc84");
    root.setAttribute("role", "application"); root.setAttribute("aria-label", "Satya Calculator, TI-84 style. You can also type on your keyboard.");
    root.tabIndex = 0;
    var keyHtml = function (k, i, grp) { return '<div class="sc84-k ' + k[0] + '"><div class="lb"><span class="l2">' + esc(k[2]) + '</span><span class="la">' + esc(k[3]) + '</span></div><button type="button" data-g="' + grp + '" data-i="' + i + '">' + esc(k[1]) + "</button></div>"; };
    root.innerHTML = '<div class="sc84-brand"><b>Satya <i>Calc</i> 84</b><span><img src="/logo.webp" alt="">SATYA ACADEMY</span></div>'
      + '<div class="sc84-scr"><div class="sc84-bar"></div><div class="sc84-body" aria-live="polite"></div></div>'
      + '<div class="sc84-keys">' + F.map(function (k, i) { return keyHtml(k, i, "F"); }).join("")
      + '<div class="sc84-blk">' + BLK.map(function (k, i) { return keyHtml(k, i, "B"); }).join("") + "</div>"
      + '<div class="sc84-pad"><div class="ring"></div><div class="mid"></div><button type="button" data-a="@up" style="left:0;right:0;margin:auto;top:0" aria-label="Up">▲</button><button type="button" data-a="@down" style="left:0;right:0;margin:auto;bottom:0" aria-label="Down">▼</button><button type="button" data-a="@left" style="top:0;bottom:0;margin:auto;left:calc(50% - 43px*var(--s))" aria-label="Left">◀</button><button type="button" data-a="@right" style="top:0;bottom:0;margin:auto;right:calc(50% - 43px*var(--s))" aria-label="Right">▶</button></div>'
      + K.map(function (k, i) { return keyHtml(k, i, "K"); }).join("") + "</div>";
    var bar = root.querySelector(".sc84-bar"), body = root.querySelector(".sc84-body");
    var GROUPS = { F: F, B: BLK, K: K };

    root.addEventListener("pointerdown", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      e.preventDefault(); root.focus({ preventScroll: true });
      if (b.dataset.a) return press(b.dataset.a);
      var k = GROUPS[b.dataset.g][+b.dataset.i];
      var act = S.shift === "2nd" ? k[5] : S.shift === "alpha" || S.alock ? k[6] : k[4];
      if (k[4] === "@2nd" || k[4] === "@alpha") act = k[4];
      if (S.shift === "2nd" && k[4] === "@alpha") act = "@alock";
      press(act, k);
    });

    // ---------- the Y= functions, compiled for the engine ----------
    function funcs() { var f = {}; S.Y.forEach(function (y, i) { if (y.t.length) try { f[E.YS[i]] = E.parse(expand(y.t)); } catch (e) { /* a broken line just isn't drawn */ } }); return f; }
    function ctxG() { return { vars: S.vars, ans: S.ans, mode: S.mode, funcs: funcs(), lists: S.lists, mats: S.mats }; }
    function onFns() { var f = funcs(), out = []; S.Y.forEach(function (y, i) { if (y.on && f[E.YS[i]]) out.push({ i: i, tree: f[E.YS[i]] }); }); return out; }

    // ---------- parametric and polar curves ----------
    function isP() { return S.mode.graph === "par" || S.mode.graph === "pol"; }
    function tv() { return S.mode.graph === "par" ? "T" : "θ"; }   // the variable the curves use
    function tk() { return S.mode.graph === "par" ? ["Tmin", "Tmax", "Tstep"] : ["θmin", "θmax", "θstep"]; }
    function tree(L) { if (!L.t.length) return null; try { return E.parse(expand(L.t)); } catch (e) { return null; } }
    function curves() { // the turned-on curves: xy(t) gives the point, cols the table columns
      var cx = ctxG(), out = []; cx.vars = Object.assign({}, S.vars);
      var ev = function (tr, n, v) { cx.vars[n] = v; try { var r = E.run(tr, cx).value; return typeof r === "number" ? r : NaN; } catch (e) { return NaN; } };
      if (S.mode.graph === "par") S.P.forEach(function (q, i) {
        var a = tree(q.x), b = tree(q.y); if (!q.on || !a || !b) return;
        var X = function (t) { return ev(a, "T", t); }, Y = function (t) { return ev(b, "T", t); };
        out.push({ i: i, xy: function (t) { return [X(t), Y(t)]; }, label: "X" + SUB[i] + "T=" + q.x.t.map(tokText).join("") + "  Y" + SUB[i] + "T=" + q.y.t.map(tokText).join(""), cols: [["X" + SUB[i] + "T", X], ["Y" + SUB[i] + "T", Y]] });
      });
      if (S.mode.graph === "pol") S.R.forEach(function (q, i) {
        var a = tree(q); if (!q.on || !a) return;
        var r = function (t) { return ev(a, "θ", t); };
        out.push({ i: i, r: r, xy: function (t) { var v = r(t), w = S.mode.angle === "deg" ? t * Math.PI / 180 : t; return [v * Math.cos(w), v * Math.sin(w)]; }, label: "r" + SUB[i] + "=" + q.t.map(tokText).join(""), cols: [["r" + SUB[i], r]] });
      });
      return out;
    }
    function tRange() { var k = tk(); return { lo: S.win[k[0]], hi: S.win[k[1]], st: S.win[k[2]] }; }
    function snapT(t) { var R = tRange(), v = R.lo + Math.round((t - R.lo) / R.st) * R.st; return Number(Math.max(R.lo, Math.min(R.hi, v)).toPrecision(12)); }
    function setTWin(d) { S.win.Tmin = S.win["θmin"] = d[0]; S.win.Tmax = S.win["θmax"] = d[1]; S.win.Tstep = S.win["θstep"] = d[2]; }
    function fixTWin(was) { // switching RADIAN/DEGREE moves untouched T and θ windows to the new unit
      var o = was === "deg" ? T_DEG : T_RAD, n = S.mode.angle === "deg" ? T_DEG : T_RAD;
      [["Tmin", "Tmax", "Tstep"], ["θmin", "θmax", "θstep"]].forEach(function (k) { if (k.every(function (x, j) { return Math.abs(S.win[x] - o[j]) < 1e-9; })) k.forEach(function (x, j) { S.win[x] = n[j]; }); });
    }

    // ---------- commands ----------
    var NAV = ["@yeq", "@window", "@tblset", "@format", "@graph", "@trace", "@table", "@mode", "@quit", "@catalog"];
    function press(a, k) {
      if (opts.onPress) try { opts.onPress(a); } catch (e) {} // live class: the teacher's calculator sends each action to the students' copies
      var shifted = S.shift; if (a !== "@2nd" && a !== "@alpha") S.shift = "";
      if (a === "@xt") a = { par: "T", pol: "θ" }[S.mode.graph] || "X";
      if (a === "@2nd") { S.shift = shifted === "2nd" ? "" : "2nd"; return draw(); }
      if (a === "@alpha") { if (S.alock) { S.alock = false; S.shift = ""; } else S.shift = shifted === "alpha" ? "" : "alpha"; return draw(); }
      if (a === "@alock") { S.alock = true; S.shift = ""; return draw(); }
      if (a === "@none") return draw();
      if (a === SOON) { S.msg = { title: (k ? (shifted === "2nd" ? k[2] : shifted === "alpha" ? k[3] : k[1]) : "").toUpperCase(), text: "Programs, apps and a few other menus are coming in the next updates of Satya Calc 84." }; if (S.screen !== "msg") S.back = S.screen === "menu" ? "home" : S.screen; S.screen = "msg"; return draw(); }
      if (S.screen === "msg") { S.screen = S.msg.back || S.back || "home"; if (a === "@clear" || a === "@enter") return draw(); }
      if (S.screen === "err") return errKey(a);
      var nav = NAV.indexOf(a) >= 0 || a.indexOf("@menu:") === 0;
      if (S.screen === "menu" && !nav) return menuKey(a);
      if (S.screen === "mode" && !nav) { var ang = S.mode.angle; setKey(a, MODES, S.mode, S.modeAt); if (S.mode.angle !== ang) { fixTWin(ang); save(); } return; }
      if (S.screen === "format" && !nav) return setKey(a, FORMATS, S.fmt, S.fmtAt);
      if (S.screen === "ploted" && !nav) return setKey(a, PLOTROWS, S.plots[S.plotK], S.plotAt);
      if (S.screen === "wiz" && !nav) return wizKey(a);
      if (S.screen === "sted" && !nav) return stedKey(a);
      if (S.screen === "med" && !nav) return medKey(a);
      if (S.screen === "form" && !nav) return formKey(a);
      if (S.screen === "tdraw" && !nav) { S.screen = a === "@clear" ? "home" : "form"; return draw(); }
      if (a.indexOf("@menu:") === 0) { if (S.screen !== "menu") S.back = S.screen; S.menu = { id: a.slice(6), tab: 0, at: 0 }; S.screen = "menu"; return draw(); }
      switch (a) {
        case "@quit": S.screen = "home"; S.menu = null; S.sel = -1; S.g = null; return draw();
        case "@mode": S.screen = "mode"; S.modeAt = [0, 0]; return draw();
        case "@format": S.screen = "format"; S.fmtAt = [0, 0]; return draw();
        case "@catalog": if (S.screen !== "menu") S.back = S.screen; S.menu = { id: "catalog", tab: 0, at: S.cat }; S.screen = "menu"; return draw();
        case "@yeq": return openEd("yeq");
        case "@window": return openEd("window");
        case "@tblset": return openEd("tblset");
        case "@graph": S.screen = "graph"; S.g = { mode: "free", x: 0, y: (S.win.Ymin + S.win.Ymax) / 2, fi: 0, t: null }; S.g.x = snapX((S.win.Xmin + S.win.Xmax) / 2); return draw();
        case "@trace": S.screen = "graph"; startTrace(); return draw();
        case "@table": S.screen = "table"; S.tb = { row: 0, col: 0, top: S.tbl.start }; return draw();
        case "@rcl": S.msg = { title: "RCL", text: "Recall is coming soon. Type the letter (alpha + key) to use a stored value." }; S.back = S.screen; S.screen = "msg"; return draw();
      }
      if (a === "@sted") { S.screen = "sted"; S.se = S.se || { col: 0, row: 0, left: 0, top: 0, L: null }; S.se.L = null; return draw(); }
      if (a.indexOf("@w:") === 0) { var wt = a.slice(3); S.wz = { type: wt, at: 0, x: "L₁", y: "L₂", f: "", st: "" }; S.screen = "wiz"; return draw(); }
      if (a.indexOf("@medit:") === 0) { S.me = { n: a.slice(7), r: -1, c: 0, L: null, left: 0, top: 0 }; if (!S.mats[S.me.n]) S.mats[S.me.n] = [[0]]; S.screen = "med"; return draw(); }
      if (a.indexOf("@t:") === 0) return formOpen(a.slice(3));
      if (a.indexOf("@plot:") === 0) { S.plotK = +a.slice(6); S.plotAt = [0, 0]; S.screen = "ploted"; return draw(); }
      if (a === "@plotsoff" || a === "@plotson") { S.plots.forEach(function (pl) { pl.on = a === "@plotson"; }); save(); S.screen = "home"; S.hist.push({ in: [a === "@plotson" ? "PlotsOn" : "PlotsOff"], out: { text: "Done", html: "Done" }, label: 1 }); return draw(); }
      if (a === "@clrlists") { Object.keys(S.lists).forEach(function (k) { S.lists[k] = []; }); save(); S.screen = "home"; S.hist.push({ in: ["ClrAllLists"], out: { text: "Done", html: "Done" }, label: 1 }); return draw(); }
      if (a === "@z:stat") return zoomStat();
      if (a.indexOf("@z:") === 0) return zoom(a.slice(3));
      if (a === "@zbox") return zoom("box");
      if (a.indexOf("@c:") === 0) return calcStart(a.slice(3));
      if (S.screen === "graph") return graphKey(a);
      if (S.screen === "table") return tableKey(a);
      if (S.screen === "ed") return edKey(a);
      homeKey(a);
    }

    // ---------- typing into the current line (home entry or an editor line) ----------
    function line() { return S.screen === "ed" && S.ed ? S.ed.rows[S.ed.at].L : S.L; }
    function typeTok(t) {
      var L = line();
      // On the home screen, a line that starts with an operator works on the last answer, as on the TI-84.
      if (L === S.L && !L.t.length && ["+", "−", "×", "÷", "^", "²", "⁻¹", "!", "→", "³", " nPr ", " nCr ", "►Frac", "►Dec", "►DMS", "►F◄►D", "►n/d◄►Un/d", "►Rect", "►Polar"].indexOf(t) >= 0 && S.hist.length) { L.t = ["Ans"]; L.c = 1; }
      if (S.ins || L.c >= L.t.length) L.t.splice(L.c, 0, t); else L.t[L.c] = t;
      L.c++; S.entryAt = -1;
    }
    function lineEdit(a, L) {
      switch (a) {
        case "@left": L.c = Math.max(0, L.c - 1); return true;
        case "@right": L.c = Math.min(L.t.length, L.c + 1); return true;
        case "@del": if (L.c < L.t.length) L.t.splice(L.c, 1); else if (L.c > 0) { L.t.splice(L.c - 1, 1); L.c--; } return true;
        case "@back": if (L.c > 0) { L.t.splice(L.c - 1, 1); L.c--; } return true;
        case "@ins": S.ins = !S.ins; return true;
      }
      return false;
    }
    function homeKey(a) {
      if (S.sel >= 0) { // a line of the history is picked with ▲ ▼
        if (a === "@up") { S.sel = Math.min(S.sel + 1, S.hist.length * 2 - 1); return draw(); }
        if (a === "@down") { S.sel--; return draw(); }
        if (a === "@enter") { var h = S.hist[S.hist.length - 1 - (S.sel >> 1)], t = S.sel % 2 === 0 ? (h.block ? [] : safeTok(h.out.text)) : h.label ? [] : h.in.slice(); S.sel = -1; t.forEach(typeTok); return draw(); }
        S.sel = -1; if (a === "@clear") return draw();
      }
      if (lineEdit(a, S.L)) return draw();
      switch (a) {
        case "@up": if (S.hist.length) S.sel = 0; return draw();
        case "@down": return draw();
        case "@clear": if (S.L.t.length) S.L = { t: [], c: 0 }; else S.hist = []; S.entryAt = -1; save(); return draw();
        case "@entry": if (!S.entries.length) return draw(); S.entryAt = (S.entryAt + 1) % S.entries.length; S.L = { t: S.entries[S.entries.length - 1 - S.entryAt].slice(), c: 0 }; S.L.c = S.L.t.length; return draw();
        case "@enter": return enter();
        case "@about": case "@clrhome": case "@clrvars": case "@reset": return memCmd(a);
      }
      if (a[0] === "@") return draw();
      typeTok(a); draw();
    }
    function safeTok(text) { try { return E.tokenize(String(text).replace(/ /g, "").replace(/ᴇ-/g, "ᴇ⁻")); } catch (e) { return []; } }
    // Window and table settings can be used in sums (VARS ► Window…): they become their numbers.
    function expand(toks) {
      var V = { Xmin: S.win.Xmin, Xmax: S.win.Xmax, Xscl: S.win.Xscl, Ymin: S.win.Ymin, Ymax: S.win.Ymax, Yscl: S.win.Yscl, TblStart: S.tbl.start, "ΔTbl": S.tbl.step }, out = [];
      toks.forEach(function (t) { if (V[t] != null) { out.push("("); safeTok(String(V[t])).forEach(function (x) { out.push(x === "−" ? "⁻" : x); }); out.push(")"); } else out.push(t); });
      return out;
    }
    function enter() {
      var toks = S.L.t.length ? S.L.t.slice() : S.entries.length ? S.entries[S.entries.length - 1].slice() : [];
      if (!toks.length) return draw();
      try {
        var r = E.run(E.parse(expand(toks)), ctxG());
        S.ans = r.value; var shown = E.show(r, S.mode); S.hist.push({ in: toks, out: shown, block: !!shown.block });
        S.L = { t: [], c: 0 };
      } catch (e) {
        if (!(e instanceof E.CalcError)) { console.error(e); e = new E.CalcError("SYNTAX"); }
        S.err = { name: e.name, pos: e.pos, toks: toks, at: 0 }; S.screen = "err";
      }
      S.entries.push(toks); if (S.entries.length > 20) S.entries.shift(); S.entryAt = -1;
      if (S.hist.length > 40) S.hist.shift();
      save(); draw();
    }
    function errKey(a) {
      var go = function (quit) {
        var e = S.err; S.err = null;
        if (e.ed) { if (quit) { S.screen = "home"; return draw(); } S.screen = e.back || (S.ed ? "ed" : "home"); return draw(); }
        S.screen = "home";
        if (quit) S.L = { t: [], c: 0 }; else S.L = { t: e.toks.slice(), c: e.pos >= 0 ? Math.min(e.pos, e.toks.length) : e.toks.length };
        draw();
      };
      if (a === "1" || a === "@quit" || a === "@clear") return go(true);
      if (a === "2") return go(false);
      if (a === "@up" || a === "@down") { S.err.at = 1 - S.err.at; return draw(); }
      if (a === "@enter") return go(S.err.at === 0);
      draw();
    }
    function menuItems() {
      if (S.menu.id === "catalog") return [["CATALOG", CATALOG.map(function (t) { return [t.trim() || t, t]; })]];
      if (S.menu.id === "matrix") {
        var MSN = E.MS, dimTxt = function (n) { var m = S.mats[n]; return m ? " " + m.length + "×" + m[0].length : ""; };
        MENUS.matrix[0][1] = MSN.map(function (n) { return [n + dimTxt(n), n]; });
        MENUS.matrix[2][1] = MSN.map(function (n) { return [n + dimTxt(n), "@medit:" + n]; });
      }
      if (S.menu.id === "calc" && isP()) return MENUS[S.mode.graph === "par" ? "calcP" : "calcR"];
      return MENUS[S.menu.id];
    }
    function menuKey(a) {
      var tabs = menuItems(), m = S.menu, items = tabs[m.tab][1];
      var pick = function (i) {
        var it = items[i]; if (!it) return draw(); if (m.id === "catalog") S.cat = i;
        S.screen = S.back || "home"; S.menu = null;
        if (it[1][0] === "@") return press(it[1]);
        if (S.screen === "sted") { stedType(it[1]); return draw(); }
        if (S.screen === "med") { S.me.L = S.me.L || { t: [], c: 0 }; S.me.L.t.splice(S.me.L.c, 0, it[1]); S.me.L.c++; return draw(); }
        if (S.screen === "form") { formType(it[1]); return draw(); }
        if (S.screen !== "ed") S.screen = "home"; // a token goes into the Y=/WINDOW line being edited, or the home screen
        typeTok(it[1]); draw();
      };
      if (a === "@clear") { S.screen = S.back || "home"; S.menu = null; return draw(); }
      if (a === "@up") { m.at = (m.at - 1 + items.length) % items.length; return draw(); }
      if (a === "@down") { m.at = (m.at + 1) % items.length; return draw(); }
      if (a === "@left" || a === "@right") { m.tab = (m.tab + (a === "@left" ? -1 : 1) + tabs.length) % tabs.length; m.at = 0; return draw(); }
      if (a === "@enter") return pick(m.at);
      if (m.id === "catalog" && /^[A-Zθ]$/.test(a)) { var j = items.findIndex(function (it) { return it[0].replace(/^►/, "").toUpperCase().indexOf(a) === 0; }); if (j >= 0) m.at = j; return draw(); }
      var n = "1234567890ABCDEFGHIJ".indexOf(a); if (n >= 0 && m.id !== "catalog") return pick(n);
      draw();
    }
    function setKey(a, LIST, obj, at) {
      var row = LIST[at[0]];
      if (a === "@clear") { S.screen = "home"; return draw(); }
      var cur = function (r) { var R = LIST[r]; return Math.max(0, R[1].findIndex(function (o) { return o[0] === obj[R[0]]; })); };
      if (a === "@up") { at[0] = (at[0] - 1 + LIST.length) % LIST.length; at[1] = cur(at[0]); }
      else if (a === "@down") { at[0] = (at[0] + 1) % LIST.length; at[1] = cur(at[0]); }
      else if (a === "@left") at[1] = Math.max(0, at[1] - 1);
      else if (a === "@right") at[1] = Math.min(row[1].length - 1, at[1] + 1);
      else if (a === "@enter") { obj[row[0]] = row[1][at[1]][0]; save(); }
      draw();
    }
    function memCmd(a) {
      if (a === "@about") { S.msg = { title: "ABOUT", text: "Satya Calc 84 · version 4 (home screen maths, graphs, tables, CALC, lists, statistics, tests, distributions, matrices). A TI-84-style calculator made by Satya Academy for students. satyaacademy.org", back: "home" }; S.screen = "msg"; return draw(); }
      if (a === "@clrhome") S.hist = [];
      if (a === "@clrvars") { S.vars = {}; S.hist.push({ in: ["Clear variables"], out: { text: "Done", html: "Done" }, label: 1 }); }
      if (a === "@reset") { S.vars = {}; S.ans = 0; S.hist = []; S.entries = []; S.mode = Object.assign({}, DEF_MODE); S.win = Object.assign({}, DEF_WIN); S.fmt = Object.assign({}, DEF_FMT); S.tbl = { start: 0, step: 1 };
        S.Y.forEach(function (y) { y.t = []; y.c = 0; y.on = true; }); S.R.forEach(function (y) { y.t = []; y.c = 0; y.on = true; }); S.P.forEach(function (q) { q.on = true; q.x.t = []; q.y.t = []; }); Object.keys(S.lists).forEach(function (k) { S.lists[k] = []; }); S.mats = {}; S.plots.forEach(function (pl) { pl.on = false; }); S.msg = { title: "", text: "RAM Cleared", back: "home", center: 1 }; S.screen = "msg"; }
      save(); draw();
    }

    // ---------- editors: Y=, WINDOW, TBLSET ----------
    function numRow(label, val) { var t = safeTok(E.numText(val, {})); return { label: label, L: { t: t, c: t.length }, num: true, fresh: true }; }
    function openEd(kind) {
      if (kind === "yeq" && S.mode.graph === "seq") { S.msg = { title: "Y=", text: "Sequence graphs are coming soon. Set MODE to FUNCTION, PARAMETRIC or POLAR." }; S.back = "home"; S.screen = "msg"; return draw(); }
      var rows;
      if (kind === "yeq" && S.mode.graph === "par") { rows = []; S.P.forEach(function (q, i) { q.x.c = q.x.t.length; q.y.c = q.y.t.length; rows.push({ label: "X" + SUB[i] + "T=", L: q.x, y: q, i: i }, { label: "Y" + SUB[i] + "T=", L: q.y, y: q, i: i }); }); }
      else if (kind === "yeq" && S.mode.graph === "pol") rows = S.R.map(function (y, i) { y.c = y.t.length; return { label: "r" + SUB[i] + "=", L: y, y: y, i: i }; });
      else if (kind === "yeq") rows = S.Y.map(function (y, i) { y.c = y.t.length; return { label: E.YS[i] + "=", L: y, y: y, i: i }; });
      else if (kind === "window") rows = (isP() ? tk() : []).concat(["Xmin", "Xmax", "Xscl", "Ymin", "Ymax", "Yscl"]).map(function (k) { return Object.assign(numRow(k + "=", S.win[k]), { key: k }); });
      else rows = [Object.assign(numRow("TblStart=", S.tbl.start), { key: "start" }), Object.assign(numRow("ΔTbl=", S.tbl.step), { key: "step" })];
      S.ed = { kind: kind, rows: rows, at: 0, eq: false }; S.screen = "ed"; draw();
    }
    function commitRow(r) { // window/tblset numbers are worked out when you leave the line
      if (!r || !r.num) return true;
      try {
        var v = E.run(E.parse(expand(r.L.t)), { vars: S.vars, ans: S.ans, mode: S.mode }).value; if (typeof v !== "number") throw new E.CalcError("DATA TYPE");
        if (S.ed.kind === "window") { if (((r.key === "Xscl" || r.key === "Yscl") && v < 0) || (/step$/.test(r.key) && v === 0)) throw new E.CalcError("DOMAIN"); S.win[r.key] = v; }
        else { if (r.key === "step" && v === 0) throw new E.CalcError("DOMAIN"); S.tbl[r.key] = v; }
        r.L.t = safeTok(E.numText(v, {})); r.L.c = r.L.t.length; r.fresh = true; save(); return true;
      } catch (e) { S.err = { name: e.name || "SYNTAX", pos: -1, toks: [], at: 0, ed: 1 }; S.screen = "err"; draw(); return false; }
    }
    function edKey(a) {
      var ed = S.ed, r = ed.rows[ed.at];
      if (ed.eq) { // the "=" of a Y= line is picked: enter turns the function on or off
        if (a === "@enter") { r.y.on = !r.y.on; save(); return draw(); }
        if (a === "@left") return draw();
        ed.eq = false;
        if (a === "@right") { r.L.c = 0; return draw(); }
      }
      if (a === "@left" && r.y && r.L.c === 0) { ed.eq = true; return draw(); }
      if (lineEdit(a, r.L)) { r.fresh = false; return draw(); }
      if (a === "@up" || a === "@down" || a === "@enter") {
        if (!commitRow(r)) return;
        ed.at = Math.max(0, Math.min(ed.rows.length - 1, ed.at + (a === "@up" ? -1 : 1))); var n = ed.rows[ed.at]; n.L.c = n.L.t.length; if (n.num) n.fresh = true; save(); return draw();
      }
      if (a === "@clear") { r.L.t = []; r.L.c = 0; r.fresh = false; save(); return draw(); }
      if (a[0] === "@") return draw();
      if (r.num && r.fresh) { r.L.t = []; r.L.c = 0; } // typing over a window number replaces it
      r.fresh = false;
      typeTok(a); save(); draw();
    }

    // ---------- graph ----------
    function dX() { return (S.win.Xmax - S.win.Xmin) / (GW - 1); }
    function dY() { return (S.win.Ymax - S.win.Ymin) / (GH - 1); }
    function snapX(x) { var d = dX(), v = S.win.Xmin + Math.round((x - S.win.Xmin) / d) * d; return Math.abs(v) < d * 1e-9 ? 0 : Number(v.toPrecision(12)); }
    function okWin() { var R = isP() ? tRange() : null; return S.win.Xmin < S.win.Xmax && S.win.Ymin < S.win.Ymax && (!R || (R.lo < R.hi && R.st > 0)); }
    function startTrace() {
      var fs = isP() ? curves() : onFns();
      S.g = S.g || { mode: "free", x: (S.win.Xmin + S.win.Xmax) / 2, y: 0, fi: 0 };
      S.g.mode = "trace"; S.g.calc = null; S.g.out = null; S.g.num = null; S.g.note = "";
      if (!fs.length) { S.g.mode = "free"; return; }
      S.g.fi = Math.min(S.g.fi || 0, fs.length - 1);
      if (!(S.g.x >= S.win.Xmin && S.g.x <= S.win.Xmax)) S.g.x = (S.win.Xmin + S.win.Xmax) / 2;
      S.g.x = snapX(S.g.x);
      if (isP()) { var R = tRange(); S.g.t = S.g.t != null && S.g.t >= R.lo && S.g.t <= R.hi ? S.g.t : R.lo; }
    }
    function curF() { var fs = isP() ? curves() : onFns(); return fs[Math.min(S.g.fi, fs.length - 1)] || null; }
    function yAt(f, x) { return E.fx(f.tree, x, ctxG()); }
    function graphKey(a) {
      var g = S.g, fs = isP() ? curves() : onFns();
      if (g.num) { // typing an X value while tracing or in CALC
        if (lineEdit(a, g.num)) return draw();
        if (a === "@clear") { g.num = null; return draw(); }
        if (a === "@enter") {
          var ok = false;
          try { var v = E.run(E.parse(expand(g.num.t)), { vars: S.vars, ans: S.ans, mode: S.mode }).value; if (typeof v !== "number") throw 0;
            var TR = isP() ? tRange() : null;
            if (TR) { if (v < TR.lo || v > TR.hi) g.note = "ERR:INVALID — " + tv() + " is outside " + tk()[0] + " to " + tk()[1]; else { g.t = v; ok = true; } }
            else if (v < S.win.Xmin || v > S.win.Xmax) g.note = "ERR:INVALID — X is outside the window"; else { g.x = v; ok = true; } } catch (e) { g.note = "ERR:SYNTAX"; }
          g.num = null;
          if (ok && g.calc) return calcStep();
          return draw();
        }
        if (a[0] !== "@") { g.num.t.splice(g.num.c, 0, a); g.num.c++; }
        return draw();
      }
      g.note = "";
      if (a === "@clear") { if (g.calc || g.out) { g.calc = null; g.out = null; return draw(); } S.screen = "home"; S.g = null; return draw(); }
      if (g.mode === "free") {
        if (a === "@left") g.x -= dX(); else if (a === "@right") g.x += dX(); else if (a === "@up") g.y += dY(); else if (a === "@down") g.y -= dY();
        else if (a === "@enter") { S.vars.X = g.x; S.vars.Y = g.y; save(); }
        g.x = Math.max(S.win.Xmin, Math.min(S.win.Xmax, g.x)); g.y = Math.max(S.win.Ymin, Math.min(S.win.Ymax, g.y));
        return draw();
      }
      if (!fs.length) return draw();
      if (isP() && (a === "@left" || a === "@right")) { g.t = snapT(g.t + (a === "@left" ? -1 : 1) * tRange().st); g.out = null; return draw(); }
      if (isP() && a === "@enter" && !g.calc) { var q = curF(), p = q.xy(g.t); S.vars[tv()] = g.t; S.vars.X = p[0]; S.vars.Y = p[1]; save(); return draw(); }
      if (a === "@left" || a === "@right") {
        g.x = snapX(g.x + (a === "@left" ? -1 : 1) * dX());
        if (g.x < S.win.Xmin - 1e-9 || g.x > S.win.Xmax + 1e-9) { var sh = (a === "@left" ? -1 : 1) * (S.win.Xmax - S.win.Xmin) / 2; S.zprev = Object.assign({}, S.win); S.win.Xmin += sh; S.win.Xmax += sh; save(); } // the screen moves along
        g.out = null; return draw();
      }
      if (a === "@up" || a === "@down") { g.fi = (g.fi + (a === "@up" ? -1 : 1) + fs.length) % fs.length; g.out = null; return draw(); }
      if (a === "@enter") { if (g.calc) return calcStep(); var f = curF(); if (f) { S.vars.X = g.x; S.vars.Y = yAt(f, g.x); save(); } return draw(); }
      if (/^[0-9.⁻π(]$/.test(a)) { g.num = { t: [a], c: 1 }; return draw(); } // type an X to jump there
      draw();
    }
    function zoom(k) {
      var w = S.win, prev = Object.assign({}, w), fs = onFns(), set = function (o) { Object.assign(w, o); };
      switch (k) {
        case "box": S.msg = { title: "ZBOX", text: "ZBox is coming soon. Use Zoom In, or type the numbers in WINDOW." }; S.back = "home"; S.screen = "msg"; return draw();
        case "std": set(DEF_WIN); setTWin(S.mode.angle === "deg" ? T_DEG : T_RAD); break;
        case "dec": set({ Xmin: -6.6, Xmax: 6.6, Xscl: 1, Ymin: -4.1, Ymax: 4.1, Yscl: 1 }); break;
        case "int": { var cx = Math.round((w.Xmin + w.Xmax) / 2), cy = Math.round((w.Ymin + w.Ymax) / 2); set({ Xmin: cx - 132, Xmax: cx + 132, Xscl: 10, Ymin: cy - 82, Ymax: cy + 82, Yscl: 10 }); break; }
        case "trig": { var t = S.mode.angle === "deg" ? 352.5 : 352.5 * Math.PI / 180; set({ Xmin: -t, Xmax: t, Xscl: S.mode.angle === "deg" ? 90 : Math.PI / 2, Ymin: -4, Ymax: 4, Yscl: 1 }); break; }
        case "in": case "out": { var f = k === "in" ? 1 / 4 : 4, free = S.screen === "graph" && S.g && S.g.mode === "free", mx = free ? S.g.x : (w.Xmin + w.Xmax) / 2, my = free ? S.g.y : (w.Ymin + w.Ymax) / 2;
          var hx = (w.Xmax - w.Xmin) / 2 * f, hy = (w.Ymax - w.Ymin) / 2 * f; set({ Xmin: mx - hx, Xmax: mx + hx, Ymin: my - hy, Ymax: my + hy }); break; }
        case "sq": { var ppx = (w.Xmax - w.Xmin) / (GW - 1), ppy = (w.Ymax - w.Ymin) / (GH - 1), c2;
          if (ppx > ppy) { c2 = (w.Ymin + w.Ymax) / 2; var hh = ppx * (GH - 1) / 2; set({ Ymin: c2 - hh, Ymax: c2 + hh }); } else { c2 = (w.Xmin + w.Xmax) / 2; var hw = ppy * (GW - 1) / 2; set({ Xmin: c2 - hw, Xmax: c2 + hw }); } break; }
        case "fit": { var lo = Infinity, hi = -Infinity;
          if (isP()) { var TRf = tRange(); curves().forEach(function (q) { for (var t = TRf.lo, n = 0; t <= TRf.hi + 1e-12 && n < 20000; t += TRf.st, n++) { var y = q.xy(t)[1]; if (isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } }); fs = []; }
          fs.forEach(function (fn) { for (var px = 0; px < GW; px++) { var y = yAt(fn, w.Xmin + px * dX()); if (isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } });
          if (isFinite(lo)) { if (hi === lo) { hi += 1; lo -= 1; } set({ Ymin: lo, Ymax: hi }); } break; }
        case "q1": set({ Xmin: 0, Xmax: (w.Xmax - w.Xmin) / 2, Ymin: 0, Ymax: (w.Ymax - w.Ymin) / 2 }); break;
        case "f2": set({ Xmin: -6.6, Xmax: 6.6, Xscl: 1, Ymin: -4.1, Ymax: 4.1, Yscl: 1 }); break;   // steps of 1/20 on this screen
        case "f3": set({ Xmin: -4.4, Xmax: 4.4, Xscl: 1, Ymin: -2.7333333333, Ymax: 2.7333333333, Yscl: 1 }); break; // steps of 1/30
        case "prev": if (S.zprev) set(S.zprev); break;
        case "sto": S.zsto = Object.assign({}, w); save(); S.screen = "graph"; if (!S.g) S.g = { mode: "free", x: 0, y: 0, fi: 0 }; return draw();
        case "rcl": if (S.zsto) set(S.zsto); break;
      }
      S.zprev = prev; save();
      var keep = S.screen === "graph" && S.g && S.g.mode === "trace";
      S.screen = "graph"; S.g = { mode: "free", x: snapX((w.Xmin + w.Xmax) / 2), y: (w.Ymin + w.Ymax) / 2, fi: 0 };
      if (keep) startTrace();
      draw();
    }

    // ---------- CALC: value, zero, minimum, maximum, intersect, dy/dx, ∫f(x)dx ----------
    var PROMPTS = { value: ["X="], zero: ["Left Bound?", "Right Bound?", "Guess?"], min: ["Left Bound?", "Right Bound?", "Guess?"], max: ["Left Bound?", "Right Bound?", "Guess?"],
      int: ["First curve?", "Second curve?", "Guess?"], dydx: [""], dydt: [""], dxdt: [""], drdt: [""], integ: ["Lower Limit?", "Upper Limit?"] };
    function calcStart(type) {
      if (!(isP() ? curves() : onFns()).length) { S.msg = { title: "CALC", text: "Turn on a function in Y= first." }; S.back = "home"; S.screen = "msg"; return draw(); }
      if (type === "int" && onFns().length < 2) { S.msg = { title: "INTERSECT", text: "Intersect needs two functions turned on in Y=." }; S.back = "home"; S.screen = "msg"; return draw(); }
      S.screen = "graph"; startTrace(); S.g.calc = { type: type, step: 0, pts: [] }; S.g.out = null; S.g.shade = null;
      if (type === "value") S.g.num = { t: [], c: 0 };
      draw();
    }
    function calcStep() {
      var g = S.g, c = g.calc;
      c.pts.push({ x: g.x, t: g.t, fi: g.fi, f: curF() });
      if (c.pts.length < PROMPTS[c.type].length) { c.step = c.pts.length; if (c.type === "int" && c.step === 1) g.fi = (g.fi + 1) % onFns().length; return draw(); }
      try {
        var r = solve(c);
        g.out = r; if (r.t != null) { g.t = r.t; S.vars[tv()] = r.t; } if (r.x != null) { g.x = r.x; S.vars.X = r.x; } if (r.y != null) S.vars.Y = r.y; if (r.v != null) S.ans = r.v;
        if (c.type === "int") g.fi = c.pts[0].fi;
      } catch (e) { g.out = { label: e.message && /^ERR/.test(e.message) ? e.message : "ERR:NO SIGN CHNG" }; }
      g.calc = null; save(); draw();
    }
    function solveP(c) { // parametric and polar: value and slopes at the traced T (or θ)
      var q = c.pts[0].f, t = c.pts[0].t, h = 1e-5 * Math.max(1, Math.abs(t)), d = function (fn) { return (fn(t + h) - fn(t - h)) / (2 * h); };
      var X = function (s) { return q.xy(s)[0]; }, Y = function (s) { return q.xy(s)[1]; }, p = q.xy(t);
      if (c.type === "value") return { label: tv() + "=" + short(t) + (q.r ? "  r=" + short(q.r(t)) : ""), t: t, x: p[0], y: p[1] };
      var v = c.type === "dydx" ? d(Y) / d(X) : c.type === "dydt" ? d(Y) : c.type === "dxdt" ? d(X) : d(q.r);
      return { label: { dydx: "dy/dx=", dydt: "dy/dt=", dxdt: "dx/dt=", drdt: "dr/dθ=" }[c.type] + short(v), v: v };
    }
    function solve(c) {
      if (isP()) return solveP(c);
      var P = c.pts, f = P[P.length - 1].f, F1 = function (x) { return yAt(f, x); };
      if (c.type === "value") return { label: "", x: P[0].x, y: F1(P[0].x) };
      if (c.type === "dydx") { var x0 = P[0].x, d = (F1(x0 + 1e-3) - F1(x0 - 1e-3)) / 2e-3; return { label: "dy/dx=" + short(d), v: d, dydx: 1 }; }
      if (c.type === "integ") {
        var a = P[0].x, b = P[1].x, lo = Math.min(a, b), hi = Math.max(a, b), v = lo === hi ? 0 : E.integrate(F1, lo, hi) * (a <= b ? 1 : -1);
        S.g.shade = { f: P[0].f, a: lo, b: hi }; return { label: "∫f(x)dx=" + short(v), v: v };
      }
      var L = Math.min(P[0].x, P[1].x), R = Math.max(P[0].x, P[1].x), G = P[2].x;
      if (c.type === "min" || c.type === "max") {
        if (L === R) throw new Error("ERR:BOUND");
        var s = c.type === "min" ? 1 : -1, xm = E.golden(function (x) { var y = F1(x); return isFinite(y) ? s * y : Infinity; }, L, R);
        return { label: c.type === "min" ? "Minimum" : "Maximum", x: xm, y: F1(xm) };
      }
      var H = F1;
      if (c.type === "int") { // the two curves picked; look out from the guess for where they cross
        var f1 = P[0].f, f2 = P[1].f; H = function (x) { return yAt(f1, x) - yAt(f2, x); };
        var st = dX(), h0 = H(G); L = R = G;
        if (h0 !== 0) { for (var k = 1; k <= GW * 4; k++) { var l = G - k * st, r = G + k * st; if (H(l) * h0 <= 0) { L = l; R = l + st; break; } if (H(r) * h0 <= 0) { L = r - st; R = r; break; } } if (L === R) throw new Error("ERR:NO SIGN CHNG"); }
      }
      var hl = H(L), hr = H(R);
      if (!(hl * hr <= 0)) throw new Error("ERR:NO SIGN CHNG");
      for (var it = 0; it < 200 && R - L > 1e-13 * Math.max(1, Math.abs(L)); it++) { var m = (L + R) / 2, hm = H(m); if (hm === 0) { L = R = m; break; } if (hl * hm < 0) { R = m; } else { L = m; hl = hm; } }
      var xz = (L + R) / 2; if (Math.abs(xz) < 1e-11) xz = 0; xz = Number(xz.toPrecision(13));
      var yz = c.type === "zero" ? 0 : yAt(P[0].f, xz);
      return { label: c.type === "zero" ? "Zero" : "Intersection", x: xz, y: Math.abs(yz) < 1e-11 ? 0 : yz };
    }

    // ---------- lists: the STAT editor ----------
    var LN = ["L₁", "L₂", "L₃", "L₄", "L₅", "L₆"];
    function stedType(t) { var se = S.se; if (!se.L) se.L = { t: [], c: 0 }; se.L.t.splice(se.L.c, 0, t); se.L.c++; }
    function stedKey(a) {
      var se = S.se, name = LN[se.col], list = S.lists[name];
      if (se.L) { // typing a value for the cell
        if (lineEdit(a, se.L)) return draw();
        if (a === "@clear") { se.L = null; return draw(); }
        if (a === "@enter" || a === "@down" || a === "@up") {
          if (se.row < 0) { se.L = null; return draw(); }
          try { var v = E.run(E.parse(expand(se.L.t)), ctxG()).value; if (typeof v !== "number") throw new E.CalcError("DATA TYPE");
            if (se.row >= list.length) { list.push(v); se.row = list.length - 1; } else list[se.row] = v; se.L = null; save();
          } catch (e) { S.err = { name: e.name || "SYNTAX", pos: -1, toks: [], at: 0, ed: 1 }; S.err.back = "sted"; S.screen = "err"; se.L = null; return draw(); }
          if (a !== "@up") se.row = Math.min(list.length, se.row + 1); else se.row = Math.max(0, se.row - 1);
          return draw();
        }
        if (a[0] !== "@") stedType(a);
        return draw();
      }
      switch (a) {
        case "@up": se.row = Math.max(-1, se.row - 1); break;
        case "@down": se.row = Math.min(list.length, se.row + 1); break;
        case "@left": se.col = Math.max(0, se.col - 1); se.row = Math.min(se.row, S.lists[LN[se.col]].length); break;
        case "@right": se.col = Math.min(5, se.col + 1); se.row = Math.min(se.row, S.lists[LN[se.col]].length); break;
        case "@del": case "@back": if (se.row >= 0 && se.row < list.length) { list.splice(se.row, 1); save(); } break;
        case "@clear": if (se.row < 0) { S.lists[name] = []; save(); } else { se.L = { t: [], c: 0 }; } break;
        case "@enter": if (se.row >= 0) { se.L = { t: se.row < list.length ? safeTok(E.numText(list[se.row], {})) : [], c: 0 }; se.L.c = se.L.t.length; } break;
        default: if (a[0] !== "@" && se.row >= 0) { se.L = { t: [], c: 0 }; stedType(a); }
      }
      se.left = Math.max(Math.min(se.left, se.col), se.col - 2);
      draw();
    }
    function drawSted() {
      var se = S.se, cols = LN.slice(se.left, se.left + 3), top = Math.max(0, Math.min(se.row - 3, 9999));
      if (se.row < top) top = Math.max(0, se.row);
      var html = '<table class="sc84-tbl"><tr>' + cols.map(function (n, j) { return '<th class="' + (se.left + j === se.col && se.row < 0 ? "hl" : "") + '">' + n + "</th>"; }).join("") + "</tr>";
      for (var r = top; r < top + 6; r++) html += "<tr>" + cols.map(function (n, j) { var L = S.lists[n], c = se.left + j === se.col && r === se.row; return '<td class="' + (c ? "hl" : "") + '">' + (r < L.length ? cell(L[r]) : c ? "&nbsp;" : r === L.length ? "-----" : "") + "</td>"; }).join("") + "</tr>";
      var nm = LN[se.col];
      body.innerHTML = html + '</table><div class="sc84-gl">' + (se.row < 0 ? esc(nm) + "=" + (S.lists[nm].length ? "{" + esc(S.lists[nm].slice(0, 4).map(function (v) { return cell(v); }).join(",")) + (S.lists[nm].length > 4 ? "…" : "") + "}" : '<span class="soon">CLEAR empties this list</span>')
        : esc(nm) + "(" + (se.row + 1) + ")=" + (se.L ? lineHtml(se.L, true) : esc(se.row < S.lists[nm].length ? short(S.lists[nm][se.row]) : ""))) + "</div>";
    }
    // ---------- STAT CALC wizards (1-Var, 2-Var, regressions) ----------
    function wizRows() {
      var t = S.wz.type, rows = [["x", (t === "1var" ? "List:" : "Xlist:"), LN]];
      if (t !== "1var") rows.push(["y", "Ylist:", LN]);
      rows.push(["f", "FreqList:", [""].concat(LN)]);
      if (t !== "1var" && t !== "2var") rows.push(["st", "Store RegEQ:", [""].concat(E.YS)]);
      rows.push(["go", "Calculate", null]);
      return rows;
    }
    function wizKey(a) {
      var rows = wizRows(), w = S.wz, r = rows[w.at];
      if (a === "@clear") { S.screen = "home"; return draw(); }
      if (a === "@up") w.at = (w.at - 1 + rows.length) % rows.length;
      else if (a === "@down") w.at = (w.at + 1) % rows.length;
      else if ((a === "@left" || a === "@right") && r[2]) { var o = r[2], k = o.indexOf(w[r[0]]); w[r[0]] = o[(k + (a === "@left" ? -1 : 1) + o.length) % o.length]; }
      else if (a === "@enter" && r[0] === "go") return statRun();
      else if (a === "@enter") w.at = Math.min(rows.length - 1, w.at + 1);
      draw();
    }
    function drawWiz() {
      var rows = wizRows(), w = S.wz;
      body.innerHTML = '<div class="sc84-mode"><div class="row"><b>' + esc(REG[w.type]) + "</b></div>" + rows.map(function (r, i) {
        var val = r[2] ? '<span class="' + (w.at === i ? "set" : "") + '">' + (w[r[0]] ? esc(w[r[0]]) : "&nbsp;&nbsp;") + "</span>" + (w.at === i ? " ◀▶" : "") : "";
        return '<div class="row">' + (r[0] === "go" ? '<span class="' + (w.at === i ? "set" : "") + '">Calculate</span>' : "<em>" + esc(r[1]) + "</em> " + val) + "</div>";
      }).join("") + "</div>";
    }
    function statRun() {
      var w = S.wz, X = S.lists[w.x], Y = w.y ? S.lists[w.y] : null, Fq = w.f ? S.lists[w.f] : null, lines = [], N = function (v) { return isFinite(v) ? E.numText(v, S.mode) : "undef"; };
      try {
        if (w.type === "1var") {
          var o = E.STAT.oneVar(X, Fq);
          lines = [["x̄", o.mean], ["Σx", o.sum], ["Σx²", o.sum2], ["Sx", o.Sx], ["σx", o.sx], ["n", o.n], ["minX", o.min], ["Q₁", o.Q1], ["Med", o.med], ["Q₃", o.Q3], ["maxX", o.max]];
          S.statv = o;
        } else if (w.type === "2var") {
          var t = E.STAT.twoVar(X, Y, Fq);
          lines = [["x̄", t.xmean], ["Σx", t.sumx], ["Σx²", t.sumx2], ["Sx", t.Sx], ["σx", t.sx], ["ȳ", t.ymean], ["Σy", t.sumy], ["Σy²", t.sumy2], ["Sy", t.Sy], ["σy", t.sy], ["Σxy", t.sumxy], ["n", t.n], ["minX", t.minX], ["maxX", t.maxX], ["minY", t.minY], ["maxY", t.maxY]];
        } else {
          var g = E.STAT.regress(w.type, X, Y, Fq);
          lines = [["", g.eq]].concat("abcde".split("").filter(function (k) { return g[k] != null; }).map(function (k) { return [k, g[k]]; }));
          if (g.R2 != null) lines.push(["R²", g.R2]); else lines.push(["r²", g.r2], ["r", g.r]);
          if (w.st) { var Yi = E.YS.indexOf(w.st); S.Y[Yi].t = regTokens(w.type, g); S.Y[Yi].on = true; }
        }
      } catch (e) { S.err = { name: e.name || "STAT", pos: -1, toks: [], at: 0, ed: 1, back: "wiz" }; S.screen = "err"; return draw(); }
      var html = lines.map(function (l) { return l[0] ? "<div>" + esc(l[0]) + "=" + esc(N(l[1])) + "</div>" : "<div>" + esc(l[1]) + "</div>"; }).join("");
      var cmd = REG[w.type] + " " + w.x + (w.y && w.type !== "1var" ? "," + w.y : "") + (w.f ? "," + w.f : "") + (w.st ? "," + w.st : "");
      S.hist.push({ in: [cmd], out: { text: "", html: html }, label: 1, block: 1 }); S.screen = "home"; save(); draw();
    }
    function regTokens(type, g) {
      var n = function (v) { return "(" + Number(v.toPrecision(10)).toString().replace("e", "E").replace("E+", "E") + ")"; };
      var src = { med: function () { return n(g.a) + "X+" + n(g.b); }, lin: function () { return n(g.a) + "X+" + n(g.b); }, lina: function () { return n(g.a) + "+" + n(g.b) + "X"; }, quad: function () { return n(g.a) + "X²+" + n(g.b) + "X+" + n(g.c); },
        cubic: function () { return n(g.a) + "X^3+" + n(g.b) + "X²+" + n(g.c) + "X+" + n(g.d); }, quart: function () { return n(g.a) + "X^4+" + n(g.b) + "X^3+" + n(g.c) + "X²+" + n(g.d) + "X+" + n(g.e); },
        ln: function () { return n(g.a) + "+" + n(g.b) + "ln(X)"; }, exp: function () { return n(g.a) + "*" + n(g.b) + "^X"; }, pwr: function () { return n(g.a) + "*X^" + n(g.b); } }[type]();
      return safeTok(src);
    }
    // ---------- stat plots ----------
    function plotData(pl) { var xs = S.lists[pl.x] || [], ys = S.lists[pl.y] || []; return { xs: xs, ys: ys }; }
    function drawPlots(c, PX, PY, dpr, cv) {
      var w = S.win;
      S.plots.forEach(function (pl, k) {
        if (!pl.on) return; var d = plotData(pl), col = PLOTCOL[k]; if (!d.xs.length) return;
        c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 1.5 * dpr;
        var mark = function (x, y) { var px = PX(x), py = PY(y), r = 2.5 * dpr; if (pl.mark === "+") { c.beginPath(); c.moveTo(px - r, py); c.lineTo(px + r, py); c.moveTo(px, py - r); c.lineTo(px, py + r); c.stroke(); } else if (pl.mark === "•") { c.fillRect(px - dpr, py - dpr, 2 * dpr, 2 * dpr); } else c.strokeRect(px - r, py - r, 2 * r, 2 * r); };
        if (pl.type === "scatter" || pl.type === "xyline") {
          var n = Math.min(d.xs.length, d.ys.length);
          if (pl.type === "xyline") { c.beginPath(); for (var i = 0; i < n; i++) (i ? c.lineTo : c.moveTo).call(c, PX(d.xs[i]), PY(d.ys[i])); c.stroke(); }
          for (var j = 0; j < n; j++) mark(d.xs[j], d.ys[j]);
        } else if (pl.type === "hist") {
          if (!(w.Xscl > 0)) return; var bins = {};
          d.xs.forEach(function (x) { var b = Math.floor((x - w.Xmin) / w.Xscl + 1e-9); bins[b] = (bins[b] || 0) + 1; });
          c.fillStyle = col + "33"; Object.keys(bins).forEach(function (b) { var x0 = w.Xmin + b * w.Xscl, x1 = x0 + w.Xscl; c.fillRect(PX(x0), PY(bins[b]), PX(x1) - PX(x0), PY(0) - PY(bins[b])); c.strokeRect(PX(x0), PY(bins[b]), PX(x1) - PX(x0), PY(0) - PY(bins[b])); });
        } else if (pl.type === "box") {
          var o = E.STAT.oneVar(d.xs, null), yc = cv.height * (0.2 + 0.25 * k), hh = cv.height * 0.07;
          c.beginPath(); c.moveTo(PX(o.min), yc); c.lineTo(PX(o.Q1), yc); c.moveTo(PX(o.Q3), yc); c.lineTo(PX(o.max), yc);
          c.moveTo(PX(o.min), yc - hh / 2); c.lineTo(PX(o.min), yc + hh / 2); c.moveTo(PX(o.max), yc - hh / 2); c.lineTo(PX(o.max), yc + hh / 2); c.stroke();
          c.strokeRect(PX(o.Q1), yc - hh, PX(o.Q3) - PX(o.Q1), 2 * hh); c.beginPath(); c.moveTo(PX(o.med), yc - hh); c.lineTo(PX(o.med), yc + hh); c.stroke();
        }
      });
    }
    function zoomStat() {
      var on = S.plots.filter(function (pl) { return pl.on && (S.lists[pl.x] || []).length; });
      if (!on.length) { S.msg = { title: "ZOOMSTAT", text: "Turn on a stat plot (2nd y=) with data in its lists first." }; S.back = "home"; S.screen = "msg"; return draw(); }
      var xs = [], ys = [], hist = null; on.forEach(function (pl) { var d = plotData(pl); xs = xs.concat(d.xs); if (pl.type === "scatter" || pl.type === "xyline") ys = ys.concat(d.ys.slice(0, d.xs.length)); if (pl.type === "hist") hist = d.xs; });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), pad = (x1 - x0 || 1) * 0.1, prev = Object.assign({}, S.win);
      S.win.Xmin = x0 - pad; S.win.Xmax = x1 + pad;
      if (hist) { var k = Math.max(1, Math.ceil(Math.sqrt(hist.length))), sc = (x1 - x0 || 1) / k; S.win.Xmin = x0; S.win.Xscl = sc; S.win.Xmax = x0 + sc * (k + 1);
        var cnt = {}, mx = 1; hist.forEach(function (x) { var b = Math.floor((x - x0) / sc + 1e-9); cnt[b] = (cnt[b] || 0) + 1; mx = Math.max(mx, cnt[b]); }); S.win.Ymin = -mx / 4; S.win.Ymax = mx * 1.25; S.win.Yscl = Math.max(1, Math.round(mx / 5)); }
      else if (ys.length) { var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), pd = (y1 - y0 || 1) * 0.1; S.win.Ymin = y0 - pd; S.win.Ymax = y1 + pd; }
      else { S.win.Ymin = -10; S.win.Ymax = 10; }
      S.zprev = prev; save(); S.screen = "graph"; S.g = { mode: "free", x: snapX((S.win.Xmin + S.win.Xmax) / 2), y: (S.win.Ymin + S.win.Ymax) / 2, fi: 0 }; draw();
    }

    // ---------- matrix editor (2nd x⁻¹ ► EDIT) ----------
    function medKey(a) {
      var me = S.me, m = S.mats[me.n], R = m.length, Cn = m[0].length;
      if (me.L) {
        if (lineEdit(a, me.L)) return draw();
        if (a === "@clear") { me.L = null; return draw(); }
        if (a === "@enter" || a === "@down" || a === "@up" || a === "@right" && me.r < 0) {
          var v; try { v = E.run(E.parse(expand(me.L.t)), ctxG()).value; if (typeof v !== "number") throw new E.CalcError("DATA TYPE"); } catch (e) { S.err = { name: e.name || "SYNTAX", pos: -1, toks: [], at: 0, ed: 1, back: "med" }; me.L = null; S.screen = "err"; return draw(); }
          me.L = null;
          if (me.r < 0) { v = Math.round(v); if (v < 1 || v > 99) { S.err = { name: "INVALID DIM", pos: -1, toks: [], at: 0, ed: 1, back: "med" }; S.screen = "err"; return draw(); }
            var nr = me.c === 0 ? v : R, nc = me.c === 1 ? v : Cn, nm = []; for (var i = 0; i < nr; i++) { nm.push([]); for (var j = 0; j < nc; j++) nm[i].push(m[i] && m[i][j] != null ? m[i][j] : 0); } S.mats[me.n] = nm;
            if (me.c === 0) me.c = 1; else { me.r = 0; me.c = 0; } }
          else { m[me.r][me.c] = v; if (me.c < Cn - 1) me.c++; else if (me.r < R - 1) { me.r++; me.c = 0; } }
          save(); return draw();
        }
        if (a[0] !== "@") { me.L.t.splice(me.L.c, 0, a); me.L.c++; }
        return draw();
      }
      switch (a) {
        case "@up": if (me.r >= 0) me.r--; if (me.r < 0) me.c = Math.min(me.c, 1); break;
        case "@down": if (me.r < R - 1) { me.r++; } break;
        case "@left": me.c = Math.max(0, me.c - 1); break;
        case "@right": me.c = Math.min(me.r < 0 ? 1 : Cn - 1, me.c + 1); break;
        case "@clear": S.screen = "home"; return draw();
        case "@enter": me.L = { t: [], c: 0 }; break;
        default: if (a[0] !== "@") { me.L = { t: [a], c: 1 }; }
      }
      draw();
    }
    function drawMed() {
      var me = S.me, m = S.mats[me.n], R = m.length, Cn = m[0].length;
      if (me.r >= 0) { me.left = Math.max(Math.min(me.left, me.c), me.c - 2); me.top = Math.max(Math.min(me.top, me.r), me.r - 5); }
      var dims = '<div class="sc84-ed"><div class="row">MATRIX' + esc(me.n) + ' <span class="' + (me.r < 0 && me.c === 0 ? "set" : "") + '">' + (me.r < 0 && me.c === 0 && me.L ? lineHtml(me.L, true) : R) + '</span>×<span class="' + (me.r < 0 && me.c === 1 ? "set" : "") + '">' + (me.r < 0 && me.c === 1 && me.L ? lineHtml(me.L, true) : Cn) + "</span></div></div>";
      var html = dims + '<table class="sc84-tbl">';
      for (var i = me.top; i < Math.min(R, me.top + 6); i++) { html += "<tr>"; for (var j = me.left; j < Math.min(Cn, me.left + 3); j++) html += '<td class="' + (i === me.r && j === me.c ? "hl" : "") + '">' + cell(m[i][j]) + "</td>"; html += "</tr>"; }
      body.innerHTML = html + '</table><div class="sc84-gl">' + (me.r < 0 ? "Type the size, enter" : esc(me.n.slice(1, 2)) + "(" + (me.r + 1) + "," + (me.c + 1) + ")=" + (me.L ? lineHtml(me.L, true) : esc(short(m[me.r][me.c])))) + "</div>";
    }

    // ---------- STAT TESTS: input screens and results ----------
    var ALT = function (sym, rhs) { return [["≠", "≠" + rhs], ["<", "<" + rhs], [">", ">" + rhs]]; };
    var CH = function (k, label, opts) { return { k: k, label: label, opts: opts }; }, NUM = function (k, label, def) { return { k: k, label: label, num: def == null ? "" : String(def) }; };
    var LCH = function (k, label) { return CH(k, label, LN.map(function (n) { return [n, n]; })); }, FCH = function (k, label) { return CH(k, label, [["", "1"]].concat(LN.map(function (n) { return [n, n]; }))); };
    var INPT = CH("inpt", "Inpt:", [["data", "Data"], ["stats", "Stats"]]), CL = NUM("C", "C-Level:", 0.95), POOL = CH("pool", "Pooled:", [["no", "No"], ["yes", "Yes"]]);
    var TDEF = {
      z: ["Z-Test", function (v) { return [INPT, NUM("mu", "μ0:", 0), NUM("sg", "σ:", 1)].concat(v.inpt === "data" ? [LCH("L", "List:"), FCH("F", "Freq:")] : [NUM("xb", "x̄:"), NUM("n", "n:")]).concat([CH("alt", "μ:", ALT("μ", "μ0"))]); }],
      t: ["T-Test", function (v) { return [INPT, NUM("mu", "μ0:", 0)].concat(v.inpt === "data" ? [LCH("L", "List:"), FCH("F", "Freq:")] : [NUM("xb", "x̄:"), NUM("sx", "Sx:"), NUM("n", "n:")]).concat([CH("alt", "μ:", ALT("μ", "μ0"))]); }],
      z2: ["2-SampZTest", function (v) { return [INPT, NUM("s1", "σ1:", 1), NUM("s2", "σ2:", 1)].concat(v.inpt === "data" ? [LCH("L", "List1:"), LCH("L2", "List2:"), FCH("F", "Freq1:"), FCH("F2", "Freq2:")] : [NUM("x1", "x̄1:"), NUM("n1", "n1:"), NUM("x2", "x̄2:"), NUM("n2", "n2:")]).concat([CH("alt", "μ1:", ALT("μ1", "μ2"))]); }],
      t2: ["2-SampTTest", function (v) { return [INPT].concat(v.inpt === "data" ? [LCH("L", "List1:"), LCH("L2", "List2:"), FCH("F", "Freq1:"), FCH("F2", "Freq2:")] : [NUM("x1", "x̄1:"), NUM("sx1", "Sx1:"), NUM("n1", "n1:"), NUM("x2", "x̄2:"), NUM("sx2", "Sx2:"), NUM("n2", "n2:")]).concat([CH("alt", "μ1:", ALT("μ1", "μ2")), POOL]); }],
      p1: ["1-PropZTest", function () { return [NUM("p0", "p0:", 0.5), NUM("x", "x:"), NUM("n", "n:"), CH("alt", "prop:", ALT("prop", "p0"))]; }],
      p2: ["2-PropZTest", function () { return [NUM("x1", "x1:"), NUM("n1", "n1:"), NUM("x2", "x2:"), NUM("n2", "n2:"), CH("alt", "p1:", ALT("p1", "p2"))]; }],
      zi: ["ZInterval", function (v) { return [INPT, NUM("sg", "σ:", 1)].concat(v.inpt === "data" ? [LCH("L", "List:"), FCH("F", "Freq:")] : [NUM("xb", "x̄:"), NUM("n", "n:")]).concat([CL]); }],
      ti: ["TInterval", function (v) { return [INPT].concat(v.inpt === "data" ? [LCH("L", "List:"), FCH("F", "Freq:")] : [NUM("xb", "x̄:"), NUM("sx", "Sx:"), NUM("n", "n:")]).concat([CL]); }],
      zi2: ["2-SampZInt", function (v) { return [INPT, NUM("s1", "σ1:", 1), NUM("s2", "σ2:", 1)].concat(v.inpt === "data" ? [LCH("L", "List1:"), LCH("L2", "List2:"), FCH("F", "Freq1:"), FCH("F2", "Freq2:")] : [NUM("x1", "x̄1:"), NUM("n1", "n1:"), NUM("x2", "x̄2:"), NUM("n2", "n2:")]).concat([CL]); }],
      ti2: ["2-SampTInt", function (v) { return [INPT].concat(v.inpt === "data" ? [LCH("L", "List1:"), LCH("L2", "List2:"), FCH("F", "Freq1:"), FCH("F2", "Freq2:")] : [NUM("x1", "x̄1:"), NUM("sx1", "Sx1:"), NUM("n1", "n1:"), NUM("x2", "x̄2:"), NUM("sx2", "Sx2:"), NUM("n2", "n2:")]).concat([CL, POOL]); }],
      pi1: ["1-PropZInt", function () { return [NUM("x", "x:"), NUM("n", "n:"), CL]; }],
      pi2: ["2-PropZInt", function () { return [NUM("x1", "x1:"), NUM("n1", "n1:"), NUM("x2", "x2:"), NUM("n2", "n2:"), CL]; }],
      chi: ["χ²-Test", function () { var o = E.MS.map(function (n) { return [n, n]; }); return [CH("O", "Observed:", o), CH("Ex", "Expected:", o)]; }],
      gof: ["χ²GOF-Test", function () { return [LCH("O", "Observed:"), LCH("Ex", "Expected:"), NUM("df", "df:")]; }],
      f2: ["2-SampFTest", function (v) { return [INPT].concat(v.inpt === "data" ? [LCH("L", "List1:"), LCH("L2", "List2:"), FCH("F", "Freq1:"), FCH("F2", "Freq2:")] : [NUM("sx1", "Sx1:"), NUM("n1", "n1:"), NUM("sx2", "Sx2:"), NUM("n2", "n2:")]).concat([CH("alt", "σ1:", ALT("σ1", "σ2"))]); }],
      lrt: ["LinRegTTest", function () { return [LCH("L", "Xlist:"), LCH("L2", "Ylist:"), FCH("F", "Freq:"), CH("alt", "β & ρ:", ALT("β&ρ", "0"))]; }],
      lri: ["LinRegTInt", function () { return [LCH("L", "Xlist:"), LCH("L2", "Ylist:"), FCH("F", "Freq:"), CL]; }]
    };
    function formOpen(id) {
      var v = S.fmMem && S.fmMem[id] ? JSON.parse(JSON.stringify(S.fmMem[id])) : { inpt: "data", L: "L₁", L2: "L₂", F: "", F2: "", alt: "≠", pool: "no", O: id === "chi" ? "[A]" : "L₁", Ex: id === "chi" ? "[B]" : "L₂" };
      S.fm = { id: id, at: 0, v: v, L: {} }; S.screen = "form"; draw();
    }
    function formRows() { var r = TDEF[S.fm.id][1](S.fm.v); r.forEach(function (row) { if (row.num != null && S.fm.L[row.k] == null) { var t = S.fm.v[row.k] != null ? String(S.fm.v[row.k]) : row.num; S.fm.L[row.k] = { t: safeTok(t), c: 0, fresh: true }; } }); return r.concat([{ k: "go", label: "Calculate" }]).concat(["zi", "ti", "zi2", "ti2", "pi1", "pi2", "lri"].indexOf(S.fm.id) >= 0 ? [] : [{ k: "draw", label: "Draw" }]); }
    function formType(t) { var rows = formRows(), r = rows[S.fm.at]; if (r.num == null) return; var L = S.fm.L[r.k]; if (L.fresh) { L.t = []; L.c = 0; L.fresh = false; } L.t.splice(L.c, 0, t); L.c++; }
    function formKey(a) {
      var fm = S.fm, rows = formRows(), r = rows[fm.at];
      if (a === "@clear") { if (r.num != null && fm.L[r.k].t.length) { fm.L[r.k].t = []; fm.L[r.k].c = 0; return draw(); } S.screen = "home"; return draw(); }
      if (a === "@up") fm.at = (fm.at - 1 + rows.length) % rows.length;
      else if (a === "@down") fm.at = (fm.at + 1) % rows.length;
      else if (r.opts && (a === "@left" || a === "@right")) { var k = r.opts.findIndex(function (o) { return o[0] === fm.v[r.k]; }); fm.v[r.k] = r.opts[(k + (a === "@left" ? -1 : 1) + r.opts.length) % r.opts.length][0]; }
      else if (r.num != null && lineEdit(a, fm.L[r.k])) fm.L[r.k].fresh = false;
      else if (a === "@enter") { if (r.k === "go") return formRun(false); if (r.k === "draw") return formRun(true); fm.at = Math.min(rows.length - 1, fm.at + 1); }
      else if (a[0] !== "@") formType(a);
      draw();
    }
    function drawForm() {
      var fm = S.fm, rows = formRows(), top = Math.max(0, fm.at - 7);
      body.innerHTML = '<div class="sc84-mode"><div class="row"><b>' + esc(TDEF[fm.id][0]) + "</b></div>" + rows.slice(top, top + 9).map(function (r, j) {
        var i = top + j, on = fm.at === i;
        if (r.k === "go" || r.k === "draw") return '<div class="row"><span class="' + (on ? "set" : "") + '">' + r.label + "</span></div>";
        if (r.opts) return '<div class="row"><em>' + esc(r.label) + "</em> " + r.opts.map(function (o) { return '<span class="' + (fm.v[r.k] === o[0] ? "set" : "") + (on && fm.v[r.k] === o[0] ? " at" : "") + '">' + esc(o[1]) + "</span>"; }).join("") + "</div>";
        return '<div class="row"><em>' + esc(r.label) + "</em> " + lineHtml(fm.L[r.k], on) + "</div>";
      }).join("") + "</div>";
    }
    function formRun(wantDraw) {
      var DI = null; // what Draw needs: the curve, the statistic and which tail(s) to shade
      var fm = S.fm, v = fm.v, id = fm.id, rows = formRows(), N = function (x) { return isFinite(x) ? E.numText(x, S.mode) : "undef"; }, T = E.TESTS, D = E.DIST, lines = [];
      var num = {};
      try {
        rows.forEach(function (r) { if (r.num != null) { var val = E.run(E.parse(expand(fm.L[r.k].t)), ctxG()).value; if (typeof val !== "number") throw new E.CalcError("DATA TYPE"); num[r.k] = val; v[r.k] = E.numText(val, {}); } });
        var data = function (lk, fk) { return E.STAT.oneVar(S.lists[v[lk]], v[fk] ? S.lists[v[fk]] : null); };
        var one = function () { if (v.inpt === "data") { var o = data("L", "F"); return { xb: o.mean, sx: o.Sx, n: o.n }; } return { xb: num.xb, sx: num.sx, n: num.n }; };
        var two = function () { if (v.inpt === "data") { var a = data("L", "F"), b = data("L2", "F2"); return { x1: a.mean, s1: a.Sx, n1: a.n, x2: b.mean, s2: b.Sx, n2: b.n }; } return { x1: num.x1, s1: num.sx1, n1: num.n1, x2: num.x2, s2: num.sx2, n2: num.n2 }; };
        var pos = function () { for (var i = 0; i < arguments.length; i++) if (!(arguments[i] > 0)) throw new E.CalcError("DOMAIN"); };
        var C = num.C != null ? (num.C > 1 ? num.C / 100 : num.C) : 0; if (num.C != null && !(C > 0 && C < 1)) throw new E.CalcError("DOMAIN");
        var altTxt = function (sym, rhs) { return sym + v.alt + rhs; }, iv = function (lo, hi) { return "(" + N(lo) + "," + N(hi) + ")"; };
        switch (id) {
          case "z": { var o = one(); pos(num.sg, o.n); var z = (o.xb - num.mu) / (num.sg / Math.sqrt(o.n)); DI = { d: "z", x: z, lab: "z" }; lines = [altTxt("μ", N(num.mu)), "z=" + N(z), "p=" + N(T.p2(z, v.alt, T.zc)), "x̄=" + N(o.xb)].concat(v.inpt === "data" ? ["Sx=" + N(o.sx)] : []).concat(["n=" + N(o.n)]); break; }
          case "t": { var o2 = one(); pos(o2.sx, o2.n - 1); var df = o2.n - 1, t = (o2.xb - num.mu) / (o2.sx / Math.sqrt(o2.n)); DI = { d: "t", df: df, x: t, lab: "t" }; lines = [altTxt("μ", N(num.mu)), "t=" + N(t), "p=" + N(T.p2(t, v.alt, T.tc(df))), "df=" + N(df), "x̄=" + N(o2.xb), "Sx=" + N(o2.sx), "n=" + N(o2.n)]; break; }
          case "z2": { var q = two(); pos(num.s1, num.s2, q.n1, q.n2); var z2 = (q.x1 - q.x2) / Math.sqrt(num.s1 * num.s1 / q.n1 + num.s2 * num.s2 / q.n2); DI = { d: "z", x: z2, lab: "z" }; lines = [altTxt("μ1", "μ2"), "z=" + N(z2), "p=" + N(T.p2(z2, v.alt, T.zc)), "x̄1=" + N(q.x1), "x̄2=" + N(q.x2), "n1=" + N(q.n1), "n2=" + N(q.n2)]; break; }
          case "t2": case "ti2": {
            var q2 = two(); pos(q2.s1, q2.s2, q2.n1 - 1, q2.n2 - 1); var df2, se, sp;
            if (v.pool === "yes") { df2 = q2.n1 + q2.n2 - 2; sp = Math.sqrt(((q2.n1 - 1) * q2.s1 * q2.s1 + (q2.n2 - 1) * q2.s2 * q2.s2) / df2); se = sp * Math.sqrt(1 / q2.n1 + 1 / q2.n2); }
            else { df2 = T.welchDf(q2.s1, q2.n1, q2.s2, q2.n2); se = Math.sqrt(q2.s1 * q2.s1 / q2.n1 + q2.s2 * q2.s2 / q2.n2); }
            var d = q2.x1 - q2.x2;
            if (id === "t2") { var t2 = d / se; DI = { d: "t", df: df2, x: t2, lab: "t" }; lines = [altTxt("μ1", "μ2"), "t=" + N(t2), "p=" + N(T.p2(t2, v.alt, T.tc(df2))), "df=" + N(df2)]; }
            else { var me = T.tcrit(C, df2) * se; lines = [iv(d - me, d + me), "df=" + N(df2)]; }
            lines = lines.concat(["x̄1=" + N(q2.x1), "x̄2=" + N(q2.x2), "Sx1=" + N(q2.s1), "Sx2=" + N(q2.s2)]).concat(sp ? ["Sxp=" + N(sp)] : []).concat(["n1=" + N(q2.n1), "n2=" + N(q2.n2)]);
            break;
          }
          case "p1": { pos(num.n, num.p0, 1 - num.p0); if (num.x < 0 || num.x > num.n) throw new E.CalcError("DOMAIN"); var ph = num.x / num.n, zp = (ph - num.p0) / Math.sqrt(num.p0 * (1 - num.p0) / num.n); DI = { d: "z", x: zp, lab: "z" }; lines = [altTxt("prop", N(num.p0)), "z=" + N(zp), "p=" + N(T.p2(zp, v.alt, T.zc)), "p̂=" + N(ph), "n=" + N(num.n)]; break; }
          case "p2": { pos(num.n1, num.n2); var a1 = num.x1 / num.n1, a2 = num.x2 / num.n2, pp = (num.x1 + num.x2) / (num.n1 + num.n2), zz = (a1 - a2) / Math.sqrt(pp * (1 - pp) * (1 / num.n1 + 1 / num.n2)); DI = { d: "z", x: zz, lab: "z" };
            lines = [altTxt("p1", "p2"), "z=" + N(zz), "p=" + N(T.p2(zz, v.alt, T.zc)), "p̂1=" + N(a1), "p̂2=" + N(a2), "p̂=" + N(pp), "n1=" + N(num.n1), "n2=" + N(num.n2)]; break; }
          case "zi": { var o3 = one(); pos(num.sg, o3.n); var m3 = T.zcrit(C) * num.sg / Math.sqrt(o3.n); lines = [iv(o3.xb - m3, o3.xb + m3), "x̄=" + N(o3.xb)].concat(v.inpt === "data" ? ["Sx=" + N(o3.sx)] : []).concat(["n=" + N(o3.n)]); break; }
          case "ti": { var o4 = one(); pos(o4.sx, o4.n - 1); var m4 = T.tcrit(C, o4.n - 1) * o4.sx / Math.sqrt(o4.n); lines = [iv(o4.xb - m4, o4.xb + m4), "x̄=" + N(o4.xb), "df=" + N(o4.n - 1), "Sx=" + N(o4.sx), "n=" + N(o4.n)]; break; }
          case "zi2": { var q3 = two(); pos(num.s1, num.s2, q3.n1, q3.n2); var d3 = q3.x1 - q3.x2, m5 = T.zcrit(C) * Math.sqrt(num.s1 * num.s1 / q3.n1 + num.s2 * num.s2 / q3.n2); lines = [iv(d3 - m5, d3 + m5), "x̄1=" + N(q3.x1), "x̄2=" + N(q3.x2), "n1=" + N(q3.n1), "n2=" + N(q3.n2)]; break; }
          case "pi1": { pos(num.n); var ph1 = num.x / num.n, m6 = T.zcrit(C) * Math.sqrt(ph1 * (1 - ph1) / num.n); lines = [iv(ph1 - m6, ph1 + m6), "p̂=" + N(ph1), "n=" + N(num.n)]; break; }
          case "pi2": { pos(num.n1, num.n2); var b1 = num.x1 / num.n1, b2 = num.x2 / num.n2, m7 = T.zcrit(C) * Math.sqrt(b1 * (1 - b1) / num.n1 + b2 * (1 - b2) / num.n2); lines = [iv(b1 - b2 - m7, b1 - b2 + m7), "p̂1=" + N(b1), "p̂2=" + N(b2), "n1=" + N(num.n1), "n2=" + N(num.n2)]; break; }
          case "chi": { var Om = S.mats[v.O]; if (!Om) throw new E.CalcError("UNDEFINED"); var ch = T.chiFromMats(Om); S.mats[v.Ex] = ch.E; DI = { d: "chi", df: ch.df, x: ch.x2, lab: "χ²", alt: ">" }; lines = ["χ²=" + N(ch.x2), "p=" + N(ch.p), "df=" + N(ch.df), "Expected values saved in " + v.Ex]; break; }
          case "gof": { var Ol = S.lists[v.O], El = S.lists[v.Ex]; if (!Ol.length || Ol.length !== El.length) throw new E.CalcError("DIM MISMATCH"); pos(num.df); var x2 = 0, cn = Ol.map(function (o, i) { var c = (o - El[i]) * (o - El[i]) / El[i]; x2 += c; return c; });
            DI = { d: "chi", df: num.df, x: x2, lab: "χ²", alt: ">" };
            lines = ["χ²=" + N(x2), "p=" + N(1 - D.chiCdf(x2, num.df)), "df=" + N(num.df), "CNTRB={" + cn.map(function (c) { return cell(c); }).join(" ") + "}"]; break; }
          case "f2": { var q4 = v.inpt === "data" ? two() : { s1: num.sx1, n1: num.n1, s2: num.sx2, n2: num.n2 }; pos(q4.s1, q4.s2, q4.n1 - 1, q4.n2 - 1); var Fv = q4.s1 * q4.s1 / (q4.s2 * q4.s2), d1 = q4.n1 - 1, d2 = q4.n2 - 1, cf = D.fCdf(Fv, d1, d2); DI = { d: "f", d1: d1, d2: d2, x: Fv, lab: "F" };
            lines = [altTxt("σ1", "σ2"), "F=" + N(Fv), "p=" + N(v.alt === "<" ? cf : v.alt === ">" ? 1 - cf : 2 * Math.min(cf, 1 - cf)), "Sx1=" + N(q4.s1), "Sx2=" + N(q4.s2), "n1=" + N(q4.n1), "n2=" + N(q4.n2)]; break; }
          case "lrt": case "lri": {
            var X = S.lists[v.L], Y = S.lists[v.L2], W = v.F ? S.lists[v.F] : X.map(function () { return 1; }); if (X.length !== Y.length || W.length !== X.length) throw new E.CalcError("DIM MISMATCH");
            var g = E.STAT.regress("lina", X, Y, v.F ? W : null), n = 0, mx = 0, sxx = 0, sse = 0; W.forEach(function (w, i) { n += w; mx += w * X[i]; }); mx /= n;
            W.forEach(function (w, i) { sxx += w * (X[i] - mx) * (X[i] - mx); sse += w * Math.pow(Y[i] - g.f(X[i]), 2); });
            var dfr = n - 2; pos(dfr, sxx); var sres = Math.sqrt(sse / dfr), seb = sres / Math.sqrt(sxx);
            if (id === "lrt") { var tt = g.b / seb; DI = { d: "t", df: dfr, x: tt, lab: "t" }; lines = ["y=a+bx", altTxt("β&ρ", "0"), "t=" + N(tt), "p=" + N(T.p2(tt, v.alt, T.tc(dfr))), "df=" + N(dfr), "a=" + N(g.a), "b=" + N(g.b), "s=" + N(sres), "r²=" + N(g.r2), "r=" + N(g.r)]; }
            else { var mb = T.tcrit(C, dfr) * seb; lines = ["y=a+bx", iv(g.b - mb, g.b + mb), "b=" + N(g.b), "df=" + N(dfr), "s=" + N(sres), "a=" + N(g.a), "r²=" + N(g.r2), "r=" + N(g.r)]; }
            break;
          }
        }
      } catch (e) { if (!(e instanceof E.CalcError)) { console.error(e); e = new E.CalcError("STAT"); } S.err = { name: e.name, pos: -1, toks: [], at: 0, ed: 1, back: "form" }; S.screen = "err"; return draw(); }
      S.fmMem = S.fmMem || {}; S.fmMem[id] = JSON.parse(JSON.stringify(v));
      if (wantDraw && DI) { var pl = lines.filter(function (l) { return /^p=/.test(l); })[0] || ""; S.td = Object.assign({ alt: v.alt || "≠", p: pl.slice(2) }, DI); S.screen = "tdraw"; save(); return draw(); }
      S.hist.push({ in: [TDEF[id][0]], out: { text: "", html: lines.map(function (l) { return "<div>" + esc(l) + "</div>"; }).join("") }, label: 1, block: 1 }); S.screen = "home"; save(); draw();
    }

    // Draw for a test: the curve, the shaded p-value area, the statistic and p at the bottom.
    function drawTD() {
      var td = S.td, D = E.DIST, pdf, x0, x1;
      if (td.d === "z") { pdf = function (x) { return D.normPdf(x, 0, 1); }; x1 = Math.max(3.5, Math.min(8, Math.abs(td.x) + 0.5)); x0 = -x1; }
      else if (td.d === "t") { pdf = function (x) { return D.tPdf(x, td.df); }; x1 = Math.max(3.5, Math.min(10, Math.abs(td.x) + 0.5)); x0 = -x1; }
      else if (td.d === "chi") { pdf = function (x) { return D.chiPdf(x, td.df); }; x0 = 0; x1 = Math.max(td.df + 4 * Math.sqrt(2 * td.df), Math.min(td.x * 1.15, 4 * (td.df + 10))); }
      else { pdf = function (x) { return D.fPdf(x, td.d1, td.d2); }; x0 = 0; x1 = Math.max(5, Math.min(td.x * 1.2, 30)); }
      var top = 0; for (var k = 1; k < 300; k++) { var yy = pdf(x0 + (x1 - x0) * k / 300); if (isFinite(yy)) top = Math.max(top, yy); } top = Math.min(top, 3) || 0.5;
      body.classList.add("sc84-gbody");
      body.innerHTML = '<canvas class="sc84-cv"></canvas><div class="sc84-gt"></div><div class="sc84-gb"></div>';
      var cv = body.querySelector("canvas"), dpr = window.devicePixelRatio || 1; cv.width = Math.round(body.clientWidth * dpr); cv.height = Math.round(body.clientHeight * dpr);
      var c = cv.getContext("2d"), y0 = -0.25 * top, y1 = 1.15 * top, PX = function (x) { return (x - x0) / (x1 - x0) * cv.width; }, PY = function (y) { return (y1 - y) / (y1 - y0) * cv.height; };
      c.fillStyle = "#fff"; c.fillRect(0, 0, cv.width, cv.height);
      var inside = function (x) { var s = td.x; if (td.alt === "<") return x <= s; if (td.alt === ">") return x >= s; var a = td.d === "z" || td.d === "t" ? Math.abs(s) : s; return td.d === "z" || td.d === "t" ? Math.abs(x) >= a : x >= s; };
      if (td.alt === "≠" && (td.d === "chi" || td.d === "f")) { var m = td.d === "f" ? 1 : td.df; inside = function (x) { return td.x >= m ? x >= td.x : x <= td.x; }; } // F/χ² two-sided: the tail on the statistic's side
      c.fillStyle = "rgba(31,79,209,.45)";
      var N = 600; for (var i = 0; i < N; i++) { var xa = x0 + (x1 - x0) * i / N, xb = x0 + (x1 - x0) * (i + 1) / N, xm = (xa + xb) / 2; if (inside(xm)) { var yv = pdf(xm); if (isFinite(yv)) c.fillRect(PX(xa), PY(Math.min(yv, y1)), PX(xb) - PX(xa) + 1, PY(0) - PY(Math.min(yv, y1))); } }
      c.strokeStyle = "#111"; c.lineWidth = 1.2 * dpr; c.beginPath(); c.moveTo(0, PY(0)); c.lineTo(cv.width, PY(0)); c.stroke();
      c.strokeStyle = "#1f4fd1"; c.lineWidth = 2 * dpr; c.beginPath();
      for (var j = 0; j <= N; j++) { var x = x0 + (x1 - x0) * j / N, y = pdf(x); if (!isFinite(y)) continue; var py = PY(Math.min(y, y1 * 1.5)); j ? c.lineTo(PX(x), py) : c.moveTo(PX(x), py); } c.stroke();
      body.querySelector(".sc84-gt").textContent = TDEF[S.fm.id][0] + (td.df != null ? "  df=" + short(td.df) : td.d1 != null ? "  df=" + td.d1 + "," + td.d2 : "");
      body.querySelector(".sc84-gb").innerHTML = esc(td.lab) + "=" + esc(short(td.x)) + '<span class="r">p=' + esc(td.p) + "</span>";
    }

    // ---------- table ----------
    function tableCols() {
      if (isP()) { var out = []; curves().forEach(function (q) { q.cols.forEach(function (c) { out.push({ i: q.i, h: c[0], v: c[1] }); }); }); return out; }
      var ctx = ctxG(); return onFns().map(function (f) { return { i: f.i, h: E.YS[f.i], v: function (x) { return E.fx(f.tree, x, ctx); } }; });
    }
    function tableKey(a) {
      var t = S.tb, fs = tableCols();
      if (a === "@clear") { S.screen = "home"; return draw(); }
      if (a === "@up") { if (t.row > 0) t.row--; else t.top -= S.tbl.step; }
      else if (a === "@down") { if (t.row < 6) t.row++; else t.top += S.tbl.step; }
      else if (a === "@right") t.col = Math.min(t.col + 1, Math.max(0, fs.length - 2));
      else if (a === "@left") t.col = Math.max(0, t.col - 1);
      draw();
    }

    // ---------- drawing ----------
    function statusBar() {
      var m = S.mode, R = function (k) { var row = MODES.find(function (r) { return r[0] === k; }); var o = row[1].find(function (x) { return x[0] === m[k]; }); return o ? o[1] : ""; };
      var ind = S.shift === "2nd" ? "2ND" : S.shift === "alpha" ? "ALPHA" : S.alock ? "A-LOCK" : "";
      bar.innerHTML = [R("fmt"), m.fix < 0 ? "FLOAT" : "FIX " + m.fix, R("ans"), R("cplx").toUpperCase(), R("angle"), m.print === "classic" ? "CL" : "MP"].map(esc).join(" ") + (ind ? '<span class="ind">' + ind + "</span>" : "");
    }
    function tokText(t) { return t === "⁄" ? "/" : t; }
    function curHtml() {
      var cls = S.shift === "2nd" ? "k2" : S.shift === "alpha" || S.alock ? "ka" : S.ins ? "" : "over";
      var mark = S.shift === "2nd" ? "↑" : S.shift === "alpha" || S.alock ? "A" : "";
      return '<span class="sc84-cur ' + cls + '">' + mark + "</span>";
    }
    function lineHtml(L, withCur) {
      var s = "", ch = withCur ? curHtml() : "";
      L.t.forEach(function (t, i) { if (i === L.c) s += ch; s += esc(tokText(t)); });
      if (L.c >= L.t.length) s += ch;
      return s;
    }
    function lineIn(h) { return h.label ? esc(h.in.join("")) : S.mode.print === "classic" ? esc(h.in.map(tokText).join("")) : E.pretty(h.in); }
    function draw() {
      statusBar();
      body.classList.toggle("sc84-gbody", S.screen === "graph");
      var html = "";
      if (S.screen === "home") {
        S.hist.forEach(function (h, i) {
          var back = (S.hist.length - 1 - i) * 2;
          html += '<div class="sc84-in' + (S.sel === back + 1 ? " sc84-sel" : "") + '">' + lineIn(h) + "</div>";
          html += '<div class="sc84-out' + (h.block ? " blk" : "") + (S.sel === back ? " sc84-sel" : "") + '">' + (h.out.html || "") + "</div>";
        });
        html += '<div class="sc84-in">' + lineHtml(S.L, true) + "</div>";
        body.innerHTML = html;
        var s = body.querySelector(".sc84-sel"); if (s) s.scrollIntoView({ block: "nearest" }); else body.scrollTop = body.scrollHeight;
        return;
      }
      if (S.screen === "msg") {
        body.innerHTML = S.msg.center ? '<div style="text-align:center;margin-top:4.5em">' + esc(S.msg.text) + "</div>"
          : (S.msg.title ? '<div class="sc84-err"><h4>' + esc(S.msg.title) + "</h4></div>" : "") + '<div class="soon">' + esc(S.msg.text) + "</div><div style=\"margin-top:.6em\">Press CLEAR.</div>";
        return;
      }
      if (S.screen === "err") {
        body.innerHTML = '<div class="sc84-err"><h4>ERROR</h4><div>ERR:' + esc(S.err.name) + '</div><div style="margin-top:.4em">' + ["1:Quit", "2:Goto"].map(function (t, i) { return '<div class="sc84-menu"><div class="it' + (S.err.at === i ? " on" : "") + '"><b>' + t.slice(0, 2) + "</b>" + t.slice(2) + "</div></div>"; }).join("") + "</div></div>";
        return;
      }
      if (S.screen === "menu") {
        var tabs = menuItems(), m = S.menu, items = tabs[m.tab][1], top = Math.max(0, Math.min(m.at - 4, items.length - 9));
        html = '<div class="sc84-menu"><div class="tabs">' + tabs.map(function (t, i) { return '<span class="' + (i === m.tab ? "on" : "") + '">' + esc(t[0]) + "</span>"; }).join("") + "</div>";
        items.slice(top, top + 9).forEach(function (it, j) {
          var i = top + j, key = m.id === "catalog" ? "" : ("1234567890ABCDEFGHIJ"[i] + ":");
          html += '<div class="it' + (i === m.at ? " on" : "") + '"><b>' + (key || (i === m.at ? "►" : "&nbsp;")) + "</b>" + esc(it[0]) + "</div>";
        });
        body.innerHTML = html + "</div>";
        return;
      }
      if (S.screen === "sted") return drawSted();
      if (S.screen === "med") return drawMed();
      if (S.screen === "form") return drawForm();
      if (S.screen === "tdraw") return drawTD();
      if (S.screen === "wiz") return drawWiz();
      if (S.screen === "mode" || S.screen === "format" || S.screen === "ploted") {
        var LIST = S.screen === "mode" ? MODES : S.screen === "format" ? FORMATS : PLOTROWS, obj = S.screen === "mode" ? S.mode : S.screen === "format" ? S.fmt : S.plots[S.plotK], at = S.screen === "mode" ? S.modeAt : S.screen === "format" ? S.fmtAt : S.plotAt;
        html = '<div class="sc84-mode">' + (S.screen === "ploted" ? '<div class="row"><b>Plot' + (S.plotK + 1) + "</b></div>" : "");
        LIST.forEach(function (row, r) {
          if (S.screen === "ploted" && row[0] === "y" && (obj.type === "hist" || obj.type === "box")) return;
          html += '<div class="row">' + (row[2] ? "<em>" + esc(row[2]) + "</em> " : "") + row[1].map(function (o, c) {
            var cls = (obj[row[0]] === o[0] ? "set" : "") + (at[0] === r && at[1] === c ? " at" : "");
            return '<span class="' + cls + '">' + esc(o[1]) + "</span>";
          }).join("") + "</div>";
        });
        body.innerHTML = html + "</div>";
        return;
      }
      if (S.screen === "ed") {
        var ed = S.ed;
        html = '<div class="sc84-ed"><div class="hd">' + (ed.kind === "yeq" ? S.plots.map(function (pl, i) { return pl.on ? '<span class="set">Plot' + (i + 1) + "</span>" : "Plot" + (i + 1); }).join(" ") : ed.kind === "window" ? "WINDOW" : "TABLE SETUP") + "</div>";
        ed.rows.forEach(function (r, i) {
          var lab = r.y ? '<span class="sw" style="background:' + COLORS[r.i] + '"></span><span class="eq' + (r.y.on ? " on" : "") + (ed.at === i && ed.eq ? " pick" : "") + '">' + esc(r.label.slice(0, -1)) + "=</span>" : '<span class="lab">' + esc(r.label) + "</span>";
          html += '<div class="row' + (ed.at === i ? " at" : "") + '">' + lab + "<span>" + lineHtml(r.L, ed.at === i && !ed.eq) + "</span></div>";
        });
        if (ed.kind === "tblset") html += '<div class="row">Indpnt: <span class="set">Auto</span> Ask</div><div class="row">Depend: <span class="set">Auto</span> Ask</div>';
        body.innerHTML = html + "</div>";
        var at2 = body.querySelector(".row.at"); if (at2) at2.scrollIntoView({ block: "nearest" });
        return;
      }
      if (S.screen === "table") return drawTable();
      if (S.screen === "graph") return drawGraph();
    }
    function drawTable() {
      var fs = tableCols(), t = S.tb, cols = fs.slice(t.col, t.col + 2), xn = isP() ? tv() : "X";
      var html = '<table class="sc84-tbl"><tr><th>' + xn + "</th>" + cols.map(function (f) { return '<th style="color:' + COLORS[f.i] + '">' + esc(f.h) + "</th>"; }).join("") + "</tr>";
      for (var r = 0; r < 7; r++) {
        var x = Number((t.top + r * S.tbl.step).toPrecision(12));
        html += "<tr" + (r === t.row ? ' class="at"' : "") + "><td>" + cell(x) + "</td>" + cols.map(function (f) { return "<td>" + cell(f.v(x)) + "</td>"; }).join("") + "</tr>";
      }
      var xr = Number((t.top + t.row * S.tbl.step).toPrecision(12));
      body.innerHTML = html + '</table><div class="sc84-gl">' + xn + "=" + esc(short(xr)) + (fs.length > 2 ? '<span class="r">◀ ▶ more</span>' : "") + (!fs.length ? '<span class="r">Y= is empty</span>' : "") + "</div>";
    }
    function drawGraph() {
      if (!okWin()) { body.innerHTML = '<div class="sc84-err"><h4>ERROR</h4><div>ERR:WINDOW RANGE</div><div class="soon">Xmin must be less than Xmax, and Ymin less than Ymax (WINDOW).</div></div>'; return; }
      var g = S.g, w = S.win, fs = isP() ? [] : onFns(), cs = isP() ? curves() : [];
      body.innerHTML = '<canvas class="sc84-cv"></canvas><div class="sc84-gt"></div><div class="sc84-gb"></div>';
      var cv = body.querySelector("canvas"), dpr = window.devicePixelRatio || 1, cw = body.clientWidth, ch = body.clientHeight;
      cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
      if (w.Xmin === -10 && w.Xmax === 10 && w.Ymin === -10 && w.Ymax === 10 && ch > 0) { // the standard window: widen X so one unit is the same length on both axes (circles look round)
        var hx = Math.round(10 * cw / ch * 10) / 10; if (Math.abs(hx - 10) > 0.05) { w.Xmin = -hx; w.Xmax = hx; save(); }
      }
      var c = cv.getContext("2d"), sx = cv.width / GW, sy = cv.height / GH;
      var PX = function (x) { return (x - w.Xmin) / (w.Xmax - w.Xmin) * (GW - 1) * sx; }, PY = function (y) { return (w.Ymax - y) / (w.Ymax - w.Ymin) * (GH - 1) * sy; };
      c.fillStyle = "#fff"; c.fillRect(0, 0, cv.width, cv.height);
      var ticks = function (lo, hi, scl, fn) { if (!(scl > 0) || (hi - lo) / scl > 300) return; for (var v = Math.ceil(lo / scl - 1e-9) * scl; v <= hi + 1e-9; v += scl) fn(v); };
      if (S.fmt.grid !== "off") {
        c.fillStyle = "#9fb0c8"; c.strokeStyle = "#e2e8f2"; c.lineWidth = dpr;
        ticks(w.Xmin, w.Xmax, w.Xscl, function (x) {
          if (S.fmt.grid === "dot") ticks(w.Ymin, w.Ymax, w.Yscl, function (y) { c.fillRect(PX(x) - dpr, PY(y) - dpr, 2 * dpr, 2 * dpr); });
          else { c.beginPath(); c.moveTo(PX(x), 0); c.lineTo(PX(x), cv.height); c.stroke(); } });
        if (S.fmt.grid === "line") ticks(w.Ymin, w.Ymax, w.Yscl, function (y) { c.beginPath(); c.moveTo(0, PY(y)); c.lineTo(cv.width, PY(y)); c.stroke(); });
      }
      if (g.shade) { // ∫f(x)dx: the area is shaded
        var sh = g.shade, y0 = PY(Math.max(w.Ymin, Math.min(w.Ymax, 0))); c.fillStyle = "rgba(31,79,209,.28)"; c.beginPath(); c.moveTo(PX(sh.a), y0);
        for (var k = 0; k <= 160; k++) { var xx = sh.a + (sh.b - sh.a) * k / 160, yy = yAt(sh.f, xx); c.lineTo(PX(xx), PY(isFinite(yy) ? Math.max(w.Ymin, Math.min(w.Ymax, yy)) : 0)); }
        c.lineTo(PX(sh.b), y0); c.closePath(); c.fill();
      }
      if (S.fmt.axes === "on") {
        var xa = w.Ymin <= 0 && w.Ymax >= 0, ya = w.Xmin <= 0 && w.Xmax >= 0;
        c.strokeStyle = "#111"; c.lineWidth = 1.2 * dpr; c.beginPath();
        if (xa) { c.moveTo(0, PY(0)); c.lineTo(cv.width, PY(0)); }
        if (ya) { c.moveTo(PX(0), 0); c.lineTo(PX(0), cv.height); }
        if (xa) ticks(w.Xmin, w.Xmax, w.Xscl, function (x) { c.moveTo(PX(x), PY(0) - 3 * dpr); c.lineTo(PX(x), PY(0) + 3 * dpr); });
        if (ya) ticks(w.Ymin, w.Ymax, w.Yscl, function (y) { c.moveTo(PX(0) - 3 * dpr, PY(y)); c.lineTo(PX(0) + 3 * dpr, PY(y)); });
        c.stroke();
        if (S.fmt.label === "on") { c.fillStyle = "#111"; c.font = 11 * dpr + "px sans-serif"; if (xa) c.fillText("x", cv.width - 10 * dpr, PY(0) - 5 * dpr); if (ya) c.fillText("y", PX(0) + 5 * dpr, 12 * dpr); }
      }
      drawPlots(c, PX, PY, dpr, cv);
      // functions: two samples per screen pixel; a big jump (an asymptote) breaks the line
      fs.forEach(function (f) {
        c.strokeStyle = COLORS[f.i]; c.lineWidth = 2 * dpr; c.lineJoin = "round"; c.beginPath();
        var prev = null, N = GW * 2;
        for (var k = 0; k <= N; k++) {
          var x = w.Xmin + (w.Xmax - w.Xmin) * k / N, y = yAt(f, x);
          if (!isFinite(y)) { prev = null; continue; }
          var py = Math.max(-cv.height, Math.min(2 * cv.height, PY(y)));
          if (prev != null && Math.abs(py - prev) < cv.height) c.lineTo(PX(x), py); else c.moveTo(PX(x), py);
          prev = py;
        }
        c.stroke();
      });
      if (cs.length) { var TR = tRange(), nT = Math.min(20000, Math.ceil((TR.hi - TR.lo) / TR.st - 1e-9)); // parametric/polar: one point each Tstep (θstep), joined
        cs.forEach(function (q) {
          c.strokeStyle = COLORS[q.i]; c.lineWidth = 2 * dpr; c.lineJoin = "round"; c.beginPath();
          var on = false;
          for (var k = 0; k <= nT; k++) {
            var p = q.xy(Math.min(TR.lo + k * TR.st, TR.hi));
            if (!isFinite(p[0]) || !isFinite(p[1])) { on = false; continue; }
            var px = Math.max(-cv.width, Math.min(2 * cv.width, PX(p[0]))), py = Math.max(-cv.height, Math.min(2 * cv.height, PY(p[1])));
            if (on) c.lineTo(px, py); else c.moveTo(px, py); on = true;
          }
          c.stroke();
        });
      }
      var top = body.querySelector(".sc84-gt"), bot = body.querySelector(".sc84-gb");
      if (g.mode === "free") {
        var cx = PX(g.x), cy = PY(g.y); c.strokeStyle = "#111"; c.lineWidth = 1.5 * dpr; c.beginPath(); c.moveTo(cx - 5 * dpr, cy); c.lineTo(cx + 5 * dpr, cy); c.moveTo(cx, cy - 5 * dpr); c.lineTo(cx, cy + 5 * dpr); c.stroke();
        if (S.fmt.coord === "on") bot.innerHTML = "X=" + esc(short(g.x)) + '<span class="r">Y=' + esc(short(g.y)) + "</span>";
      } else if (isP()) {
        var q = curF();
        if (q) {
          var pt = q.xy(g.t), qx = PX(pt[0]), qy = PY(pt[1]), tl = tv() + "=" + short(g.t) + (q.r ? '<span class="r">r=' + esc(short(q.r(g.t))) + "</span>" : "");
          if (isFinite(pt[0]) && isFinite(pt[1])) { c.strokeStyle = COLORS[q.i]; c.lineWidth = 2 * dpr; c.strokeRect(qx - 4 * dpr, qy - 4 * dpr, 8 * dpr, 8 * dpr); c.fillStyle = "#fff"; c.fillRect(qx - 2 * dpr, qy - 2 * dpr, 4 * dpr, 4 * dpr); }
          top.innerHTML = S.fmt.expr === "on" ? '<span style="color:' + COLORS[q.i] + '">' + esc(q.label) + "</span>" : "";
          if (g.num) bot.innerHTML = tv() + "=" + lineHtml(g.num, true);
          else if (g.out) bot.innerHTML = g.out.x != null ? "<div>" + esc(g.out.label) + "</div>X=" + esc(short(g.out.x)) + '<span class="r">Y=' + esc(short(g.out.y)) + "</span>" : esc(g.out.label);
          else bot.innerHTML = "<div>" + tl + "</div>X=" + esc(isFinite(pt[0]) ? short(pt[0]) : "") + '<span class="r">Y=' + esc(isFinite(pt[1]) ? short(pt[1]) : "") + "</span>";
        }
      } else {
        var f = curF();
        if (f) {
          var y = yAt(f, g.x), px = PX(g.x), py = PY(y);
          if (isFinite(y)) { c.strokeStyle = COLORS[f.i]; c.lineWidth = 2 * dpr; c.strokeRect(px - 4 * dpr, py - 4 * dpr, 8 * dpr, 8 * dpr); c.fillStyle = "#fff"; c.fillRect(px - 2 * dpr, py - 2 * dpr, 4 * dpr, 4 * dpr); }
          if (g.calc) g.calc.pts.forEach(function (p) { if (g.calc.type !== "int") { var bx = PX(p.x); c.fillStyle = "#111"; c.beginPath(); c.moveTo(bx, 7 * dpr); c.lineTo(bx - 5 * dpr, 0); c.lineTo(bx + 5 * dpr, 0); c.fill(); } });
          top.innerHTML = S.fmt.expr === "on" ? '<span style="color:' + COLORS[f.i] + '">' + E.YS[f.i] + "=" + esc(S.Y[f.i].t.map(tokText).join("")) + "</span>" : "";
          var prompt = g.calc ? PROMPTS[g.calc.type][g.calc.step] : "";
          if (g.num) bot.innerHTML = (prompt && prompt !== "X=" ? "<div>" + esc(prompt) + "</div>" : "") + "X=" + lineHtml(g.num, true);
          else if (g.out) bot.innerHTML = g.out.x != null ? (g.out.label ? "<div>" + esc(g.out.label) + "</div>" : "") + "X=" + esc(short(g.out.x)) + '<span class="r">Y=' + esc(short(g.out.y)) + "</span>" : esc(g.out.label);
          else bot.innerHTML = (prompt ? "<div>" + esc(prompt) + "</div>" : "") + "X=" + esc(short(g.x)) + '<span class="r">Y=' + esc(isFinite(y) ? short(y) : "") + "</span>";
        }
      }
      if (g.note) bot.innerHTML = esc(g.note);
    }

    // ---------- computer keyboard ----------
    root.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key, map = { Enter: "@enter", Backspace: "@back", Delete: "@del", Escape: "@clear", ArrowUp: "@up", ArrowDown: "@down", ArrowLeft: "@left", ArrowRight: "@right",
        "+": "+", "*": "×", "/": "÷", "^": "^", "(": "(", ")": ")", ".": ".", ",": ",", "!": "!", "=": "=", "<": "<", ">": ">" };
      var a = map[k], L = S.screen === "ed" && S.ed ? S.ed.rows[S.ed.at].L : S.screen === "graph" && S.g && S.g.num ? S.g.num : S.L;
      if (!a && /^[0-9]$/.test(k)) a = k;
      if (!a && k === "-") a = L.t.length && L.c > 0 && E.endsValue(L.t[L.c - 1]) ? "−" : L === S.L && !L.t.length && S.hist.length ? "−" : "⁻";
      if (!a && /^[xX]$/.test(k) && S.screen === "ed" && S.ed && S.ed.kind === "yeq") a = "@xt"; // typing x in Y= gives T in PARAMETRIC and θ in POLAR
      if (!a && /^[a-zA-Z]$/.test(k)) a = k.toUpperCase();
      if (!a) return;
      e.preventDefault(); S.shift = ""; press(a);
    });

    draw();
    return { press: press, state: S, draw: draw };
  }
  window.SatyaTI84 = { mount: mount };
})();
