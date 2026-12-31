"""Shared tools for the Math 8 worksheets: exact moves, drawings and answer blanks. Every answer is computed from the same points that are drawn."""
import json, math, pathlib, random
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
NAVY, ORANGE, GREEN, PURPLE, GRID = "#0b2a55", "#d9660a", "#1b7f4b", "#7a3fb0", "#cfdcec"
L = [(0, 0), (1, 0), (1, 2), (2, 2), (2, 3), (0, 3)]  # no symmetry at all, so every move can be told apart
def tr(P, dx, dy): return [(x + dx, y + dy) for x, y in P]
def rot(P, c, d):  # d degrees counterclockwise; exact for quarter turns
    if d % 90 == 0:
        k = (d // 90) % 4; f = [lambda x, y: (x, y), lambda x, y: (-y, x), lambda x, y: (-x, -y), lambda x, y: (y, -x)][k]
        return [(f(x - c[0], y - c[1])[0] + c[0], f(x - c[0], y - c[1])[1] + c[1]) for x, y in P]
    a = math.radians(d); return [(c[0] + (x - c[0]) * math.cos(a) - (y - c[1]) * math.sin(a), c[1] + (x - c[0]) * math.sin(a) + (y - c[1]) * math.cos(a)) for x, y in P]
def refx(P, a): return [(2 * a - x, y) for x, y in P]  # over the upright line x = a
def refy(P, b): return [(x, 2 * b - y) for x, y in P]  # over the level line y = b

class Work:
    def __init__(s, folder): s.dir = pathlib.Path(folder); s.dir.mkdir(parents=True, exist_ok=True); s.n = 0; s.list = []; s.out = []; s.rnd = random.Random(8)
    def save(s, fig):
        s.n += 1; f = s.dir / f"fig-{s.n}.png"; fig.savefig(f, dpi=120, bbox_inches="tight", facecolor="white"); plt.close(fig)
        s.list.append({"n": s.n, "file": str(f)}); return f"[graph {s.n}]"
    def box(s, ax, x0, x1, y0, y1, axes=False):
        ax.set(xlim=(x0, x1), ylim=(y0, y1), aspect="equal", xticks=range(x0, x1 + 1), yticks=range(y0, y1 + 1)); ax.grid(color=GRID, lw=.8); ax.set_axisbelow(True)
        for e in ax.spines.values(): e.set_color(GRID)
        ax.tick_params(length=0)
        if axes: ax.axhline(0, color="#333", lw=1.3); ax.axvline(0, color="#333", lw=1.3); ax.tick_params(labelsize=9); ax.set_xlabel("x"); ax.set_ylabel("y", rotation=0)
        else: ax.set_xticklabels([]); ax.set_yticklabels([])
    def poly(s, ax, P, c=NAVY, label="", names=None):
        ax.add_patch(plt.Polygon(P, closed=True, fc=c, alpha=.22, lw=0)); ax.add_patch(plt.Polygon(P, closed=True, fill=False, ec=c, lw=2))
        mx, my = sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P)
        if label: ax.text(mx, my, label, color=c, ha="center", va="center", fontsize=13, weight="bold")
        for q, n in zip(P, names or []): s.dot(ax, q, n, c, (mx, my))
    def dot(s, ax, q, n, c=NAVY, away=None):
        ax.plot(*q, "o", color=c, ms=5); dx, dy = (q[0] - away[0], q[1] - away[1]) if away else (.7, .7); r = math.hypot(dx, dy) or 1
        ax.text(q[0] + .5 * dx / r, q[1] + .5 * dy / r, n, color=c, ha="center", va="center", fontsize=12, weight="bold")
    def grid(s, x0, x1, y0, y1, draw, axes=False, w=5):
        fig, ax = plt.subplots(figsize=(w, w * (y1 - y0) / (x1 - x0))); s.box(ax, x0, x1, y0, y1, axes); draw(ax); return s.save(fig)
    def panels(s, shapes, names, size=8):
        k = len(shapes); fig, axs = plt.subplots(1, k, figsize=(2.3 * k, 2.6))
        for ax, P, n in zip(axs, shapes, names):
            assert all(0 <= v <= size for p in P for v in p), (n, P)
            s.box(ax, 0, size, 0, size); s.poly(ax, P); ax.set_title(n, fontsize=12, color="#333")
        fig.tight_layout(); return s.save(fig)
    # ---- blanks ----
    def pick(s, right, *wrong): o = [right + "*", *wrong]; s.rnd.shuffle(o); return "[[pick: " + " | ".join(o) + "]]"
    def check(s, right, wrong): o = [r + "*" for r in right] + list(wrong); s.rnd.shuffle(o); return "[[check: " + " | ".join(o) + "]]"
    def pt(s, name, p): return f"${name} = ($ [[ans: {p[0]}]] , [[ans: {p[1]}]] $)$"
    # ---- sheets ----
    def sheet(s, no, title, kind, body):
        lesson = f"{no} {title}"; label = {"notes": "Class Notes", "practice": "Practice"}[kind]; u, n = no.split(".")
        credit = f"*Adapted from Open Up Resources 6–8 Math, Grade 8, Unit {u}, Lesson {n}, authored by Illustrative Mathematics, licensed CC BY 4.0. Questions and drawings here are new.*"
        s.out.append(f"=== {lesson}: {label} | {kind} | Math 8 IM | {lesson} ===\n# {lesson}\n\n{body.strip()}\n\n{credit}\n")
    def finish(s): (s.dir / "graphs.json").write_text(json.dumps(s.list)); (s.dir / "sheet.md").write_text("\n".join(s.out), encoding="utf8"); print(len(s.out), "sheets,", s.n, "figures")
A = lambda v: f"[[ans: {v}]]"
