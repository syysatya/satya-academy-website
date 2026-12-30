# Lesson pictures in blue with one orange part, from one line in a lesson file:   @pic type | description for screen readers | item | item …
#   flow   3-6 boxes with arrows     cards  2-4 coloured cards     steps  2-6 numbered lines     star  centre first, then 2-6 around it
#   (item = "Head: detail", the detail is optional; "*Head" is orange)                bars   "Label: number"
from html import escape
INK = "#0c1d3a"; COL = [("#2d55e8", "#e6ecfd"), ("#1f3fbf", "#eef2fe")]; HOT = ("#ff8c0b", "#fff1df")  # Satya's choice: about 70% blue, 30% orange. Orange for the item that starts with * (one, or two when a picture has four or more items)
stars = set()
def tone(i): return HOT if i in stars else COL[i % 2]
def on(i): return INK if i in stars else "#fff"  # dark text on orange, white on blue
def wrap(t, n):
    out = [""]
    for w in t.split(): out[-1:] = [f"{out[-1]} {w}".strip()] if len(out[-1]) + len(w) < n else [out[-1], w]
    return out
def text(x, y, lines, size, fill=INK, weight=400, anchor="middle", gap=1.3): return "".join(f'<text x="{x:g}" y="{y + i * size * gap:g}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" fill="{fill}">{escape(l)}</text>' for i, l in enumerate(lines))
def box(x, y, w, h, head, detail, c, size=17):
    dark, light = tone(c); hl = wrap(head, int(w / (size * .6))); band = 18 + len(hl) * size * 1.25
    return (f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" rx="14" fill="{light}" stroke="{dark}" stroke-width="2"/><path d="M{x:g} {y + band:g}V{y + 14:g}a14 14 0 0 1 14 -14h{w - 28:g}a14 14 0 0 1 14 14v{band - 14:g}z" fill="{dark}"/>'
        + text(x + w / 2, y + size + 8, hl, size, on(c), 700, gap=1.25) + text(x + w / 2, y + band + 24, wrap(detail, int(w / 8)), 15))
def height(items, w, size=17): return max(18 + len(wrap(h, int(w / (size * .6)))) * size * 1.25 + (22 + 19.5 * len(wrap(d, int(w / 8))) if d else 0) for h, d in items) + 10
def draw(kind, alt, raw):
    items = [tuple(s.strip() for s in (r.split(":", 1) + [""])[:2]) for r in raw]; stars.clear(); stars.update(i for i, it in enumerate(items) if it[0].startswith("*")); assert len(stars) <= (2 if len(items) > 3 else 1), alt; items = [(h.lstrip("* "), d) for h, d in items]; n = len(items); W = 860
    if kind == "flow":
        assert 3 <= n <= 6; gap = 34; w = (W - 40 - gap * (n - 1)) / n; h = height(items, w); H = h + 40
        b = "".join(box(20 + i * (w + gap), 20, w, h, *it, i) + (f'<path d="M{20 + i * (w + gap) + w + 5:g} {20 + h / 2:g}h{gap - 12}" stroke="#ff8c0b" stroke-width="4" marker-end="url(#a)"/>' if i < n - 1 else "") for i, it in enumerate(items))
    elif kind == "cards":
        assert 2 <= n <= 4; w = (W - 40 - 20 * (n - 1)) / n; h = height(items, w, 19); H = h + 40; b = "".join(box(20 + i * (w + 20), 20, w, h, *it, i, 19) for i, it in enumerate(items))
    elif kind == "steps":
        assert 2 <= n <= 6; H = 20; b = ""
        for i, (hd, d) in enumerate(items):
            L = wrap(d, 95); h = 44 + 20 * (len(L) if d else 0); dark, light = tone(i)
            b += f'<rect x="20" y="{H}" width="{W - 40}" height="{h}" rx="12" fill="{light}"/><circle cx="50" cy="{H + 22}" r="16" fill="{dark}"/>' + text(50, H + 28, [str(i + 1)], 17, on(i), 700) + text(80, H + 28, [hd], 18, INK, 700, "start") + (text(80, H + 50, L, 15, INK, 400, "start") if d else ""); H += h + 10
        H += 10
    elif kind == "star":
        assert 3 <= n <= 7; import math; H = 430; b = ""; c, rest = items[0], items[1:]
        for i, it in enumerate(rest): a = -math.pi / 2 + math.pi / len(rest) + 2 * math.pi * i / len(rest); x, y = W / 2 + 310 * math.cos(a), H / 2 + 150 * math.sin(a); b += f'<path d="M{W / 2} {H / 2}L{x:g} {y:g}" stroke="{tone(i + 1)[0]}" stroke-width="4"/>' ; b += box(x - 95, y - height([it], 190) / 2, 190, height([it], 190), *it, i + 1)
        h = height([c], 210, 20); b = b + box(W / 2 - 105, H / 2 - h / 2, 210, h, *c, 0, 20)
    elif kind == "bars":
        v = [float(d.replace(",", "").replace("%", "").replace("₹", "")) for _, d in items]; H = 30 + 46 * n; top = max(v)
        b = "".join(text(20, 45 + 46 * i, [hd], 16, INK, 600, "start") + f'<rect x="250" y="{24 + 46 * i}" width="{max(4, 470 * v[i] / top):g}" height="30" rx="7" fill="{tone(i)[0]}"/>' + text(262 + max(4, 470 * v[i] / top), 45 + 46 * i, [d], 16, INK, 700, "start") for i, (hd, d) in enumerate(items))
    else: raise ValueError("unknown picture type " + kind)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H:g}" role="img" aria-label="{escape(alt)}" font-family="Figtree,Segoe UI,Arial,sans-serif"><defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#ff8c0b"/></marker></defs><rect width="{W}" height="{H:g}" rx="16" fill="#fff"/>{b}</svg>\n'
