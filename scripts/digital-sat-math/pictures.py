# Pictures for the lessons: small graphs drawn as SVG. build(folder) writes them all.
import os
NAVY, BLUE, ORANGE, GRID = "#0f2f66", "#2456b8", "#c2410c", "#d5deec"
class Graph:
    def __init__(self, x0, x1, y0, y1, step=(1, 1), size=(420, 340), names=("x", "y"), alt=""):
        self.b = (x0, x1, y0, y1); self.w, self.h = size; self.m = 34; self.o = []; self.top = []; self.alt = alt; sx, sy = step
        v = x0
        while v <= x1: self.o.append(self.seg(v, y0, v, y1, GRID, 1)); v += sx
        v = y0
        while v <= y1: self.o.append(self.seg(x0, v, x1, v, GRID, 1)); v += sy
        self.o += [self.seg(x0, 0, x1, 0, NAVY, 1.8), self.seg(0, y0, 0, y1, NAVY, 1.8)]
        v = x0
        while v <= x1:
            if v: self.top.append(self.text(v, 0, f"{v:g}".replace("-", "−"), 0, 15, 11))
            v += sx
        v = y0
        while v <= y1:
            if v: self.top.append(self.text(0, v, f"{v:g}".replace("-", "−"), -7, 4, 11, "end"))
            v += sy
        self.top += [self.text(x1, 0, names[0], 10, -8, 14, "end", NAVY, "italic"), self.text(0, y1, names[1], 8, -8, 14, "start", NAVY, "italic")]
    def p(self, x, y):
        x0, x1, y0, y1 = self.b; return round(self.m + (x - x0) / (x1 - x0) * (self.w - 2 * self.m), 1), round(self.h - self.m - (y - y0) / (y1 - y0) * (self.h - 2 * self.m), 1)
    def seg(self, a, b, c, d, color, width, dash=False):
        (p, q), (r, s) = self.p(a, b), self.p(c, d); return f'<line x1="{p}" y1="{q}" x2="{r}" y2="{s}" stroke="{color}" stroke-width="{width}"{" stroke-dasharray=\"7 6\"" if dash else ""}/>'
    def text(self, x, y, t, dx=0, dy=0, size=13, anchor="middle", color="#334155", style="normal"):
        p, q = self.p(x, y); return f'<text x="{p + dx}" y="{q + dy}" font-size="{size}" text-anchor="{anchor}" fill="{color}" font-style="{style}" stroke="#fff" stroke-width="3" paint-order="stroke">{t}</text>'
    def ends(self, m, b):  # where the line leaves the picture
        x0, x1, y0, y1 = self.b; pts = [(x, m * x + b) for x in (x0, x1)] + ([((y - b) / m, y) for y in (y0, y1)] if m else [])
        pts = sorted({(round(x, 6), round(y, 6)) for x, y in pts if x0 - 1e-9 <= x <= x1 + 1e-9 and y0 - 1e-9 <= y <= y1 + 1e-9}); return pts[0], pts[-1]
    def line(self, m, b, color=BLUE, dash=False): (a, c), (d, e) = self.ends(m, b); self.o.append(self.seg(a, c, d, e, color, 2.8, dash)); return self
    def shade(self, *rules, color=BLUE, opacity=.18):  # rules: (m, b, +1 above / -1 below); the overlap of all of them
        x0, x1, y0, y1 = self.b; poly = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
        for m, b, s in rules:
            f = lambda p: s * (p[1] - m * p[0] - b); out = []
            for i, p in enumerate(poly):
                q = poly[(i + 1) % len(poly)]
                if f(p) >= 0: out.append(p)
                if f(p) * f(q) < 0: t = f(p) / (f(p) - f(q)); out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
            poly = out
        self.o.append(f'<polygon points="{" ".join(f"{a},{b}" for a, b in (self.p(*p) for p in poly))}" fill="{color}" fill-opacity="{opacity}"/>'); return self
    def dot(self, x, y, t="", dx=10, dy=-9, color=NAVY, anchor="start"):
        p, q = self.p(x, y); self.top.append(f'<circle cx="{p}" cy="{q}" r="4.5" fill="{color}"/>' + (self.text(x, y, t, dx, dy, 13, anchor, color) if t else "")); return self
    def label(self, x, y, t, color=BLUE, anchor="start"): self.top.append(self.text(x, y, t, 0, 0, 14, anchor, color, "italic")); return self
    def svg(self): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" width="{self.w}" height="{self.h}" role="img" font-family="Figtree,Arial,sans-serif"><title>{self.alt}</title><rect width="{self.w}" height="{self.h}" rx="14" fill="#fff"/>{"".join(self.o)}{"".join(self.top)}</svg>\n'
class Chart(Graph):  # bars, dots and box plots: only the numbers that are needed on the axes
    def __init__(self, x0, x1, y1, xticks, ylabel="", ystep=0, size=(420, 300), xname="", alt=""):
        self.b = (x0, x1, 0, y1); self.w, self.h = size; self.m = 40; self.o = []; self.top = []; self.alt = alt
        for v in range(0, y1 + 1, ystep) if ystep else []: self.o.append(self.seg(x0, v, x1, v, GRID, 1)); self.top.append(self.text(x0, v, str(v), -7, 4, 11, "end"))
        self.o.append(self.seg(x0, 0, x1, 0, NAVY, 1.8)); self.top += [self.text(v, 0, t, 0, 16, 12) for v, t in xticks] + [self.text((x0 + x1) / 2, 0, xname, 0, 33, 12, "middle", NAVY, "italic"), self.text(x0, y1, ylabel, -28, -12, 12, "start", NAVY, "italic")]
    def bar(self, a, b, n):
        (p, q), (r, s) = self.p(a, n), self.p(b, 0); self.o.append(f'<rect x="{p}" y="{q}" width="{round(r - p, 1)}" height="{round(s - q, 1)}" fill="{BLUE}" fill-opacity=".75" stroke="{NAVY}"/>'); return self
    def dots(self, values):
        n = {}
        for v in values: n[v] = n.get(v, 0) + 1; p, q = self.p(v, n[v] - .4); self.o.append(f'<circle cx="{p}" cy="{q}" r="7" fill="{BLUE}"/>')
        return self
    def box(self, lo, q1, md, q3, hi):
        (p, q), (r, s) = self.p(q1, 1.6), self.p(q3, .8); self.o.append(f'<rect x="{p}" y="{q}" width="{round(r - p, 1)}" height="{round(s - q, 1)}" fill="{BLUE}" fill-opacity=".18" stroke="{NAVY}" stroke-width="2"/>')
        self.o += [self.seg(lo, 1.2, q1, 1.2, NAVY, 2), self.seg(q3, 1.2, hi, 1.2, NAVY, 2), self.seg(md, .8, md, 1.6, ORANGE, 3), self.seg(lo, 1, lo, 1.4, NAVY, 2), self.seg(hi, 1, hi, 1.4, NAVY, 2)]
        self.top += [self.text(v, 1.6, str(v), 0, -10, 13, "middle", NAVY) for v in (lo, q1, md, q3, hi)]; return self
def curve(g, f, x0, x1, color):
    pts = [g.p(x0 + (x1 - x0) * i / 300, f(x0 + (x1 - x0) * i / 300)) for i in range(301)]; pts = [q for q in pts if g.m - 1 <= q[1] <= g.h - g.m + 1]; g.o.append(f'<polyline points="{" ".join(f"{a},{b}" for a, b in pts)}" fill="none" stroke="{color}" stroke-width="2.8"/>')
def pics():
    t = lambda *v: [(x, str(x)) for x in v]
    yield "2-4-dots", Chart(0, 15, 4, t(*range(0, 16)), size=(460, 200), alt="Dot plot").dots([1, 2, 2, 3, 3, 3, 4, 4, 14])
    yield "2-5-box", Chart(5, 45, 2, t(*range(5, 46, 5)), size=(460, 190), alt="Box plot").box(10, 16, 20, 28, 40)
    c = Chart(0, 50, 10, t(*range(0, 51, 10)), "students", 2, xname="minutes", alt="Histogram of travel times")
    for i, n in enumerate((4, 9, 6, 3, 2)): c.bar(10 * i, 10 * i + 10, n)
    yield "2-5-hist", c
    c = Chart(0, 4, 20, [(i + .5, f"Grade {9 + i}") for i in range(4)], "books", 5, alt="Bar graph of books borrowed")
    for i, n in enumerate((12, 18, 15, 9)): c.bar(i + .2, i + .8, n); c.top.append(c.text(i + .5, n, str(n), 0, -6, 13, "middle", NAVY))
    yield "2-5-q-bars", c
    g = Graph(0, 10, 0, 35, (1, 5), names=("hours", "points"), alt="Scatterplot with a line of best fit"); g.line(2, 10, ORANGE); [g.dot(x, y, color=BLUE) for x, y in ((1, 13), (2, 13), (3, 17), (4, 17), (5, 22), (6, 21), (7, 25), (8, 25), (9, 29))]; g.label(9.6, 33, "y = 2x + 10", ORANGE, "end"); yield "2-6-scatter", g
    g = Graph(0, 10, 0, 35, (1, 5), alt="Scatterplot with a falling line of best fit"); g.line(-3, 30, ORANGE); [g.dot(x, y, color=BLUE) for x, y in ((1, 28), (2, 23), (3, 22), (4, 17), (5, 16), (6, 11), (7, 10), (8, 5))]; yield "2-6-q-scatter", g
    g = Graph(0, 6, 0, 1200, (1, 200), names=("years", "dollars"), size=(440, 340), alt="Linear and exponential growth"); g.line(50, 100); curve(g, lambda x: 100 * 1.5 ** x, 0, 6, ORANGE); g.dot(0, 100, "both start at 100", 12, 15).label(4.6, 960, "100(1.5)ᵗ", ORANGE, "end").label(5.9, 270, "100 + 50t", BLUE, "end"); yield "2-7-growth", g
    g = Graph(0, 20, 0, 90, (2, 10), names=("minutes", "liters"), alt="Water in a tank"); g.line(-5, 80).dot(0, 80, "starts at 80", 12, -4).dot(16, 0, "empty at 16", 2, -28).dot(8, 40, "−5 every minute", 12, -4, BLUE); yield "1-3-tank", g
    g = Graph(-3, 6, -6, 6, alt="y = 2x - 4"); g.line(2, -4); g.o += [g.seg(3, 2, 4, 2, ORANGE, 2.5), g.seg(4, 2, 4, 4, ORANGE, 2.5)]; g.top += [g.text(3.5, 2, "1", 0, 15, 13, "middle", ORANGE), g.text(4, 3, "2", 9, 5, 13, "start", ORANGE)]; g.dot(2, 0, "(2, 0)", -8, -10, anchor="end").dot(0, -4, "(0, −4)", 12, 6); yield "1-4-line", g
    g = Graph(-3, 8, -3, 6, alt="A line through (0, 3) and (6, 0)"); g.line(-.5, 3).dot(0, 3).dot(6, 0); yield "1-4-q-line", g
    g = Graph(-3, 6, -2, 8, alt="Two lines meet at (2, 3)"); g.line(1, 1).line(-2, 7, ORANGE).dot(2, 3, "(2, 3)", 14, 5).label(3.6, 5.6, "y = x + 1", BLUE, "end").label(.75, 6.6, "y = −2x + 7", ORANGE); yield "1-5-system", g
    g = Graph(-4, 7, -5, 7, alt="Solutions of y is at least x - 1 and y is less than -x + 5"); g.shade((1, -1, 1), opacity=.1).shade((-1, 5, -1), color=ORANGE, opacity=.1).shade((1, -1, 1), (-1, 5, -1), opacity=.25).line(1, -1).line(-1, 5, ORANGE, True).label(6.8, 3, "y = x − 1", BLUE, "end").label(6.8, -2.7, "y = −x + 5", ORANGE, "end").dot(-1, 1, "(−1, 1) works", -14, -11, anchor="middle"); yield "1-8-region", g
    g = Graph(-2, 8, -5, 5, alt="Two lines that cross once"); g.line(1, -3).line(-.5, 3, ORANGE).dot(4, 1); yield "1-8-q-lines", g
    g = Graph(-4, 7, -4, 5, alt="The region below a dashed line"); g.shade((-.5, 2, -1)).line(-.5, 2, BLUE, True).dot(0, 2).dot(4, 0); yield "1-8-q-region", g
    # Unit 3
    def par(f, box, alt, **k): h = Graph(*box, alt=alt, **k); curve(h, f, box[0], box[1], BLUE); return h
    P = "A parabola"
    g = par(lambda x: x * x - 2 * x - 3, (-3, 5, -5, 5), P); [g.dot(*q) for q in ((-1, 0), (0, -3), (1, -4), (3, 0))]; yield "3-5-function", g
    g = par(lambda x: x * x - 1, (-4, 4, -2, 6), "A parabola and a line"); g.line(1, 1, ORANGE).dot(-1, 0, "(−1, 0)", -8, -10, anchor="end").dot(2, 3, "(2, 3)", 12, 8).label(-2.25, 5.4, "y = x² − 1", BLUE).label(3.9, 2.2, "y = x + 1", ORANGE, "end"); yield "3-8-system", g
    g = Graph(-4, 8, -1, 6, alt="Absolute value graph"); g.o += [g.seg(-4, 6, 2, 0, BLUE, 2.8), g.seg(2, 0, 8, 6, BLUE, 2.8)]; g.line(0, 3, ORANGE).dot(-1, 3, "x = −1", 10, -9).dot(5, 3, "x = 5", 12, 16).label(7.9, 3.5, "y = |x − 2|", BLUE, "end"); yield "3-9-abs", g
    g = par(lambda x: x * x - 4 * x + 3, (-2, 6, -2, 6), P); g.dot(1, 0).dot(3, 0).dot(2, -1, "vertex (2, −1)", 0, 20, anchor="middle").dot(0, 3, "(0, 3)", 12, 4); yield "3-11-parabola", g
    g = par(lambda x: 4 - (x + 1) ** 2, (-5, 3, -4, 6), P); [g.dot(*q) for q in ((-3, 0), (-1, 4), (1, 0))]; yield "3-11-q-parabola", g
    g = par(lambda x: 2 ** x, (-3, 3, 0, 8), "Exponential growth and decay"); curve(g, lambda x: .5 ** x, -3, 3, ORANGE); g.dot(0, 1, "(0, 1)", 12, 14).label(2.1, 6, "y = 2ˣ", BLUE, "end").label(-2.1, 6, "y = (½)ˣ", ORANGE); yield "3-12-exponential", g
    g = par(lambda x: 3 * 2 ** x, (-3, 2, 0, 12), "Exponential growth"); g.dot(0, 3).dot(1, 6); yield "3-12-q-exp", g
    g = par(lambda x: (x + 2) * (x - 1) * (x - 3) / 2, (-4, 5, -4, 6), "A cubic graph"); [g.dot(*q) for q in ((-2, 0), (1, 0), (3, 0), (0, 3))]; yield "3-13-cubic", g
    g = par(lambda x: (x + 1) ** 2 * (x - 2), (-4, 4, -6, 4), "A cubic graph"); g.dot(-1, 0).dot(2, 0); yield "3-13-q-touch", g
def build(folder):
    os.makedirs(folder, exist_ok=True)
    for name, g in pics(): open(os.path.join(folder, name + ".svg"), "w", encoding="utf8").write(g.svg())
