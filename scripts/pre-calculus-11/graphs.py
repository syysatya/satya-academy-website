# Pictures for Pre-Calculus 11, in the same style as the AP Precalculus ones.
import numpy as np, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
matplotlib.rcParams.update({"svg.hashsalt": "sa", "svg.fonttype": "path", "font.size": 11, "mathtext.fontset": "cm"})
NAVY, RED, GREY = "#1d3a8a", "#b91c1c", "#d5dbe6"
made, out = set(), None
def save(f, name):
    f.savefig(out / (name + ".svg"), bbox_inches="tight", facecolor="white", metadata={"Date": None}); plt.close(f); made.add(name)
def axes(x0, x1, y0, y1, w=4.4, h=3.8, sx=1, sy=1):
    f, a = plt.subplots(figsize=(w, h)); a.set_xlim(x0 - .4 * sx, x1 + .7 * sx); a.set_ylim(y0 - .4 * sy, y1 + .7 * sy)
    xs, ys = np.arange(x0, x1 + 1, sx), np.arange(y0, y1 + 1, sy); a.set_xticks(xs); a.set_yticks(ys); a.grid(color=GREY, lw=.7); a.set_axisbelow(True)
    for s in ("top", "right"): a.spines[s].set_visible(False)
    a.spines["left"].set_position("zero"); a.spines["bottom"].set_position("zero"); a.tick_params(length=0, labelsize=8.5)
    a.set_xticklabels([str(t) if t else "" for t in xs]); a.set_yticklabels([str(t) if t else "" for t in ys])
    a.text(x1 + .5 * sx, .15 * sy, "$x$", fontsize=12); a.text(.15 * sx, y1 + .4 * sy, "$y$", fontsize=12); return f, a
def blank(w=4.2, h=3):
    f, a = plt.subplots(figsize=(w, h)); a.set_aspect("equal"); a.axis("off"); return f, a
def txt(a, x, y, s, c="#111", size=13): a.text(x, y, s, ha="center", va="center", color=c, fontsize=size)
def poly(a, pts, c=NAVY, fill=True):
    p = np.array(list(pts) + [pts[0]], float); a.plot(p[:, 0], p[:, 1], color=c, lw=2.2, solid_joinstyle="round")
    if fill: a.fill(p[:, 0], p[:, 1], color=c, alpha=.07)
def rect(name, w, h, top, side, area=None):
    f, a = blank(); poly(a, [(0, 0), (w, 0), (w, h), (0, h)]); txt(a, w / 2, h + (.6 if "dfrac" in top else .32), top); a.text(w + .15, h / 2, side, va="center", fontsize=13)
    if area: txt(a, w / 2, h / 2, area)
    a.set_xlim(-.3, w + 2.2); a.set_ylim(-.3, h + 1.1); save(f, name)
def right(a, p, u, v, s=.28):
    p, u, v = map(np.array, (p, u, v)); u = s * u / np.linalg.norm(u); v = s * v / np.linalg.norm(v); q = np.array([p + u, p + u + v, p + v]); a.plot(q[:, 0], q[:, 1], color="#333", lw=1.2)
def angle(a, p, q, r, lab=None, rad=.7, off=1.55, c=RED, size=12):  # angle at p between q and r
    p, q, r = (np.array(z, float) for z in (p, q, r)); t1, t2 = (np.arctan2(*(z - p)[::-1]) for z in (q, r)); d = (t2 - t1 + np.pi) % (2 * np.pi) - np.pi
    t = np.linspace(t1, t1 + d, 60); a.plot(p[0] + rad * np.cos(t), p[1] + rad * np.sin(t), color=c, lw=1.6)
    if lab: m = t1 + d / 2; txt(a, p[0] + rad * off * np.cos(m), p[1] + rad * off * np.sin(m), lab, c, size)
def triangle(name, pts, names, sides, angs, w=4.6, h=3.3, rad=.8, off=1.6, so=.42):
    # sides: label opposite each corner; angs: label at each corner
    f, a = blank(w, h); pts = [np.array(p, float) for p in pts]; poly(a, pts); g = sum(pts) / 3
    for i in range(3):
        p, q, r = pts[i], pts[(i + 1) % 3], pts[(i + 2) % 3]; m = (q + r) / 2; n = np.array([-(r - q)[1], (r - q)[0]]); n /= np.linalg.norm(n); n = n if n @ (m - g) > 0 else -n
        if names[i]: txt(a, *(p + .38 * (p - g) / np.linalg.norm(p - g)), names[i])
        if sides[i]: long = 1 + .11 * max(0, len(sides[i]) - 3) * abs(n[0]); txt(a, *(m + so * long * n), sides[i])
        if angs[i] == "90": right(a, p, q - p, r - p)
        elif angs[i]: angle(a, p, q, r, angs[i], rad, off)
    a.margins(.16); save(f, name)
def solve(b, c, A):  # corners A, B, C with AB = c, AC = b, angle A in degrees
    t = np.radians(A); return [(0, 0), (c, 0), (b * np.cos(t), b * np.sin(t))]
def numline(name, segs, x0=-6, x1=6, pts=()):
    f, a = plt.subplots(figsize=(5.2, .9)); a.axis("off"); a.set_xlim(x0 - .8, x1 + .8); a.set_ylim(-1, 1.1)
    a.annotate("", xy=(x1 + .8, 0), xytext=(x0 - .8, 0), arrowprops=dict(arrowstyle="<|-|>", color="#333", lw=1.3))
    for t in range(x0, x1 + 1): a.plot([t, t], [-.13, .13], color="#333", lw=1); a.text(t, -.62, str(t).replace("-", "−"), ha="center", va="center", fontsize=9.5)
    for l, r, lo, hi in segs:  # lo, hi: closed (1), open (0), arrow (None)
        a.plot([l if lo is not None else x0 - .5, r if hi is not None else x1 + .5], [0, 0], color=NAVY, lw=4.5, solid_capstyle="butt", zorder=3)
        for v, k in ((l, lo), (r, hi)):
            if k is not None: a.plot([v], [0], "o", ms=9, mew=2, mec=NAVY, mfc=NAVY if k else "white", zorder=5)
    for v, s in pts: a.plot([v], [0], "o", color=NAVY, ms=7, zorder=5); txt(a, v, .62, s, NAVY, 12)
    save(f, name)
def arm(name, deg=None, pt=None, lab=None, n=6):
    f, a = axes(-n, n, -n, n, 4, 4); a.set_aspect("equal"); t = np.radians(deg) if pt is None else np.arctan2(pt[1], pt[0]) % (2 * np.pi); L = n if pt is None else np.hypot(*pt) * 1.25
    a.annotate("", xy=(L * np.cos(t), L * np.sin(t)), xytext=(0, 0), arrowprops=dict(arrowstyle="-|>", color=NAVY, lw=2.4, shrinkA=0, shrinkB=0)); a.plot([0, n], [0, 0], color=NAVY, lw=2.4)
    u = np.linspace(0, t, 100); r = n * .24; a.plot(r * np.cos(u), r * np.sin(u), color=RED, lw=1.8); m = t * .3 if t < np.pi else np.pi * .3; txt(a, r * 1.65 * np.cos(m), r * 1.65 * np.sin(m), lab or r"$\theta$", RED)
    if pt is None: a.set_xticklabels([]); a.set_yticklabels([])
    else: a.plot(*pt, "o", color=NAVY, ms=6)
    return f, a
def parab(name, fn, box, pts=(), w=4.2, h=3.8, lab=None, ticks=True, sy=1):
    f, a = axes(*box, w, h, sy=sy); x = np.linspace(box[0] - .3, box[1] + .5, 500); y = fn(x); y[(y > box[3] + .5 * sy) | (y < box[2] - .35 * sy)] = np.nan; a.plot(x, y, color=NAVY, lw=2.2)
    for p in pts: a.plot(*p, "o", color=NAVY, ms=5)
    if not ticks: a.set_xticklabels([]); a.set_yticklabels([])
    if lab: a.text(*lab, "$y=f(x)$", color=NAVY, fontsize=12)
    save(f, name)
def circle(name, deg, p, n):
    f, a = plt.subplots(figsize=(3.8, 3.8)); a.set_aspect("equal"); a.axis("off"); a.set_xlim(-1.5, 1.6); a.set_ylim(-1.5, 1.55); t = np.linspace(0, 2 * np.pi, 300); a.plot(np.cos(t), np.sin(t), color=NAVY, lw=2.2)
    for q in ((1.35, 0), (0, 1.35)): a.annotate("", xy=q, xytext=(-q[0], -q[1]), arrowprops=dict(arrowstyle="-|>", color="#333", lw=1.1))
    txt(a, 1.42, .12, "$x$"); txt(a, .13, 1.4, "$y$"); r = np.radians(deg); c, s = np.cos(r), np.sin(r); a.plot([0, c], [0, s], color=RED, lw=2.2); a.plot([c], [s], "o", color=RED, ms=7, zorder=5); txt(a, c * 1.2, s * 1.2, p, RED)
    txt(a, 1.12, -.13, "$1$", size=11); u = np.linspace(0, r, 80); a.plot(.25 * np.cos(u), .25 * np.sin(u), color=RED, lw=1.5); txt(a, *n)
    if name.endswith("2"): a.plot([c, c], [0, s], color="#333", ls="--", lw=1.2); txt(a, c, .16, r"$-\frac{1}{2}$", size=14)
    save(f, name)
def money(name, xs, ys, xl, yl, labs=(), w=4.6, h=3.2):
    f, a = plt.subplots(figsize=(w, h))
    for (x, y), c in zip(zip(xs, ys), (NAVY, RED)): a.plot(x, y, color=c, lw=2.3)
    a.set_xlabel(xl); a.set_ylabel(yl); a.grid(color=GREY, lw=.7); a.set_axisbelow(True); a.set_ylim(0); a.set_xlim(0)
    a.yaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, _: f"{int(v):,}".replace(",", " ")))
    for s in ("top", "right"): a.spines[s].set_visible(False)
    for (x, y, s), c in zip(labs, (NAVY, RED)): txt(a, x, y, s, c)
    save(f, name)

def build(d):
    global out; out = d; d.mkdir(parents=True, exist_ok=True)
    # Chapter 1
    f, a = plt.subplots(figsize=(5.4, 3.3)); a.axis("off"); a.set_xlim(0, 10); a.set_ylim(0, 6.2)
    a.add_patch(plt.Rectangle((.1, .1), 9.8, 5.9, fc="white", ec="#333", lw=1.6)); a.text(.35, 5.55, "Real numbers", fontsize=11)
    for x, w, y, h, al, s, l in ((.4, 6.5, .4, 4.9, .08, "Rational", "S"), (.7, 4.9, .7, 3.8, .12, "Integers", "R"), (1, 3.3, 1, 2.7, .16, "Whole", "Q"), (1.3, 1.7, 1.3, 1.6, .22, "Natural", "P")):
        a.add_patch(plt.Rectangle((x, y), w, h, fc=NAVY, alpha=al)); a.add_patch(plt.Rectangle((x, y), w, h, fill=False, ec=NAVY, lw=1.5)); a.text(x + .15, y + h - .42, s, fontsize=9.5, color=NAVY); txt(a, x + w - (.6 if l != "P" else .85), y + h / 2 - .3, f"${l}$", RED, 15)
    a.add_patch(plt.Rectangle((7.2, .4), 2.4, 4.9, fc=RED, alpha=.08)); a.add_patch(plt.Rectangle((7.2, .4), 2.4, 4.9, fill=False, ec=RED, lw=1.5)); a.text(7.35, 4.88, "Irrational", fontsize=9.5, color=RED); txt(a, 8.4, 2.6, "$T$", RED, 15); save(f, "c1-sets")
    numline("c1-line", [], -4, 4, [(-3.5, "$A$"), (-2.65, "$B$"), (-1.7, "$C$"), (2.65, "$D$")])
    f, a = blank(3, 2.8); poly(a, [(0, 0), (3, 0), (3, 3), (0, 3)]); txt(a, 1.5, 1.5, "$90$ cm²"); txt(a, 1.5, -.35, "$s$"); txt(a, 3.3, 1.5, "$s$"); save(f, "c1-square")
    triangle("c1-tri", [(0, 0), (6, 0), (0, 4)], ["", "", ""], ["$c$", "4 cm", "6 cm"], ["90", "", ""], so=.55)
    f, a = blank(3, 3); s, k = 3, 1.1; poly(a, [(0, 0), (s, 0), (s, s), (0, s)]); poly(a, [(s, 0), (s + k, k), (s + k, s + k), (s, s)]); poly(a, [(0, s), (s, s), (s + k, s + k), (k, s + k)]); txt(a, 1.5, 1.5, "$V=200$ cm³", size=12); txt(a, 1.5, -.35, "$e$"); save(f, "c1-cube")
    # Chapter 2
    rect("c2-rect", 5, 2, r"$\sqrt{75}$ cm", r"$\sqrt{12}$ cm")
    f, a = blank(); poly(a, [(0, 0), (6, 0), (2.2, 3)]); a.plot([2.2, 2.2], [0, 3], color=RED, ls="--", lw=1.5); right(a, (2.2, 0), (1, 0), (0, 1)); txt(a, 3, -.45, r"$4\sqrt{6}$ cm"); txt(a, 3.05, 1.05, r"$3\sqrt{2}$ cm", RED, 12); save(f, "c2-tri")
    f, a = blank(3, 2.8); poly(a, [(0, 0), (3, 0), (3, 3), (0, 3)]); txt(a, 1.5, -.4, r"$\left(\sqrt{6}+\sqrt{2}\right)$ cm"); save(f, "c2-sq")
    # Chapter 3
    rect("c3-rect", 5, 2.4, "length = ?", "$x+4$", "area $=x^2+9x+20$")
    f, a = blank(3.4, 3.2); poly(a, [(0, 0), (4, 0), (4, 4), (0, 4)]); a.add_patch(plt.Rectangle((2.6, 2.6), 1.4, 1.4, fc="white", ec=NAVY, lw=2, zorder=3)); txt(a, 2, -.4, "$2x$"); txt(a, -.45, 2, "$2x$"); txt(a, 3.3, 2.3, "$5$"); txt(a, 2.3, 3.3, "$5$"); save(f, "c3-cut")
    parab("c3-par", lambda x: x**2 - 2 * x - 3, (-3, 5, -5, 6), [(-1, 0), (3, 0)])
    f, a = axes(-7, 6, -3, 6, 5, 3.6); x = np.linspace(-6, 6.4, 600); a.plot(x, np.sqrt(np.maximum(x + 6, 0)), color=NAVY, lw=2.2); a.plot([-3.3, 6.4], [-3.3, 6.4], color=RED, lw=2.2); a.plot([3], [3], "o", color="#111", ms=6); a.text(-5.6, 2.1, r"$y=\sqrt{x+6}$", color=NAVY, fontsize=12); a.text(4, 5.4, "$y=x$", color=RED, fontsize=12, ha="right"); save(f, "c3-rad")
    triangle("c3-rtri", [(0, 0), (6, 0), (0, 2.5)], ["", "", ""], ["$13$", "$x$", "$x+7$"], ["90", "", ""], so=.42)
    f, a = blank(4.4, 3.2); a.add_patch(plt.Rectangle((0, 0), 14, 10, fc=RED, alpha=.1)); poly(a, [(0, 0), (14, 0), (14, 10), (0, 10)], RED, False); a.add_patch(plt.Rectangle((2, 2), 10, 6, fc="white")); poly(a, [(2, 2), (12, 2), (12, 8), (2, 8)]); txt(a, 7, 3, "$10$ m"); txt(a, 10.8, 5, "$6$ m"); txt(a, 7, 5.6, "garden", NAVY, 11); txt(a, 1, 5, "$x$", RED); txt(a, 13, 5, "$x$", RED); txt(a, 7, 1, "$x$", RED); txt(a, 7, 9, "$x$", RED); save(f, "c3-path")
    # Chapter 4
    f, a = arm("", 140, lab=r"$140^\circ$"); save(f, "c4-140")
    f, a = arm("", pt=(-3, 4)); a.text(-3.4, 3.7, "$P(-3,\\,4)$", ha="right", fontsize=11, bbox=dict(fc="white", ec="none", pad=1)); save(f, "c4-p34")
    f, a = arm("", pt=(2, -4)); a.text(2.4, -4, "$Q(2,\\,-4)$", fontsize=11, bbox=dict(fc="white", ec="none", pad=1)); save(f, "c4-q")
    f, a = axes(-3, 3, -3, 3, 3.4, 3.4); a.set_aspect("equal"); a.grid(False); a.set_xticks([]); a.set_yticks([]); [txt(a, 1.6 * x, 1.6 * y, s, NAVY, 18) for x, y, s in ((1, 1, "I"), (-1, 1, "II"), (-1, -1, "III"), (1, -1, "IV"))]; save(f, "c4-cast")
    q = 3**.5; triangle("c4-306090", [(0, 0), (2 * q, 0), (2 * q, 2)], ["", "", ""], ["$1$", "$2$", r"$\sqrt{3}$"], [r"$30^\circ$", "90", r"$60^\circ$"], rad=.5, off=1.75, so=.3)
    circle("c4-unit", 150, "$P$", (.32, .33, r"$150^\circ$", RED, 11)); circle("c4-unit2", 240, "$R$", (.28, .33, r"$\theta$", RED, 13))
    # Chapter 5
    t = np.radians(38); triangle("c5-r1", [(0, 0), (6 * np.cos(t), 0), (6 * np.cos(t), 6 * np.sin(t))], ["", "", ""], ["$x$", "15 cm", ""], [r"$38^\circ$", "90", ""], off=1.7, so=.45)
    triangle("c5-r2", [(0, 0), (5.6, 0), (5.6, 3.6)], ["", "", ""], ["9 m", "", "14 m"], [r"$\theta$", "90", ""], so=.45)
    k = 6 / np.sin(np.radians(75)); triangle("c5-s1", solve(k * np.sin(np.radians(65)), 6, 40), ["$A$", "$B$", "$C$"], ["12 cm", "$b$", ""], [r"$40^\circ$", r"$65^\circ$", ""], off=1.65, so=.62)
    k = 6 / np.sin(np.radians(57)); triangle("c5-fire", solve(k * np.sin(np.radians(75)), 6, 48), ["$A$", "$B$", "$F$"], ["", "", "8 km"], [r"$48^\circ$", r"$75^\circ$", ""], off=1.65)
    triangle("c5-c1", solve(3.8, 5.5, 58), ["", "", ""], ["$x$", "9 cm", "13 cm"], [r"$58^\circ$", "", ""], off=1.65, so=.55)
    triangle("c5-t1", solve(6, 4, 55.77), ["$P$", "$Q$", "$R$"], ["$10$", "$12$", "$8$"], ["", "", ""], h=3.6)
    f, a = blank(5, 3.2); A, C = np.array([0, 0]), np.array([4.6, 3.2]); r = 3.7; dx = (r**2 - 3.2**2)**.5; a.plot([0, 8], [0, 0], color="#333", lw=1.4)
    for p in ((4.6 - dx, 0), (4.6 + dx, 0)): a.plot([C[0], p[0]], [C[1], p[1]], color=RED, lw=2.2)
    a.plot([0, C[0]], [0, C[1]], color=NAVY, lw=2.2); u = np.radians(np.linspace(225, 318, 80)); a.plot(C[0] + r * np.cos(u), C[1] + r * np.sin(u), color=RED, lw=1, ls=":"); a.plot([4.6, 4.6], [0, 3.2], color="#333", ls="--", lw=1.2); right(a, (4.6, 0), (1, 0), (0, 1), .22)
    txt(a, -.35, 0, "$A$"); txt(a, 4.6, 3.55, "$C$"); txt(a, 4.6 - dx, -.42, "$B_1$"); txt(a, 4.6 + dx, -.42, "$B_2$"); txt(a, 2, 1.85, "$b$", NAVY); txt(a, 3.2, 1.35, "$a$", RED); txt(a, 5.85, 1.85, "$a$", RED); txt(a, 4.8, 1.1, "$h$"); save(f, "c5-amb")
    f, a = blank(4.8, 3.6); a.set_xlim(-1.2, 6.8); a.set_ylim(-.6, 4.4); D = lambda b: np.array([np.sin(np.radians(b)), np.cos(np.radians(b))]); p0 = np.array([0., 0]); p1 = 3 * D(40); p2 = p1 + 4.5 * D(110)
    for p in (p0, p1): a.annotate("", xy=p + (0, 1.5), xytext=p, arrowprops=dict(arrowstyle="-|>", color="#555", lw=1.1, ls="--")); txt(a, *(p + (0, 1.7)), "N", "#555", 10)
    a.plot(*zip(p0, p1, p2), color=NAVY, lw=2.3); a.plot(*zip(p0, p2), color=RED, ls="--", lw=1.8); angle(a, p0, p0 + (0, 1), p1, r"$40^\circ$", .7, 1.6, "#111", 11); angle(a, p1, p1 + (0, 1), p2, r"$110^\circ$", .55, 1.9, "#111", 11)
    txt(a, 1.6, .95, "30 km", NAVY, 11); txt(a, 4.5, 1.95, "45 km", NAVY, 11); txt(a, 3.3, -.05, "$d$", RED); a.plot(*p0, "o", color=NAVY); txt(a, -.55, -.1, "start", size=10); save(f, "c5-ship")
    k = 6 / np.sin(np.radians(83)); P = solve(k * np.sin(np.radians(62)), 6, 35); f, a = blank(4.8, 2.7); poly(a, P); a.plot([P[2][0]] * 2, [0, P[2][1]], color=RED, ls="--", lw=1.6); right(a, (P[2][0], 0), (-1, 0), (0, 1), .22); txt(a, P[2][0] - .25, 1.2, "$h$", RED); a.plot(*P[2], "o", color=RED, ms=11); angle(a, P[0], P[1], P[2], r"$35^\circ$", .8, 1.6, NAVY); angle(a, P[1], P[0], P[2], r"$62^\circ$", .55, 1.75, NAVY); txt(a, -.3, 0, "$A$"); txt(a, 6.3, 0, "$B$"); txt(a, 3, -.4, "200 m"); a.margins(.08); save(f, "c5-balloon")
    P = [np.array(p, float) for p in solve(6.8, 5.5, 68)]; R = np.radians(200); rot = np.array([[np.cos(R), -np.sin(R)], [np.sin(R), np.cos(R)]]); triangle("c5-lake", [rot @ P[0], rot @ P[1], rot @ P[2]], ["$C$", "$B$", "$A$"], ["lake", "340 m", "275 m"], [r"$68^\circ$", "", ""], h=3.8, rad=1, so=.85)
    # Chapter 6
    parab("c6-p1", lambda x: (x + 2) * (x - 4), (-4, 6, -10, 4), [(-2, 0), (4, 0), (0, -8)], h=4.4, sy=2)
    parab("c6-p2", lambda x: -(x - 1)**2 + 4, (-3, 5, -5, 5), [(-1, 0), (3, 0), (1, 4)])
    parab("c6-p3", lambda x: -.6 * (x - 1.5)**2 + 3.6, (-3, 5, -3, 5), ticks=False)
    parab("c6-p4", lambda x: (x - 2)**2 - 3, (-2, 6, -4, 5), [(2, -3), (0, 1)]); parab("c6-p5", lambda x: .7 * (x - 1)**2 + 1.5, (-3, 5, -2, 6))
    parab("c6-t1", lambda x: (x + 1)**2 - 4, (-5, 3, -5, 5), [(-1, -4), (-3, 0), (1, 0)])
    f, a = plt.subplots(figsize=(4.8, 3.4)); t = np.linspace(0, 2 + 4.4**.5, 300); a.plot(t, -5 * (t - 2)**2 + 22, color=NAVY, lw=2.3); a.plot([0, 2], [2, 22], "o", color=NAVY, ms=6); a.text(2.1, 22.7, "$(2,\\,22)$", fontsize=11); a.text(.12, 1.2, "$(0,\\,2)$", fontsize=11)
    a.set_xlim(0, 5); a.set_ylim(0, 26); a.set_xlabel("Time $t$ (s)"); a.set_ylabel("Height $h$ (m)"); a.set_xticks(range(6)); a.set_yticks(range(0, 26, 5)); a.grid(color=GREY, lw=.7); [a.spines[s].set_visible(False) for s in ("top", "right")]; save(f, "c6-ball")
    f, a = blank(4.4, 2.6); a.add_patch(plt.Rectangle((-.6, 2.4), 7.2, .5, fc="#e5e7eb", ec="#777", hatch="//", lw=1)); txt(a, 3, 3.2, "barn wall", "#444", 11); a.plot([0, 0, 6, 6], [2.4, 0, 0, 2.4], color=NAVY, lw=2.4); txt(a, -.35, 1.2, "$x$"); txt(a, 6.35, 1.2, "$x$"); txt(a, 3, -.4, "$60-2x$"); a.margins(.05); save(f, "c6-pen")
    f, a = blank(4.4, 2.6); poly(a, [(0, 0), (6, 0), (6, 3), (0, 3)]); a.plot([3, 3], [0, 3], color=NAVY, lw=2.4); [txt(a, x, 1.5, "$x$") for x in (-.35, 3.3, 6.35)]; txt(a, 3, 3.4, "$L$"); save(f, "c6-split")
    # Chapter 7
    rect("c7-rect", 5, 2.4, "length = ?", "$x+3$", "area $=x^2+8x+15$"); rect("c7-per", 5, 2.4, r"$\dfrac{3}{x}$", r"$\dfrac{2}{x+1}$")
    f, a = blank(5.4, 2.8); A = np.array([(0, 0), (3, 0), (.9, 1.7)]); B = A * 1.4 + (4.3, 0); poly(a, list(map(tuple, A))); poly(a, list(map(tuple, B)), RED)
    for T in (A, B):
        c = np.hypot(*(T[1] - T[0])) / 3; angle(a, T[0], T[1], T[2], None, .4 * c, c="#111"); angle(a, T[1], T[0], T[2], None, .45 * c, c="#111"); angle(a, T[1], T[0], T[2], None, .56 * c, c="#111")
    txt(a, .2, 1.05, "$x$"); txt(a, 1.5, -.35, "$6$"); txt(a, 4.25, 1.4, "$x+4$"); txt(a, 6.4, -.35, "$9$"); save(f, "c7-sim")
    # Chapter 8
    numline("c8-n1", [(-2, 6, 0, None)]); numline("c8-n2", [(-1, 4, 1, 0)]); numline("c8-n3", [(-6, -3, None, 0), (2, 6, 1, None)])
    parab("c8-g1", lambda x: (x + 1) * (x - 3), (-3, 5, -5, 6), [(-1, 0), (3, 0)], lab=(4, 3.2)); parab("c8-g2", lambda x: -.5 * (x + 4) * (x - 2), (-6, 4, -4, 6), [(-4, 0), (2, 0)], lab=(1.3, 3.6))
    f, a = plt.subplots(figsize=(5, 1.2)); a.axis("off"); a.set_xlim(-10, 6); a.set_ylim(-1, 1.2); a.annotate("", xy=(6, 0), xytext=(-10, 0), arrowprops=dict(arrowstyle="<|-|>", color="#333", lw=1.3))
    for v in (-5, 1): a.plot([v, v], [-.2, .9], color="#333", lw=1.2); a.text(v, -.65, str(v).replace("-", "−"), ha="center", va="center", fontsize=11)
    for v, s, c in ((-7.5, "+", NAVY), (-2, "−", RED), (3.5, "+", NAVY)): txt(a, v, .5, s, c, 20)
    save(f, "c8-sign")
    # Chapter 9
    t = np.linspace(0, 30, 200); money("c9-grow", [t, t], [1000 * (1 + .07 * t), 1000 * 1.07**t], "Years", "Amount ($\\$$)", [(26, 1900, "$A$"), (24, 6300, "$B$")])
    n = np.arange(0, 49); R = 352.275; money("c9-loan", [n], [15000 * 1.005**n - R * (1.005**n - 1) / .005], "Month", "Balance ($\\$$)"); t = np.linspace(0, 10, 200); money("c9-dep", [t], [40000 * .8**t], "Years", "Value ($\\$$)")
    f, a = plt.subplots(figsize=(5, 1.3)); a.axis("off"); a.barh([0], [1650], color=RED, alpha=.8); a.barh([0], [676], left=[1650], color=NAVY, alpha=.85); txt(a, 825, 0, "Interest 1650", "white", 11.5); txt(a, 1988, 0, "Principal 676", "white", 9.5); txt(a, 1163, .62, "One payment: 2326 dollars", size=11); save(f, "c9-bar")
    f, ax = plt.subplots(2, 2, figsize=(4.8, 3.8)); t = np.linspace(0, 1, 100)
    for a, s, y in zip(ax.flat, "ABCD", (.2 + .6 * t, .1 + .1 * 8**t, .15 + .7 * (1 - np.exp(-4 * t)), .5 + 0 * t)):
        a.plot(t, y, color=NAVY, lw=2.3); a.set_xlim(0, 1.05); a.set_ylim(0, 1); a.set_xticks([]); a.set_yticks([]); a.set_title(s, fontsize=12, color=RED); a.set_xlabel("time", fontsize=9); a.set_ylabel("amount", fontsize=9); [a.spines[k].set_visible(False) for k in ("top", "right")]
    f.tight_layout(); save(f, "c9-four")
    return made
