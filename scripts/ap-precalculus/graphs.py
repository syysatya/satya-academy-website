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

def build23(d):
    A = lambda f, a, x, fn, lab, at, **k: (a.plot(x, fn(x), color=NAVY, lw=2.2, **k), a.text(*at, lab, color=NAVY, fontsize=14))
    f, a = axes(-4, 3, 0, 12); x = np.linspace(-4, 2, 200); A(f, a, x, lambda x: 3 * 2**x, "$f$", (1.1, 10)); a.plot([0, 1, 2], [3, 6, 12], "o", color=NAVY, ms=5); save(f, d / "u2-exp.svg")
    f, a = axes(-3, 7, -4, 4); x = -2 + np.geomspace(.06, 9, 300); A(f, a, x, lambda x: np.log2(x + 2), "$f$", (6.6, 3.4)); a.axvline(-2, color=RED, ls="--", lw=1.3); a.plot([-1, 0, 2, 6], [0, 1, 2, 3], "o", color=NAVY, ms=5); save(f, d / "u2-log.svg")
    f, a = axes(0, 6, 0, 6, 4.2, 4.2); a.plot([0, 2, 5, 6], [1, 5, 2, 2], "-o", color=NAVY, lw=2.2, ms=5); a.plot([0, 6], [6, 0], "-", color=RED, lw=2.2); a.text(2.2, 5.1, "$f$", color=NAVY, fontsize=14); a.text(.6, 5.6, "$g$", color=RED, fontsize=14); save(f, d / "u2-fg.svg")
    f, a = plt.subplots(figsize=(4.6, 2.8)); x = np.arange(1, 11); y = [.8, -1.1, .3, 1.4, -.6, -1.3, 1.0, .2, -.9, .7]; a.axhline(0, color="#333", lw=1); a.plot(x, y, "o", color=NAVY, ms=6); a.set_xlabel("$x$"); a.set_ylabel("Residual"); a.set_xticks(x); a.set_ylim(-3, 3); a.grid(color="#d5dbe6", lw=.7); save(f, d / "u2-residuals.svg")
    f, a = plt.subplots(figsize=(4.4, 3.6)); x = np.arange(0, 5); a.semilogy(x, 10 * 10**(x / 2), "-o", color=NAVY, lw=1.8, ms=6); a.set_xlim(-.3, 5); a.set_ylim(1, 10000); a.set_xticks(range(6)); a.set_yticks([1, 10, 100, 1000, 10000]); a.set_yticklabels(["1", "10", "100", "1000", "10000"]); a.minorticks_off(); a.grid(color="#d5dbe6", lw=.7); a.set_xlabel("$x$"); a.set_ylabel("$y$ (logarithmic scale)"); save(f, d / "u2-semilog.svg")
    f, a = axes(0, 10, -2, 4, 5.4, 3.2); a.plot([0, 1, 3, 5, 7, 9, 10], [1, 3, -1, 3, -1, 3, 1], "-", color=NAVY, lw=2.2); a.plot([1, 3, 5, 7, 9], [3, -1, 3, -1, 3], "o", color=NAVY, ms=5); a.text(9.7, 2.3, "$f$", color=NAVY, fontsize=14); save(f, d / "u3-periodic.svg")
    f, a = axes(0, 10, -2, 6, 5.4, 3.8); x = np.linspace(0, 10, 400); fn = lambda x: 3 * np.cos(np.pi / 4 * (x - 1)) + 2; A(f, a, x, fn, "$f$", (9.7, 5)); p = np.array([1, 3, 5, 7, 9]); a.plot(p, fn(p), "o", color=NAVY, ms=5); save(f, d / "u3-sinusoid.svg")
    f, a = axes(-5, 5, -5, 5, 4.8, 4.2)
    for u, v in ((-5, -2.02), (-1.98, 1.98), (2.02, 5)):
        x = np.linspace(u, v, 900); y = np.tan(np.pi * x / 4); y[abs(y) > 5.2] = np.nan; a.plot(x, y, color=NAVY, lw=2.2)
    for v in (-2, 2): a.axvline(v, color=RED, ls="--", lw=1.3)
    a.text(.4, 2.5, "$f$", color=NAVY, fontsize=14); save(f, d / "u3-tan.svg")
    t = np.linspace(0, 2 * np.pi, 800)
    for n, fn, box in (("limacon", lambda t: 1 + 2 * np.sin(t), (-3, 3, -1, 3)), ("rose", lambda t: 3 * np.cos(2 * t), (-3, 3, -3, 3))):
        f, a = axes(*box, 4.4, 4.4 if n == "rose" else 3.4); a.set_aspect("equal"); a.plot(fn(t) * np.cos(t), fn(t) * np.sin(t), color=NAVY, lw=2.2); save(f, d / f"u3-{n}.svg")
    f, a = plt.subplots(figsize=(5.4, 3.4)); a.plot(t, 1 + 2 * np.cos(t), color=NAVY, lw=2.2); a.axhline(0, color="#333", lw=1); a.set_xlim(0, 2 * np.pi + .1); a.set_ylim(-2, 4)
    a.set_xticks([k * np.pi / 3 for k in range(7)]); a.set_xticklabels(["0", r"$\frac{\pi}{3}$", r"$\frac{2\pi}{3}$", r"$\pi$", r"$\frac{4\pi}{3}$", r"$\frac{5\pi}{3}$", r"$2\pi$"], fontsize=13); a.grid(color="#d5dbe6", lw=.7); a.set_xlabel(r"$\theta$"); a.set_ylabel("$r$"); save(f, d / "u3-rcurve.svg")

def build4(d):
    def arrow(a, p, q, c=NAVY, w=2.2): a.annotate("", xy=q, xytext=p, arrowprops=dict(arrowstyle="-|>,head_width=.28,head_length=.6", color=c, lw=w, shrinkA=0, shrinkB=0))
    f, a = axes(-5, 6, -4, 4); t = np.linspace(-3, 3, 200); a.plot(t**2 - 4, t, color=NAVY, lw=2.2); a.plot([5, 5], [-3, 3], "o", color=NAVY, ms=5)
    for u in (-2.5, -1, 1, 2.4): arrow(a, (u**2 - 4, u), ((u + .12)**2 - 4, u + .12))
    a.text(4.2, -3.7, "$t=-3$", fontsize=11); a.text(4.4, 3.3, "$t=3$", fontsize=11); save(f, d / "u4-param.svg")
    t = np.linspace(0, 2 * np.pi, 400)
    f, a = axes(-3, 5, -4, 2); a.set_aspect("equal"); a.plot(1 + 3 * np.cos(t), -1 + 2 * np.sin(t), color=NAVY, lw=2.2); a.plot([1], [-1], "o", color=RED, ms=5); save(f, d / "u4-ellipse.svg")
    f, a = axes(-6, 6, -7, 7, 4.6, 4.8)
    for s in (1, -1): y = np.linspace(-7, 7, 300); a.plot(s * 2 * np.sqrt(1 + y**2 / 9), y, color=NAVY, lw=2.2); a.plot([-14 / 3, 14 / 3], [-7 * s, 7 * s], color=RED, ls="--", lw=1.3)
    a.plot([-2, 2], [0, 0], "o", color=NAVY, ms=5); save(f, d / "u4-hyperbola.svg")
    f, a = axes(0, 6, 0, 5, 4.2, 3.6); arrow(a, (0, 0), (4, 1)); arrow(a, (0, 0), (1, 3), RED); a.text(3, 1.1, r"$\vec{u}$", color=NAVY, fontsize=14); a.text(.3, 2.2, r"$\vec{v}$", color=RED, fontsize=14); save(f, d / "u4-vectors.svg")
    f, a = axes(0, 4, 0, 2, 4.6, 2.8); a.set_aspect("equal"); a.fill([0, 2, 3, 1], [0, 0, 1, 1], color=NAVY, alpha=.25); a.plot([0, 2, 3, 1, 0], [0, 0, 1, 1, 0], color=NAVY, lw=2); a.plot([0, 1, 1, 0, 0], [0, 0, 1, 1, 0], color=RED, ls="--", lw=1.8); save(f, d / "u4-transform.svg")
