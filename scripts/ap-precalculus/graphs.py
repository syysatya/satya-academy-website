import numpy as np, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
matplotlib.rcParams.update({"svg.hashsalt": "sa", "svg.fonttype": "path", "font.size": 11, "mathtext.fontset": "cm"})
NAVY, RED = "#1d3a8a", "#b91c1c"
def axes(x0, x1, y0, y1, w=4.6, h=3.8):
    f, a = plt.subplots(figsize=(w, h)); a.set_xlim(x0 - .4, x1 + .6); a.set_ylim(y0 - .4, y1 + .6)
    a.set_xticks(range(x0, x1 + 1)); a.set_yticks(range(y0, y1 + 1)); a.grid(color="#d5dbe6", lw=.7); a.set_axisbelow(True)
    for s in ("top", "right"): a.spines[s].set_visible(False)
    a.spines["left"].set_position("zero"); a.spines["bottom"].set_position("zero"); a.tick_params(length=0, labelsize=8.5)
    a.set_xticklabels([str(t) if t else "" for t in range(x0, x1 + 1)]); a.set_yticklabels([str(t) if t else "" for t in range(y0, y1 + 1)])
    a.text(x1 + .55, .15, "$x$", fontsize=12); a.text(.15, y1 + .35, "$y$", fontsize=12); return f, a
def save(f, p): f.savefig(p, bbox_inches="tight", facecolor="white", metadata={"Date": None}); plt.close(f)
def build(d):
    d.mkdir(parents=True, exist_ok=True)
    f, a = axes(0, 8, 0, 6); x = np.linspace(0, 8, 300); fn = lambda x: .375 * (x**3 / 3 - 4 * x**2 + 12 * x) + 1
    a.plot(x, fn(x), color=NAVY, lw=2.2); p = np.array([0, 2, 4, 6, 8]); a.plot(p, fn(p), "o", color=NAVY, ms=5); a.text(7.1, 4.9, "$f$", color=NAVY, fontsize=14); save(f, d / "u1-cubic.svg")
    f, a = axes(-4, 4, -9, 10, 4.6, 4.6); x = np.linspace(-4, 4, 500); y = .5 * (x + 2)**2 * (x - 1) * (x - 3); y[(y > 10.4)] = np.nan
    a.set_yticks(range(-8, 11, 2)); a.set_yticklabels([str(t) if t else "" for t in range(-8, 11, 2)])
    a.plot(x, y, color=NAVY, lw=2.2); a.plot([-2, 1, 3], [0, 0, 0], "o", color=NAVY, ms=5); a.text(3.5, 7, "$p$", color=NAVY, fontsize=14); save(f, d / "u1-quartic.svg")
    def rat(name, fn, va, ha, box, hole=None, lab=(0, 0)):
        x0, x1, y0, y1 = box; f, a = axes(*box, 4.8, 4.2)
        for u, v in ((x0 - .4, va - 1e-3), (va + 1e-3, x1 + .4)):
            x = np.linspace(u, v, 4000); y = fn(x); y[(y > y1 + .5) | (y < y0 - .35)] = np.nan; a.plot(x, y, color=NAVY, lw=2.2)
        a.axvline(va, color=RED, ls="--", lw=1.3); a.axhline(ha, color=RED, ls="--", lw=1.3)
        if hole: a.plot(*hole, "o", mfc="white", mec=NAVY, mew=1.8, ms=7, zorder=5)
        a.text(*lab, "$r$", color=NAVY, fontsize=14); save(f, d / name)
    rat("u1-rational-a.svg", lambda x: (3 * x - 3) / (x + 2), -2, 3, (-8, 6, -4, 10), lab=(5.4, 1.2))
    rat("u1-rational-b.svg", lambda x: (x + 1) * (x - 3) / (x - 1)**2, 1, 1, (-6, 8, -6, 3), lab=(6.8, .25))
    rat("u1-hole.svg", lambda x: (x + 2) / (x - 4), 4, 1, (-6, 10, -6, 7), hole=(2, -2), lab=(8.8, 2.6))
    f, a = axes(-4, 4, -3, 5); X, Y = [-4, -2, 2, 4], [0, 4, -2, 0]; a.plot(X, Y, "-o", color=NAVY, lw=2.2, ms=5); a.text(-1.3, 3.4, "$f$", color=NAVY, fontsize=14); save(f, d / "u1-piecewise.svg")
    f, a = plt.subplots(figsize=(4.6, 2.8)); x = np.arange(1, 10); y = np.array([2.1, .9, -.2, -1.1, -1.4, -1.2, -.3, .8, 2.0]); a.axhline(0, color="#333", lw=1); a.plot(x, y, "o", color=NAVY, ms=6)
    a.set_xlabel("$x$"); a.set_ylabel("Residual"); a.set_xticks(x); a.set_ylim(-3, 3); a.grid(color="#d5dbe6", lw=.7); save(f, d / "u1-residuals.svg")
