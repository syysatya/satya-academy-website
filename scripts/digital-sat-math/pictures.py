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
def pics():
    g = Graph(0, 20, 0, 90, (2, 10), names=("minutes", "liters"), alt="Water in a tank"); g.line(-5, 80).dot(0, 80, "starts at 80", 12, -4).dot(16, 0, "empty at 16", 2, -28).dot(8, 40, "−5 every minute", 12, -4, BLUE); yield "1-3-tank", g
    g = Graph(-3, 6, -6, 6, alt="y = 2x - 4"); g.line(2, -4); g.o += [g.seg(3, 2, 4, 2, ORANGE, 2.5), g.seg(4, 2, 4, 4, ORANGE, 2.5)]; g.top += [g.text(3.5, 2, "1", 0, 15, 13, "middle", ORANGE), g.text(4, 3, "2", 9, 5, 13, "start", ORANGE)]; g.dot(2, 0, "(2, 0)", -8, -10, anchor="end").dot(0, -4, "(0, −4)", 12, 6); yield "1-4-line", g
    g = Graph(-3, 8, -3, 6, alt="A line through (0, 3) and (6, 0)"); g.line(-.5, 3).dot(0, 3).dot(6, 0); yield "1-4-q-line", g
    g = Graph(-3, 6, -2, 8, alt="Two lines meet at (2, 3)"); g.line(1, 1).line(-2, 7, ORANGE).dot(2, 3, "(2, 3)", 14, 5).label(3.6, 5.6, "y = x + 1", BLUE, "end").label(.75, 6.6, "y = −2x + 7", ORANGE); yield "1-5-system", g
    g = Graph(-4, 7, -5, 7, alt="Solutions of y is at least x - 1 and y is less than -x + 5"); g.shade((1, -1, 1), opacity=.1).shade((-1, 5, -1), color=ORANGE, opacity=.1).shade((1, -1, 1), (-1, 5, -1), opacity=.25).line(1, -1).line(-1, 5, ORANGE, True).label(6.8, 3, "y = x − 1", BLUE, "end").label(6.8, -2.7, "y = −x + 5", ORANGE, "end").dot(-1, 1, "(−1, 1) works", -14, -11, anchor="middle"); yield "1-8-region", g
    g = Graph(-2, 8, -5, 5, alt="Two lines that cross once"); g.line(1, -3).line(-.5, 3, ORANGE).dot(4, 1); yield "1-8-q-lines", g
    g = Graph(-4, 7, -4, 5, alt="The region below a dashed line"); g.shade((-.5, 2, -1)).line(-.5, 2, BLUE, True).dot(0, 2).dot(4, 0); yield "1-8-q-region", g
def build(folder):
    os.makedirs(folder, exist_ok=True)
    for name, g in pics(): open(os.path.join(folder, name + ".svg"), "w", encoding="utf8").write(g.svg())
