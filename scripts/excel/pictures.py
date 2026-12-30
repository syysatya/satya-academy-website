# Draws the worksheet pictures in public/course-img/excel/ (SVG, on a white sheet so they are clear in light and dark mode).
import os
from html import escape as E
OUT = os.path.join(os.path.dirname(__file__), "../../public/course-img/excel")
NAVY, BLUE, LINE, HEAD, GREEN, SOFT, ORANGE = "#12305C", "#0F47A1", "#D5DDEA", "#EEF3FB", "#1F7A4D", "#E3ECFB", "#C2410C"
T = lambda x, y, s, size=15, fill="#0C1D3A", anchor="start", bold=False, mono=False: f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" text-anchor="{anchor}"{" font-weight=\"700\"" if bold else ""}{" font-family=\"Consolas,Menlo,monospace\"" if mono else ""}>{E(str(s))}</text>'
R = lambda x, y, w, h, fill="#fff", stroke="none", sw=1, rx=0, extra="": f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" rx="{rx}" {extra}/>'
def save(name, w, h, body, alt):
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, name + ".svg"), "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" font-family="Segoe UI,Figtree,Arial,sans-serif" role="img"><title>{E(alt)}</title>{R(1, 1, w - 2, h - 2, "#fff", LINE, 1.5, 12)}{body}</svg>\n')
class Grid:
    """rows: lists of cell texts. Text goes left, numbers (strings starting with a digit, − or ₹) right. mark: {(row, col): colour}."""
    def __init__(g, x, y, widths, rows, first=1, col0=0, head=True, rh=27, mark={}, right=(), bold=(), mono=False):
        g.x, g.y, g.w, g.rows, g.rh, g.first = x, y, widths, rows, rh, first; X = [x + 34]
        for w in widths: X.append(X[-1] + w)
        g.X = X; s = R(x, y, X[-1] - x, 24, HEAD) + R(x, y, 34, 24 + rh * len(rows), HEAD)
        for j, w in enumerate(widths): s += T(X[j] + w / 2, y + 17, chr(65 + col0 + j), 13, "#53657F", "middle")
        for i, row in enumerate(rows):
            yy = y + 24 + i * rh; s += T(x + 17, yy + 18, first + i, 13, "#53657F", "middle")
            for j, v in enumerate(row):
                top = head and i == 0; fill = NAVY if top else mark.get((i, j), "#fff"); s += R(X[j], yy, widths[j], rh, fill)
                num = j in right or (str(v)[:1] in "0123456789−₹" and not mono); a = "end" if num else "start"
                if v != "": s += T(X[j + 1] - 7 if num else X[j] + 7, yy + 18, v, 14, "#fff" if top else "#0C1D3A", a, top or i in bold, mono and str(v).startswith("="))
        for i in range(len(rows) + 1): s += f'<path d="M{x} {y + 24 + i * rh}H{X[-1]}" stroke="{LINE}"/>'
        for v in X: s += f'<path d="M{v} {y}V{y + 24 + rh * len(rows)}" stroke="{LINE}"/>'
        g.s = s; g.right, g.bottom = X[-1], y + 24 + rh * len(rows)
    def box(g, r1, c1, r2=None, c2=None, colour=GREEN, handle=True, fill=False):
        r2 = r1 if r2 is None else r2; c2 = c1 if c2 is None else c2; x, y = g.X[c1], g.y + 24 + r1 * g.rh; w, h = g.X[c2 + 1] - x, (r2 - r1 + 1) * g.rh
        return (R(x, y, w, h, colour, "none", 1, 0, 'fill-opacity=".12"') if fill else "") + R(x, y, w, h, "none", colour, 2.5) + (R(x + w - 4, y + h - 4, 8, 8, colour, "#fff", 1.5) if handle else "")
    def mid(g, r, c): return (g.X[c] + g.X[c + 1]) / 2, g.y + 24 + (r + .5) * g.rh
def bar(x, y, w, cell, formula): return R(x, y, 70, 28, "#fff", LINE, 1, 4) + T(x + 35, y + 19, cell, 14, anchor="middle", bold=True) + R(x + 78, y, w - 78, 28, "#fff", LINE, 1, 4) + T(x + 90, y + 19, "fx", 14, "#53657F") + T(x + 116, y + 19, formula, 15, BLUE, mono=True)
arrow = lambda x1, y1, x2, y2, c=ORANGE: f'<path d="M{x1} {y1}L{x2} {y2}" stroke="{c}" stroke-width="2" marker-end="url(#a)"/>'
DEFS = f'<defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{ORANGE}"/></marker></defs>'

def build():
    shop = [["Item", "Qty", "Price", "Amount"], ["Notebook", "40", "45", "1,800"], ["Pen", "120", "10", "1,200"], ["Geometry box", "15", "120", "1,800"], ["Calculator", "6", "550", "3,300"], ["Marker", "25", "30", "750"], ["Total", "", "", "8,850"]]
    g = Grid(20, 62, [130, 80, 80, 100], shop, right=(1, 2, 3), bold=(6,)); x, y = g.mid(6, 3)
    save("1-1-total", 640, 290, DEFS + bar(20, 18, 424, "D7", "=SUM(D2:D6)") + g.s + g.box(6, 3) + arrow(470, 32, 452, 32) + T(476, 30, "Stored in the cell:", 14, ORANGE, bold=True) + T(476, 48, "the formula", 14) + arrow(476, y, g.right + 10, y) + T(482, y - 4, "Shown in the cell:", 14, ORANGE, bold=True) + T(482, y + 14, "the result", 14), "A shop sheet with a total. The cell shows the result and the formula bar shows the formula")
    # 1.2 window
    n = lambda k, x, y: f'<circle cx="{x}" cy="{y}" r="13" fill="{ORANGE}"/>' + T(x, y + 5, k, 14, "#fff", "middle", True)
    s = R(16, 14, 768, 34, GREEN, rx=8) + T(400, 37, "Sales.xlsx - Excel", 14, "#fff", "middle") + "".join(R(56 + i * 26, 23, 16, 16, "#fff", rx=3) for i in range(3)) + n(1, 36, 31)
    for i, t in enumerate(["File", "Home", "Insert", "Page Layout", "Formulas", "Data", "Review", "View"]): xx = [52, 100, 156, 216, 312, 394, 446, 510][i]; s += T(xx, 71, t, 14, GREEN if t == "Home" else "#0C1D3A", bold=t == "Home")
    s += n(2, 32, 66) + R(16, 82, 768, 66, HEAD) + n(3, 32, 114)
    for i, t in enumerate(["Clipboard", "Font", "Alignment", "Number", "Styles", "Cells", "Editing"]): s += R(54 + i * 104, 90, 96, 36, "#fff", LINE, 1, 5) + T(102 + i * 104, 142, t, 12, "#53657F", "middle") + "".join(R(62 + i * 104 + k * 21, 100, 15, 15, SOFT, "#B8C8E4", 1, 3) for k in range(4))
    s += bar(54, 156, 700, "B3", "120") + n(4, 32, 170) + n(5, 770, 170)
    g = Grid(54, 194, [130] + [95] * 6, [r + ["", "", ""] for r in shop[:6]], right=(1, 2, 3)); px, py = g.mid(2, 1); s += g.s + g.box(2, 1) + n(6, 36, 232) + n(7, g.X[1] - 17, py)
    s += R(16, 392, 768, 30, HEAD) + n(8, 36, 407) + R(58, 394, 90, 26, "#fff", LINE) + T(103, 412, "1.1 Explore", 13, GREEN, "middle", True) + T(202, 412, "1.2 Navigate", 13, anchor="middle") + T(262, 413, "+", 18, GREEN) + R(16, 424, 768, 28, GREEN) + n(9, 36, 438) + T(60, 443, "Ready", 13, "#fff") + T(760, 443, "100%", 13, "#fff", "end")
    save("1-2-window", 800, 466, DEFS + s, "The Excel window with nine numbered parts")
    s = R(20, 20, 600, 220, SOFT, "#9DB8E3", 1.5, 12) + T(40, 48, "Workbook: Family-Budget-2026.xlsx", 16, NAVY, bold=True)
    for i, t in enumerate(["Notes", "April", "May", "June"]): x = 40 + i * 142; s += R(x, 64, 130, 118, "#fff", LINE, 1, 6) + "".join(f'<path d="M{x} {64 + k * 20}h130" stroke="{LINE}"/>' for k in range(1, 6)) + f'<path d="M{x + 65} 64v118" stroke="{LINE}"/>' + R(x, 190, 130, 28, BLUE if i else "#64748B", rx=6) + T(x + 65, 209, t, 14, "#fff", "middle", True)
    save("1-3-workbook", 640, 262, s, "One workbook file with four worksheets: Notes, April, May and June")
    att = [["Name", "Mon", "Tue", "Wed", "Thu", "Fri"]] + [[a] + list(b) for a, b in zip(["Anitha", "Bhavesh", "Charan", "Divya", "Eswar", "Fathima"], ["PPPAP", "PPPPP", "PAPPP", "PPAPP", "PPPPA", "APPPP"])]
    g = Grid(20, 20, [110] + [62] * 5, att); x, y = g.mid(1, 1); x2, y2 = g.mid(6, 5)
    save("1-4-range", 660, 252, DEFS + g.s + g.box(1, 1, 6, 5, handle=True, fill=True) + g.box(1, 1, colour=ORANGE, handle=False) + g.box(6, 5, colour=ORANGE, handle=False) + T(502, 58, "First cell: B2", 14, ORANGE, bold=True) + T(502, y2 - 4, "Last cell: F7", 14, ORANGE, bold=True) + T(502, 126, "Range B2:F7", 16, NAVY, bold=True) + T(502, 148, "6 rows × 5 columns", 14) + T(502, 168, "= 30 cells", 14), "The range B2 to F7 selected on an attendance sheet")
    s = ""
    for k, (t, vals, a) in enumerate([("Text pattern", ["Mon", "Tue", "Wed", "Thu", "Fri"], 0), ("One number: copied", ["1", "1", "1", "1", "1"], 0), ("Two numbers: series", ["5", "10", "15", "20", "25"], 1)]): x = 20 + k * 206; g = Grid(x, 46, [150], [[v] for v in vals], head=False, mark={(i, 0): SOFT for i in range(a + 1, 5)}); s += T(x + 92, 34, t, 15, NAVY, "middle", True) + g.s + g.box(0, 0, a, 0) + arrow(g.right + 9, g.y + 24 + (a + 1) * 27, g.right + 9, g.bottom - 4)
    save("1-5-autofill", 640, 222, DEFS + s, "The fill handle continues Mon to Fri, copies a single number, and continues 5, 10 as 15, 20, 25")
    raw = [["Branch", "Q1 sales", "Q2 sales", "Total"], ["Vijayaw", "325000.5", "365000.25", "690000.75"], ["Guntur", "289400", "296000.75", "585400.75"], ["Visakha", "448750.4", "470000", "918750.4"], ["Rajahm", "241300", "255000.1", "496300.1"], ["Total", "1304450.9", "1386001.1", "2690452"]]
    fine = [["Branch", "Q1 sales (₹)", "Q2 sales (₹)", "Total (₹)"], ["Vijayawada", "325,001", "365,000", "690,001"], ["Guntur", "289,400", "296,001", "585,401"], ["Visakhapatnam", "448,750", "470,000", "918,750"], ["Rajahmundry", "241,300", "255,000", "496,300"], ["Total", "1,304,451", "1,386,001", "2,690,452"]]
    a = Grid(20, 46, [66, 92, 92, 92], raw, head=False); b = Grid(426, 46, [122, 108, 108, 100], fine, right=(1, 2, 3), bold=(5,)); yy = b.y + 24 + 5 * 27
    save("1-6-before-after", 920, 254, T(20, 34, "Before", 16, ORANGE, bold=True) + a.s + T(426, 34, "After", 16, GREEN, bold=True) + b.s + f'<path d="M{b.X[0]} {yy}H{b.right}" stroke="{NAVY}" stroke-width="2.5"/>', "The same sales table before and after formatting")
    def steps(x, t, a, m, c, z): return T(x + 135, 40, t, 15, NAVY, "middle", True) + T(x + 135, 82, a, 26, anchor="middle", mono=True) + m + arrow(x + 135, 98, x + 135, 122) + T(x + 135, 150, c, 26, anchor="middle", mono=True) + arrow(x + 135, 166, x + 135, 190) + T(x + 135, 222, z, 28, GREEN, "middle", True)
    save("1-7-order", 640, 244, DEFS + steps(20, "Multiply first", "=10+5*2", R(168, 58, 52, 34, ORANGE, rx=6, extra='fill-opacity=".18"'), "=10+10", "20") + f'<path d="M320 30V220" stroke="{LINE}"/>' + steps(350, "Brackets first", "=(10+5)*2", R(425, 58, 104, 34, ORANGE, rx=6, extra='fill-opacity=".18"'), "=15*2", "30"), "10+5*2 gives 20 because multiplication comes first; (10+5)*2 gives 30")
    s = ""; x = 60
    for t, l, c in [("=", "equals sign", NAVY), ("B2", "reference", BLUE), ("*", "operator", ORANGE), ("C2", "reference", BLUE), ("*", "operator", ORANGE), ("(1-10%)", "part in brackets", GREEN)]: w = 26 + 19 * len(t); s += R(x, 34, w, 52, c, rx=8, extra='fill-opacity=".12"') + T(x + w / 2, 70, t, 30, c, "middle", True, True); s += T(x + w / 2, 112 if t not in "*=" else 136, l, 13, c, "middle", True); x += w + 14
    save("1-8-anatomy", 600, 156, s, "The parts of a formula: equals sign, references, operators and a part in brackets")
    inv = [["Item", "Qty", "Rate", "Amount", "Formula in D"], ["Desk", "2", "4,500", "9,000.00", "=B2*C2"], ["Chair", "4", "1,800", "7,200.00", "=B3*C3"], ["Lamp", "5", "650", "3,250.00", "=B4*C4"], ["", "", "", "", ""], ["Subtotal", "", "", "19,450.00", "=D2+D3+D4"], ["Discount", "", "10%", "1,945.00", "=D6*C7"], ["Taxable amount", "", "", "17,505.00", "=D6-D7"], ["GST", "", "18%", "3,150.90", "=D8*C9"], ["Total", "", "", "20,655.90", "=D8+D9"]]
    g = Grid(20, 20, [140, 60, 80, 110, 190], inv, right=(1, 2, 3), bold=(9,), mark={(6, 2): "#FFF4D6", (8, 2): "#FFF4D6"}, mono=True)
    save("1-8-invoice", 654, 348, g.s + T(20, 336, "Yellow: rates in cells of their own", 13, "#8A6100"), "An invoice with subtotal, discount, GST and total, and the formula for each amount")
    from files import MARKS
    g = Grid(20, 20, [110, 70], [["Name", "Marks"]] + [[a, str(b)] for a, b in MARKS], right=(1,), mark={(5, 1): "#FFF4D6"}); f = Grid(300, 20, [150, 170, 80], [["Question", "Formula", "Result"], ["Total", "=SUM(B2:B11)", "685"], ["Average", "=AVERAGE(B2:B11)", "76.11"], ["Highest", "=MAX(B2:B11)", "95"], ["Lowest", "=MIN(B2:B11)", "47"], ["How many numbers", "=COUNT(B2:B11)", "9"], ["Not empty", "=COUNTA(B2:B11)", "10"]], col0=3, right=(2,), mono=True); x, y = g.mid(5, 1)
    save("1-9-functions", 756, 360, DEFS + g.s + g.box(1, 1, 10, 1, handle=False) + f.s + arrow(300, 282, g.right + 8, y) + T(306, 280, "AB is text. SUM, AVERAGE and COUNT skip it,", 14, ORANGE, bold=True) + T(306, 300, "so the average is 685 ÷ 9, not 685 ÷ 10.", 14), "A mark list with six functions and their results")
    def ref(x, t, fs, rs, c): g = Grid(x, 50, [84, 60, 84, 106], [["GST rate", "18%", "", ""], ["", "", "", ""], ["Item", "Price", "GST", "Formula in C"]] + [[a, p, r, f] for a, p, f, r in zip(["Chair", "Lamp", "Shelf", "Clock"], ["1,200", "850", "2,400", "640"], fs, rs)], head=False, right=(1, 2), mono=True, bold=(2,), mark={(0, 1): "#FFF4D6"}); return T(x, 36, t, 15, c, bold=True) + g.s + g.box(3, 2, 6, 2, c, handle=False)
    save("1-10-absolute", 790, 280, ref(20, "✗ Without $: the rate moves too", ["=B4*B1", "=B5*B2", "=B6*B3", "=B7*B4"], ["216", "0", "#VALUE!", "768,000"], ORANGE) + ref(406, "✓ With $: the rate stays", ["=B4*$B$1", "=B5*$B$1", "=B6*$B$1", "=B7*$B$1"], ["216", "153", "432", "115.20"], GREEN), "The GST formula copied down without and with dollar signs")
    g = Grid(20, 62, [90, 110, 110, 110], [["Sales", "5%", "8%", "10%"]] + [[f"{a:,}"] + [f"{a * p // 100:,}" for p in (5, 8, 10)] for a in (10000, 25000, 40000, 60000)], first=10, right=(0, 1, 2, 3))
    save("1-10-mixed", 700, 240, DEFS + bar(20, 18, 454, "B11", "=$A11*B$10") + g.s + g.box(1, 1, 4, 3) + T(500, 104, "$A11", 16, BLUE, bold=True, mono=True) + T(552, 104, "always column A", 14) + T(500, 134, "B$10", 16, BLUE, bold=True, mono=True) + T(552, 134, "always row 10", 14) + T(500, 176, "One formula fills", 14) + T(500, 196, "all 12 cells.", 14), "A commission table filled with one formula using mixed references")
    s = ""
    for k, (m, t) in enumerate([("Jan", "445,000"), ("Feb", "455,000"), ("Mar", "486,000")]): x, y = 20 + k * 34, 20 + k * 34; s += R(x, y, 250, 116, "#fff", "#9DB8E3", 1.5, 6) + R(x, y, 250, 26, NAVY, rx=6) + T(x + 12, y + 18, m, 14, "#fff", bold=True) + (T(x + 12, y + 56, "Branches B2 to B5", 14) if k == 2 else "") + T(x + 12, y + 100, "Total B6", 14, bold=True) + R(x + 150, y + 82, 90, 26, "#FFF4D6", "#D9A400", 1.5) + T(x + 234, y + 100, t, 14, anchor="end", bold=True)
    save("1-11-3d-sum", 720, 224, DEFS + s + arrow(346, 150, 408, 120) + R(414, 62, 286, 104, SOFT, "#9DB8E3", 1.5, 10) + T(430, 94, "=SUM(Jan:Mar!B6)", 18, BLUE, bold=True, mono=True) + T(430, 122, "445,000 + 455,000 + 486,000", 14) + T(430, 148, "= 1,386,000", 17, GREEN, bold=True), "The cell B6 on the sheets Jan, Feb and Mar added with one 3D reference")
    t = [["Date ▾", "Product ▾", "Region ▾", "Units ▾", "Price ▾", "Amount ▾"], ["1-Apr-2026", "Notebook", "South", "40", "45", "1,800"], ["1-Apr-2026", "Pen", "North", "120", "10", "1,200"], ["2-Apr-2026", "Calculator", "South", "6", "550", "3,300"], ["…", "…", "…", "…", "…", "…"], ["Total", "", "", "652", "", "22,365"]]
    g = Grid(20, 62, [104, 104, 90, 80, 80, 100], t, right=(3, 4, 5), bold=(5,), mark={**{(i, j): SOFT for i in (1, 3) for j in range(6)}, **{(5, j): HEAD for j in range(6)}}); hx, hy = g.mid(0, 5); ax, ay = g.mid(2, 5); tx, ty = g.mid(5, 5)
    save("1-12-table", 820, 262, DEFS + bar(20, 18, 592, "F2", "=[@Units]*[@Price]") + g.s + g.box(1, 5, 4, 5) + arrow(650, hy, g.right + 6, hy) + T(656, hy + 5, "Filter buttons", 14, ORANGE, bold=True) + arrow(650, ay, g.right + 6, ay) + T(656, ay, "Calculated column:", 14, ORANGE, bold=True) + T(656, ay + 18, "one formula for all rows", 13) + arrow(650, ty, g.right + 6, ty) + T(656, ty + 5, "Total Row", 14, ORANGE, bold=True), "An Excel Table with filter buttons, a calculated column and a total row")
if __name__ == "__main__": build()
