# Draws the graphs used in the AP Calculus notes. Run: python3 scripts/ap-calculus/graphs.py
import sys, pathlib, numpy as np
root = pathlib.Path(__file__).parent.parent.parent; sys.path.insert(0, str(root / "scripts/ap-precalculus"))
from graphs import axes, save, plt, NAVY, RED
d = root / "public/course-img/ap-calc"; d.mkdir(parents=True, exist_ok=True)
FILL = "#c7d7f5"
def tag(a, x, y, s, c=NAVY): a.text(x, y, s, color=c, fontsize=14)
def lines(name, X, Y, box, lab, at, size):
    f, a = axes(*box, *size); a.plot(X, Y, "-o", color=NAVY, lw=2.2, ms=5); a.fill_between(np.linspace(X[0], X[-1], 400), np.interp(np.linspace(X[0], X[-1], 400), X, Y), color=FILL, alpha=.6); tag(a, *at, lab); save(f, d / name)
lines("rate.svg", [0, 2, 4, 6, 8], [0, 4, 4, 0, -4], (0, 8, -4, 5), "$r$", (4.4, 4.1), (5, 4.2))
lines("accum.svg", [0, 2, 4, 6, 8], [0, 2, 0, -1, 0], (0, 8, -2, 3), "$f$", (2.3, 2.1), (5.2, 3.2))
f, a = axes(0, 6, -5, 6, 4.6, 4.6); x = np.linspace(0, 6, 300); a.plot(x, x**2 - 6 * x + 5, color=NAVY, lw=2.2); a.plot([1, 3, 5], [0, -4, 0], "o", color=NAVY, ms=5); tag(a, 5.0, 4.2, "$f\\,'$"); save(f, d / "fprime.svg")
f, a = axes(-3, 2, -3, 3, 4.4, 4.2); x = np.linspace(-2.25, 2, 300); a.plot(x, 2 - x**2, color=NAVY, lw=2.2); a.plot([-3, 2.4], [-3, 2.4], color=RED, lw=2.2); u = np.linspace(-2, 1, 200); a.fill_between(u, u, 2 - u**2, color=FILL); tag(a, -2.9, 1.3, "$y=2-x^2$"); tag(a, 1.5, 2.6, "$y=x$", RED); save(f, d / "area.svg")
f, a = axes(0, 2, 0, 4, 4.4, 4.2); x = np.linspace(0, 1.75, 300); B = 1.13429; a.plot(x, 4 * np.exp(-x), color=NAVY, lw=2.2); a.plot(x, x**2, color=RED, lw=2.2); u = np.linspace(0, B, 200); a.fill_between(u, u**2, 4 * np.exp(-u), color=FILL); a.text(.38, 1.2, "$R$", fontsize=16); tag(a, .75, 2.2, "$f$"); tag(a, 1.62, 2.95, "$g$", RED); save(f, d / "region.svg")
def slope(name, fn, box, curves=()):
    f, a = axes(*box, 4.6, 4.2); X, Y = np.meshgrid(np.arange(box[0], box[1] + .1, .5), np.arange(box[2], box[3] + .1, .5)); m = fn(X, Y) * np.ones_like(X); L = .17 / np.sqrt(1 + m**2)
    for p, q, dx, dy in zip(X.flat, Y.flat, L.flat, (m * L).flat): a.plot([p - dx, p + dx], [q - dy, q + dy], color=NAVY, lw=1.3)
    a.grid(False); save(f, d / name)
slope("slope-a.svg", lambda x, y: x + y, (-3, 3, -3, 3)); slope("slope-b.svg", lambda x, y: x, (-3, 3, -3, 3)); slope("slope-c.svg", lambda x, y: y * (2 - y), (-1, 5, -1, 4))
f, a = plt.subplots(figsize=(5, 3.2)); t = np.linspace(0, 10, 300); a.plot(t, 100 / (1 + 19 * np.exp(-.9 * t)), color=NAVY, lw=2.4); T = np.log(19) / .9
a.axhline(100, color=RED, ls="--", lw=1.3); a.axhline(50, color="#777", ls=":", lw=1.3); a.plot([T], [50], "o", color=NAVY, ms=7); a.set_yticks([0, 50, 100]); a.set_yticklabels(["0", "$L/2$", "$L$"], fontsize=12); a.set_xticks([]); a.set_xlabel("$t$", fontsize=12); a.set_ylabel("$P$", fontsize=12, rotation=0); a.annotate("grows fastest here", (T, 50), (T + 1.2, 30), arrowprops=dict(arrowstyle="->", color="#444")); a.set_ylim(0, 112); a.set_xlim(0, 10)
for s in ("top", "right"): a.spines[s].set_visible(False)
save(f, d / "logistic.svg")
def polar(name, curves, box, shade=None):
    f, a = axes(*box, 4.4, 4.4); a.set_aspect("equal"); th = np.linspace(0, 2 * np.pi, 900)
    if shade: u = np.linspace(shade[2], shade[3], 300); o, i = shade[0](u), shade[1](u); a.fill(np.r_[o * np.cos(u), (i * np.cos(u))[::-1]], np.r_[o * np.sin(u), (i * np.sin(u))[::-1]], color=FILL)
    for fn, c, lab, at in curves: r = fn(th); a.plot(r * np.cos(th), r * np.sin(th), color=c, lw=2.2); tag(a, *at, lab, c)
    save(f, d / name)
polar("limacon.svg", [(lambda t: 1 + 2 * np.sin(t), NAVY, "$r=1+2\\sin\\theta$", (1.0, 3.0))], (-3, 3, -1, 3))
polar("polar2.svg", [(lambda t: 3 * np.sin(t), NAVY, "$3\\sin\\theta$", (1.4, 2.6)), (lambda t: 1 + np.sin(t), RED, "$1+\\sin\\theta$", (-2.9, .5))], (-3, 3, -1, 3), (lambda t: 3 * np.sin(t), lambda t: 1 + np.sin(t), np.pi / 6, 5 * np.pi / 6))
# Unit 1 quiz graphs. o = open circle, c = filled dot.
def pic(name, box, curves, opened=(), closed=(), labels=(), dash=(), size=(5, 4)):
    f, a = axes(*box, *size)
    for X, Y, col in curves: a.plot(X, Y, color=col, lw=2.3)
    for kind, v in dash: (a.axvline if kind == "x" else a.axhline)(v, color="#777", ls="--", lw=1.4)
    for p, q, *c in opened: a.plot([p], [q], "o", mfc="white", mec=c[0] if c else NAVY, ms=8, mew=2, zorder=5)
    for p, q, *c in closed: a.plot([p], [q], "o", color=c[0] if c else NAVY, ms=8, zorder=5)
    for p, q, s, *c in labels: tag(a, p, q, s, c[0] if c else NAVY)
    save(f, d / name)
seg = lambda *p, c=NAVY: ([q[0] for q in p], [q[1] for q in p], c)
def fn(g, a, b, c=NAVY): u = np.linspace(a, b, 600); return (u, g(u), c)
pic("u1-limits.svg", (-4, 6, -2, 4), [seg((-4, 1), (-2, 3)), seg((-2, 3), (1, 0)), seg((1, 2), (4, -1), (6, 3))], [(-2, 3), (1, 2)], [(-4, 1), (-2, 1), (1, 0), (6, 3)], [(4.4, 1.6, "$f$")])
pic("u1-asym.svg", (-3, 7, -4, 6), [fn(lambda u: 1 + 1 / (u - 2), -3, 1.8), fn(lambda u: 1 + 1 / (u - 2), 2.2, 7)], labels=[(3.1, 2.5, "$g$")], dash=[("x", 2), ("y", 1)])
pic("u1-asym2.svg", (-4, 6, -3, 6), [fn(lambda u: (u - 1) ** -2. - 1, -4, .62), fn(lambda u: (u - 1) ** -2. - 1, 1.38, 6)], labels=[(2, 2.2, "$h$")], dash=[("x", 1), ("y", -1)])
pic("u1-distance.svg", (0, 8, 0, 7), [seg((0, 0), (2, 6), (5, 6), (8, 0))], labels=[(3.1, 6.25, "$d$")])
pic("u1-squeeze.svg", (-2, 2, -1, 5), [fn(lambda u: 2 + u ** 2, -1.7, 1.7, RED), fn(lambda u: 2 - u ** 2, -1.7, 1.7, RED), fn(lambda u: 2 + u ** 2 * np.sin(9 / np.where(u == 0, 1e-9, u)), -1.6, 1.6)], [(0, 2)], labels=[(1.05, 4.1, "$h$", RED), (1.05, -.1, "$g$", RED), (-1.95, 2.3, "$f$")])
pic("u1-ivt.svg", (0, 7, -3, 5), [seg((0, -2), (2, 3), (4, -1), (6, 4))], closed=[(0, -2), (2, 3), (4, -1), (6, 4)], labels=[(5.6, 1.4, "$f$")])
pic("u1-types.svg", (-6, 6, -4, 5), [seg((-6, -1), (-3, 2)), seg((-3, 2), (0, 2)), fn(lambda u: 1 / (3 - u) - 1.333, 0, 2.82), fn(lambda u: 1 / (u - 3), 3.2, 6)], [(-3, 2), (0, 2)], [(-6, -1), (0, -1)], [(-5.6, 1.2, "$f$")], [("x", 3)])
pic("u1-ends.svg", (-8, 8, -3, 4), [fn(lambda u: .5 + 1.5 * u / np.sqrt(u * u + 2), -8, 8)], labels=[(1.4, .9, "$f$")], dash=[("y", 2), ("y", -1)])
pic("u1-fg.svg", (-2, 6, -2, 4), [seg((-1.5, 3.5), (2, 0), (5.5, 3.5)), seg((-2, -1), (2, 3), c=RED), seg((2, -1), (6, 3), c=RED)], [(2, 3, RED)], [(2, -1, RED)], [(-1.6, 2.1, "$f$"), (4.6, 1, "$g$", RED)])
print(len(list(d.glob("*.svg"))), "graphs")
