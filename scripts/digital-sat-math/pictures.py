# Pictures for the lessons: small graphs drawn as SVG. build(folder) writes them all.
import math, os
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
    def box(self, lo, q1, md, q3, hi, up=0):
        (p, q), (r, s) = self.p(q1, 1.6 + up), self.p(q3, .8 + up); self.o.append(f'<rect x="{p}" y="{q}" width="{round(r - p, 1)}" height="{round(s - q, 1)}" fill="{BLUE}" fill-opacity=".18" stroke="{NAVY}" stroke-width="2"/>')
        self.o += [self.seg(lo, 1.2 + up, q1, 1.2 + up, NAVY, 2), self.seg(q3, 1.2 + up, hi, 1.2 + up, NAVY, 2), self.seg(md, .8 + up, md, 1.6 + up, ORANGE, 3), self.seg(lo, 1 + up, lo, 1.4 + up, NAVY, 2), self.seg(hi, 1 + up, hi, 1.4 + up, NAVY, 2)]
        self.top += [self.text(v, 1.6 + up, str(v), 0, -10, 13, "middle", NAVY) for v in (lo, q1, md, q3, hi)]; return self
class Figure(Graph):  # geometry: same scale in both directions, no axes
    def __init__(self, x0, x1, y0, y1, scale, alt=""):
        self.b = (x0, x1, y0, y1); self.m = 24; self.k = scale; self.w, self.h = round((x1 - x0) * scale) + 48, round((y1 - y0) * scale) + 48; self.o = []; self.top = []; self.alt = alt
    def path(self, *pts, fill=.12, color=NAVY): self.o.append(f'<polygon points="{" ".join(f"{a},{b}" for a, b in (self.p(*q) for q in pts))}" fill="{BLUE}" fill-opacity="{fill}" stroke="{color}" stroke-width="2.4" stroke-linejoin="round"/>'); return self
    def ln(self, a, b, color=NAVY, width=2.4, dash=False): self.o.append(self.seg(*a, *b, color, width, dash)); return self
    def right(self, v, a, b, s=12):  # the small square of a right angle at v, between the directions to a and b
        n = lambda q: ((q[0] - v[0]) / math.dist(q, v) * s / self.k, (q[1] - v[1]) / math.dist(q, v) * s / self.k); d, e = n(a), n(b)
        self.o.append(f'<polyline points="{" ".join(f"{p},{q}" for p, q in (self.p(v[0] + d[0], v[1] + d[1]), self.p(v[0] + d[0] + e[0], v[1] + d[1] + e[1]), self.p(v[0] + e[0], v[1] + e[1])))}" fill="none" stroke="{NAVY}" stroke-width="1.6"/>'); return self
    def say(self, x, y, t, color=NAVY, size=15, anchor="middle", style="normal"): self.top.append(self.text(x, y, t, 0, 5, size, anchor, color, style)); return self
def circle(g, x, y, r, color=BLUE, fill=.06):
    (a, b), (c, _) = g.p(x, y), g.p(x + r, y); g.o.append(f'<circle cx="{a}" cy="{b}" r="{round(c - a, 1)}" fill="{BLUE}" fill-opacity="{fill}" stroke="{color}" stroke-width="2.4"/>')
def arc(g, x, y, r, a0, a1, color=ORANGE, width=2.4):  # angles in degrees, counterclockwise
    pts = [g.p(x + r * math.cos(math.radians(a0 + (a1 - a0) * i / 60)), y + r * math.sin(math.radians(a0 + (a1 - a0) * i / 60))) for i in range(61)]
    g.o.append(f'<polyline points="{" ".join(f"{p},{q}" for p, q in pts)}" fill="none" stroke="{color}" stroke-width="{width}"/>')
at = lambda r, d, x=0, y=0: (x + r * math.cos(math.radians(d)), y + r * math.sin(math.radians(d)))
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
    # Unit 4
    g = Figure(-1.6, 14, -1.6, 7, 26, "Rectangle with a half circle"); half = [at(3, d, 10, 3) for d in range(-90, 91, 5)]; g.path((0, 0), *half, (0, 6)).ln((10, 0), (10, 6), dash=True).say(5, -.8, "10").say(-.8, 3, "6"); yield "4-1-composite", g
    g = Figure(-5, 5, -3.2, 3.2, 38, "Parallel lines and a transversal"); u = at(1, 65)
    g.ln((-5, 1.4), (5, 1.4), BLUE).ln((-5, -1.4), (5, -1.4), BLUE).ln((-3 / math.tan(math.radians(65)), -3), (3 / math.tan(math.radians(65)), 3))
    for y in (1.4, -1.4): x = y / math.tan(math.radians(65)); arc(g, x, y, .5, 65, 180); arc(g, x, y, .65, 0, 65, BLUE); g.say(x - .85, y + .62, "115°", ORANGE).say(x + 1.1, y + .42, "65°", BLUE)
    yield "4-2-parallel", g
    A, Bp, C = (4.5, 9), (0, 0), (13.5, 0); D, E = [(A[0] + .4 * (q[0] - A[0]), A[1] + .4 * (q[1] - A[1])) for q in (Bp, C)]
    g = Figure(-1.4, 15, -1, 10, 26, "Similar triangles"); g.path(A, Bp, C).ln(D, E, ORANGE).say(4.5, 9.7, "A").say(-.7, 0, "B").say(14.2, 0, "C").say(D[0] - .7, D[1], "D").say(E[0] + .7, E[1] + .1, "E").say(2.9, 7.6, "4").say(.6, 2.8, "6").say((D[0] + E[0]) / 2, D[1] - .7, "6", ORANGE); yield "4-2-similar", g
    g = Figure(-1.6, 6, -.9, 3.4, 58, "Right triangle"); g.path((0, 0), (4, 0), (4, 3)).right((4, 0), (0, 0), (4, 3)).say(-.3, 0, "A").say(2, -.45, "4 · adjacent").say(4.15, 1.5, "3 · opposite", anchor="start").say(1.75, 1.85, "5 · hypotenuse", anchor="end"); arc(g, 0, 0, .7, 0, 36.87); yield "4-3-right", g
    r3 = math.sqrt(3); g = Figure(-.5, 5.6, -.45, 2.3, 78, "Special right triangles"); g.path((0, 0), (1.4, 0), (1.4, 1.4)).right((1.4, 0), (0, 0), (1.4, 1.4)).say(.7, -.22, "s").say(1.6, .7, "s").say(.52, .95, "s√2"); arc(g, 0, 0, .3, 0, 45); g.say(.5, .18, "45°", ORANGE, 13).say(1.2, .92, "45°", ORANGE, 13)
    g.path((2.8, 0), (2.8 + 1.1 * r3, 0), (2.8 + 1.1 * r3, 1.1)).right((2.8 + 1.1 * r3, 0), (2.8, 0), (2.8 + 1.1 * r3, 1.1)).say(2.8 + .55 * r3, -.22, "s√3").say(3 + 1.1 * r3, .55, "s").say(2.8 + .5 * r3, .72, "2s"); arc(g, 2.8, 0, .4, 0, 30); g.say(3.42, .16, "30°", ORANGE, 13).say(2.62 + 1.1 * r3, .78, "60°", ORANGE, 13); yield "4-3-special", g
    a, b, c = at(3, 220), at(3, 320), at(3, 100); g = Figure(-3.6, 3.6, -3.6, 3.6, 46, "Central and inscribed angle"); circle(g, 0, 0, 3); g.ln(a, (0, 0), ORANGE).ln(b, (0, 0), ORANGE).ln(a, c, BLUE).ln(b, c, BLUE); arc(g, 0, 0, .5, 220, 320)
    d0 = [math.degrees(math.atan2(q[1] - c[1], q[0] - c[0])) for q in (a, b)]; arc(g, *c, .7, *d0, BLUE); g.say(0, -.95, "100°", ORANGE).say(c[0] + .08, c[1] - 1.05, "50°", BLUE); g.dot(0, 0, "O", 0, -10, anchor="middle"); [g.dot(*q) for q in (a, b, c)]; yield "4-4-inscribed", g
    g = Figure(-5.6, 13.2, -5.6, 6.4, 24, "Tangent to a circle"); circle(g, 0, 0, 5); g.path((0, 0), (0, 5), (12, 5), fill=.1).right((0, 5), (0, 0), (12, 5)).say(-.8, 2.5, "5").say(6, 5.7, "12"); g.dot(0, 0, "O", -8, 14, anchor="end").dot(0, 5, "T", -4, -10, anchor="end").dot(12, 5, "P", 8, -6); yield "4-4-tangent", g
    g = Figure(-1.75, 1.95, -1.4, 1.5, 130, "Unit circle"); g.ln((-1.35, 0), (1.5, 0), NAVY, 1.6).ln((0, -1.3), (0, 1.35), NAVY, 1.6); circle(g, 0, 0, 1)
    for d, t in ((30, "(√3/2, 1/2)"), (45, "(√2/2, √2/2)"), (60, "(1/2, √3/2)")): q = at(1, d); g.ln((0, 0), q, GRID, 1.6); g.dot(*q, f"{d}°  {t}", 9, 0, color=ORANGE)
    g.dot(1, 0, "(1, 0)", 8, 16).dot(0, 1, "(0, 1)", -8, -8, anchor="end").say(.42, .22, "I: + +", size=14).say(-.42, .4, "II: − +", size=14).say(-.42, -.4, "III: − −", size=14).say(.42, -.4, "IV: + −", size=14).say(0, -1.36, "signs of (cos θ, sin θ)", size=13, style="italic"); yield "4-5-unit", g
    g = Graph(-3, 7, -4, 6, size=(388, 388), alt="Circle with center (2, 1)"); circle(g, 2, 1, 3); g.o.append(g.seg(2, 1, 5, 1, ORANGE, 2.6)); g.dot(2, 1, "(2, 1)", -8, 18, anchor="end").dot(5, 1); g.top.append(g.text(3.5, 1, "r = 3", 0, -8, 14, "middle", ORANGE)); yield "4-6-circle", g
    g = Graph(-5, 3, -2, 6, size=(388, 388), alt="A circle"); circle(g, -1, 2, 2); g.dot(-1, 2); yield "4-6-q-circle", g
    # Unit 5
    g = Graph(0, 10, 0, 90, (1, 10), names=("hours", "dollars"), alt="Cost lines of two plans"); g.line(5, 20).line(9, 0, ORANGE).dot(5, 45).label(9.9, 56, "plan A", BLUE, "end").label(7.6, 82, "plan B", ORANGE, "end"); yield "5-3-plans", g
    g = Graph(-3, 7, -5, 7, alt="Line k"); g.line(-1.5, 5).dot(0, 5).dot(4, -1).label(2.3, 2.3, "k", BLUE); yield "5-4-line", g
    g = Graph(-2, 8, -2, 7, alt="A shaded triangle"); g.shade((0, 0, 1), (2, 0, -1), (-1, 6, -1), opacity=.25).line(2, 0).line(-1, 6, ORANGE); g.o.append(g.seg(-2, 0, 8, 0, NAVY, 2.8)); g.dot(0, 0).dot(2, 4).dot(6, 0); yield "5-8-region", g
    # Unit 6
    t = lambda *v: [(x, str(x)) for x in v]
    yield "6-4-dots", Chart(0, 10, 4, t(*range(0, 11)), size=(420, 200), alt="Dot plot").dots([1, 1, 2, 2, 2, 3, 3, 4, 9])
    c = Chart(20, 100, 4, t(*range(20, 101, 10)), size=(500, 280), xname="score", alt="Two box plots").box(52, 64, 72, 80, 96, 1.8).box(40, 66, 70, 76, 92); c.top += [c.text(21, 3, "Class A", 0, 5, 14, "start", NAVY), c.text(21, 1.2, "Class B", 0, 5, 14, "start", NAVY)]; yield "6-5-boxes", c
    c = Chart(0, 50, 14, t(*range(0, 51, 10)), "deliveries", 2, xname="minutes", alt="Histogram of delivery times")
    for i, n in enumerate((3, 8, 12, 5, 2)): c.bar(10 * i, 10 * i + 10, n)
    yield "6-5-hist", c
    g = Graph(0, 9, 0, 24, (1, 2), names=("years", "price in thousands of dollars"), alt="Scatterplot with a line of best fit"); g.line(-2, 22, ORANGE); [g.dot(x, y, color=BLUE) for x, y in ((1, 21), (2, 17), (3, 16), (4, 15), (5, 11), (6, 11), (7, 7), (8, 6))]; yield "6-6-scatter", g
    g = par(lambda x: 64 * .5 ** x, (0, 6, 0, 70), "Exponential decay", step=(1, 10)); g.dot(0, 64).dot(1, 32).dot(2, 16); yield "6-7-decay", g
    # Unit 7
    g = par(lambda x: -(x - 1) * (x - 5), (-1, 7, -6, 5), P); g.dot(1, 0).dot(5, 0).dot(3, 4); yield "7-5-function", g
    g = par(lambda x: -x * x + 4 * x + 1, (-2, 6, -3, 6), "A parabola and a line"); g.line(1, 1, ORANGE).dot(0, 1).dot(3, 4); yield "7-8-system", g
    g = par(lambda x: (x + 2) * (x - 4) / 2, (-4, 6, -6, 5), P); g.dot(-2, 0).dot(4, 0).dot(0, -4); yield "7-11-parabola", g
    g = par(lambda x: 2 ** x - 4, (-4, 4, -5, 6), "A shifted exponential graph"); g.line(0, -4, ORANGE, True).dot(0, -3).dot(2, 0); yield "7-12-shifted", g
    g = par(lambda x: x * (x - 3) ** 2 / 2, (-2, 5, -4, 5), "A cubic graph"); g.dot(0, 0).dot(3, 0).dot(1, 2); yield "7-13-cubic", g
    # Unit 8
    g = Figure(-1.4, 13, -1.4, 8.6, 26, "Rectangle with a round hole"); g.path((0, 0), (12, 0), (12, 8), (0, 8)); circle(g, 6, 4, 3, fill=0); g.o[-1] = g.o[-1].replace('fill-opacity="0"', 'fill-opacity="1"').replace(f'fill="{BLUE}"', 'fill="#fff"'); g.ln((6, 4), (9, 4), ORANGE).dot(6, 4).say(7.5, 4.5, "3", ORANGE).say(6, -.8, "12").say(-.8, 4, "8"); yield "8-1-hole", g
    g = Figure(-1, 14, -1.4, 7, 28, "Right triangle with altitude"); g.path((0, 0), (13, 0), (4, 6)).right((4, 6), (0, 0), (13, 0)).ln((4, 6), (4, 0), ORANGE).right((4, 0), (13, 0), (4, 6)).say(-.5, 0, "A").say(13.5, 0, "B").say(4, 6.55, "C").say(4, -.6, "D").say(2, -.6, "4").say(8.5, -.6, "9"); yield "8-2-altitude", g
    k = 2.5; A, Bp = (-2.4, 3.2), (3.2, 3.2); C, D = [(-k * q[0], -k * q[1]) for q in (Bp, A)]
    g = Figure(-9, 7.2, -9, 4.4, 26, "Crossing lines between parallel segments"); g.path(A, Bp, (0, 0)).path(C, D, (0, 0)).say(A[0] - .5, 3.5, "A").say(Bp[0] + .5, 3.5, "B").say(C[0] - .5, -8.3, "C").say(D[0] + .5, -8.3, "D").say(.8, -.1, "E").say(.4, 3.75, "6").say(-1.8, 1.4, "4").say(3.7, -3.7, "10"); yield "8-2-cross", g
    h = 6 * math.sqrt(3); g = Figure(-1, 13, -1.4, 11.4, 24, "Equilateral triangle"); g.path((0, 0), (12, 0), (6, h)).ln((6, 0), (6, h), ORANGE, dash=True).right((6, 0), (12, 0), (6, h)).say(6, -.8, "12").say(2.3, 5.6, "12").say(9.7, 5.6, "12").say(5.4, 4, "h", ORANGE, style="italic"); yield "8-3-equilateral", g
    T, S = at(3, 65), at(3, -65); q = 3 / math.cos(math.radians(65)); g = Figure(-3.4, 8, -3.4, 3.6, 40, "Two tangents to a circle"); circle(g, 0, 0, 3)
    g.ln((q, 0), T, BLUE).ln((q, 0), S, BLUE).ln((0, 0), T).ln((0, 0), S).right(T, (0, 0), (q, 0)).right(S, (0, 0), (q, 0)); arc(g, q, 0, 1, 155, 205); g.say(q - 1.5, 0, "50°", ORANGE).say(T[0] + .25, T[1] + .35, "T").say(S[0] + .25, S[1] - .35, "S").say(q + .35, 0, "P").say(-.35, 0, "O"); [g.dot(*p) for p in ((0, 0), T, S, (q, 0))]; yield "8-4-tangents", g
    g = Figure(-1.6, 1.5, -1.35, 1.4, 120, "Unit circle"); g.ln((-1.35, 0), (1.35, 0), NAVY, 1.6).ln((0, -1.3), (0, 1.3), NAVY, 1.6); circle(g, 0, 0, 1); g.ln((0, 0), (-.6, .8), ORANGE); arc(g, 0, 0, .22, 0, math.degrees(math.atan2(.8, -.6))); g.dot(-.6, .8, "P(−0.6, 0.8)", -10, -6, anchor="end").dot(1, 0, "(1, 0)", 6, 18).say(.2, .25, "θ", ORANGE); yield "8-5-point", g
    g = Graph(-4, 6, -7, 3, size=(388, 388), alt="A circle"); circle(g, 1, -2, 4); g.dot(1, -2).dot(5, -2); yield "8-6-circle", g
    # Unit 9
    g = Graph(0, 13, 0, 70, (1, 10), names=("hours", "liters"), alt="Water in a tank"); g.line(-5, 60).dot(2, 50).dot(6, 30); yield "9-3-tank", g
    g = Graph(-4, 6, -6, 7, alt="A line"); g.line(-1.5, 2).dot(-2, 5).dot(4, -4); yield "9-4-line", g
    g = Graph(-4, 5, -4, 6, alt="A shaded region between two lines"); g.shade((.5, -1, 1), (-2, 4, -1), opacity=.25).line(.5, -1).line(-2, 4, ORANGE, True).dot(0, -1).dot(0, 4); yield "9-8-region", g
    # Unit 10
    yield "10-4-dots", Chart(0, 8, 3, t(*range(0, 9)), size=(420, 200), alt="Dot plot").dots([2, 3, 3, 4, 4, 4, 5, 5, 6])
    c = Chart(0, 50, 16, t(*range(0, 51, 10)), "people", 2, xname="minutes", alt="Histogram of travel times")
    for i, n in enumerate((6, 10, 14, 8, 2)): c.bar(10 * i, 10 * i + 10, n)
    yield "10-5-hist", c
    c = Chart(0, 60, 4, t(*range(0, 61, 5)), size=(500, 280), xname="points", alt="Two box plots").box(10, 20, 25, 40, 50, 1.8).box(15, 22, 30, 34, 45); c.top += [c.text(1, 3, "Team A", 0, 5, 14, "start", NAVY), c.text(1, 1.2, "Team B", 0, 5, 14, "start", NAVY)]; yield "10-5-boxes", c
    g = Graph(0, 10, 0, 30, (1, 5), alt="Scatterplot with a line of best fit"); g.line(2, 5, ORANGE); [g.dot(x, y, color=BLUE) for x, y in ((1, 8), (2, 8), (3, 12), (4, 12), (5, 17), (6, 15), (7, 20), (8, 21), (9, 24))]; yield "10-6-scatter", g
    g = Graph(0, 5, 0, 90, (1, 10), alt="A line and an exponential curve"); g.line(10, 10, ORANGE); curve(g, lambda x: 10 * 2 ** x, 0, 5, BLUE); g.dot(0, 10).dot(1, 20); yield "10-7-growth", g
    # Unit 11
    g = par(lambda x: (x - 2) ** 2 - 3, (-2, 6, -4, 6), P); [g.dot(*q) for q in ((2, -3), (0, 1), (1, -2), (4, 1))]; yield "11-5-function", g
    g = par(lambda x: x * x / 2 - 2, (-4, 6, -4, 8), "A parabola and a line"); g.line(1, 2, ORANGE).dot(-2, 0).dot(4, 6); yield "11-8-system", g
    g = par(lambda x: 6 - 2 * (x - 1) ** 2, (-3, 5, -6, 7), P); g.dot(1, 6).dot(0, 4); yield "11-11-parabola", g
    g = par(lambda x: 4 * .5 ** x + 1, (-2, 6, 0, 10), "A falling exponential graph"); g.line(0, 1, ORANGE, True).dot(0, 5).dot(1, 3); yield "11-12-decay", g
    g = par(lambda x: -(x + 2) * (x - 1) * (x - 4) / 2, (-4, 6, -8, 8), "A cubic graph"); [g.dot(*q) for q in ((-2, 0), (1, 0), (4, 0), (0, -4))]; yield "11-13-cubic", g
    # Practice tests
    g = Graph(-3, 6, -5, 6, alt="A line"); g.line(2, -2).dot(0, -2).dot(3, 4); yield "t2-line", g
    g = Graph(0, 9, 0, 20, (1, 2), alt="Scatterplot with a line of best fit"); g.line(1.5, 4, ORANGE); [g.dot(x, y, color=BLUE) for x, y in ((1, 6.5), (2, 5.8), (3, 9.6), (5, 10.4), (6, 14.2), (7, 13.6), (8, 17))]; yield "t2-scatter", g
def build(folder):
    os.makedirs(folder, exist_ok=True)
    for name, g in pics(): open(os.path.join(folder, name + ".svg"), "w", encoding="utf8").write(g.svg())
