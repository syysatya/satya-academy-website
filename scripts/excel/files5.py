# The Unit 5 files: a practice workbook, CSV files, a ZIP with three monthly files, and the solutions (expected results, M code, measures).
# Power Query and Power Pivot do not run here: the results are worked out in Python, and the M code in m/*.pq is checked with
# Microsoft's parser (npm i @microsoft/powerquery-parser).
import datetime as dt, glob, io, os, random, zipfile
from files2 import PROD
D = dt.date; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "../../public/course-files/excel")
CUSTOMERS = [("0001", "Asha Stores", "Hyderabad", "Retail"), ("0002", "Bright School", "Hyderabad", "School"), ("0003", "City Office", "Chennai", "Office"), ("0004", "Delta Books", "Chennai", "Retail"), ("0005", "Eastern College", "Kolkata", "School"), ("0006", "Fine Papers", "Mumbai", "Retail"), ("0007", "Green Valley School", "Pune", "School"), ("0008", "Harbour Trading", "Mumbai", "Office"), ("0009", "Indigo Works", "Pune", "Office"), ("0010", "Jasmine Mart", "Kolkata", "Retail")]
def orders():
    r = random.Random(55); out = []; n = 0; codes = [p[0] for p in PROD if p[0] != "P106"]  # the desk lamp is never sold
    for m, k in ((1, 28), (2, 30), (3, 32), (4, 26)):
        for d in sorted(r.randint(1, 28) for _ in range(k)):
            n += 1; c = r.choice(codes); big = dict((p[0], p[3]) for p in PROD)[c] > 400
            out.append([f"N{1000 + n}", D(2026, m, d), CUSTOMERS[r.choices(range(9), [5, 4, 4, 3, 2, 3, 3, 2, 2])[0]][0], c, r.randint(1, 6) if big else r.randint(5, 60)])
    out[40][3] = "P110"  # a code that is not in the product list
    return out
O = orders(); Q1 = [o for o in O if o[1].month <= 3]; PRICE = {p[0]: p[3] for p in PROD}; KIND = {p[0]: p[2] for p in PROD}
amount = lambda o: o[4] * PRICE.get(o[3], 0)
REPORT = [["South", "Chennai", 50, 62, 58], [None, "Hyderabad", 71, 66, 80], ["South total", None], ["East", "Kolkata", 40, 38, 45], [None, "Bhubaneswar", 28, 31, 30], ["East total", None], ["West", "Mumbai", 90, 85, 97], [None, "Pune", 64, 70, 72], ["West total", None]]
ERR = [["E01", 450], ["E02", "n/a"], ["E03", 1200], ["E04", "5oo"], ["E05", 800], ["E06", None], ["E07", "1,500"], ["E08", "=1/0"], ["E09", 300], ["E10", 950]]
JAN = [[D(2026, 1, 5), "Notebook", 1800], [D(2026, 1, 9), "Pen", 1200], [D(2026, 1, 16), "Marker", 750], [D(2026, 1, 28), "Bag", 1998]]
FEB = [[D(2026, 2, 3), "Pen", 900], [D(2026, 2, 12), "Calculator", 2200], [D(2026, 2, 20), "Notebook", 1575]]
MEASURES = [("Total Units", "SUM ( Orders[Units] )", "#,##0"), ("Total Sales", "SUMX ( Orders, Orders[Units] * RELATED ( Products[Price] ) )", "#,##0"), ("Order Count", "COUNTROWS ( Orders )", "#,##0"), ("Customer Count", "DISTINCTCOUNT ( Orders[CustomerID] )", "#,##0"), ("Average Order", "DIVIDE ( [Total Sales], [Order Count] )", "#,##0"), ("School Sales", 'CALCULATE ( [Total Sales], Customers[Type] = "School" )', "#,##0"), ("Share of All", "DIVIDE ( [Total Sales], CALCULATE ( [Total Sales], ALL ( Customers ) ) )", "0.0%"), ("Sales YTD", "TOTALYTD ( [Total Sales], 'Calendar'[Date] )", "#,##0")]
def kpis(rows): s = sum(map(amount, rows)); n = len(rows); sch = {c[0] for c in CUSTOMERS if c[3] == "School"}; return [sum(o[4] for o in rows), s, n, len({o[2] for o in rows}), s / n, sum(amount(o) for o in rows if o[2] in sch)]
def csv(rows): return "OrderNo,Date,CustomerID,Code,Units\r\n" + "".join(f"{o[0]},{o[1]:%d/%m/%Y},{o[2]},{o[3]},{o[4]}\r\n" for o in rows)
def text_files():
    open(os.path.join(OUT, "unit-5-orders.csv"), "w", newline="", encoding="utf-8").write(csv(Q1)); month = lambda m: csv([o for o in O if o[1].month == m])
    open(os.path.join(OUT, "sales-2026-04.csv"), "w", newline="", encoding="utf-8").write(month(4))
    with zipfile.ZipFile(os.path.join(OUT, "unit-5-monthly-files.zip"), "w", zipfile.ZIP_DEFLATED) as z:
        for m in (1, 2, 3): z.writestr(zipfile.ZipInfo(f"Monthly/sales-2026-{m:02d}.csv", (2026, 1, 1, 0, 0, 0)), month(m))
LONG = [[r, c, m, v] for r, c, *vs in [x if x[0] else ["South East West".split()[i // 3], *x[1:]] for i, x in enumerate(REPORT)] if c for m, v in zip(("Jan", "Feb", "Mar"), vs)]

def unit5(solved, NAVY):
    def make(b):
        num = "#,##0"; H = lambda ws, r, c, *n: b.head(ws, r, c, n)
        def table(ws, name, r, c, heads, rows, fmts={}):
            ws.add_table(r, c, r + len(rows), c + len(heads) - 1, {"name": name, "columns": [{"header": h} for h in heads], "style": "Table Style Medium 2"})
            for i, row in enumerate(rows):
                for j, x in enumerate(row):
                    if x is not None: b.put(ws, r + 1 + i, c + j, x, **({"num_format": fmts[heads[j]]} if heads[j] in fmts else {}))
        ws = b.sheet("Start", [26, 92]); b.put(ws, 0, 0, "Satya Academy · Microsoft Excel, Unit 5 " + ("solutions" if solved else "practice"), bold=True, font_size=15, font_color=NAVY)
        b.rows(ws, 2, 0, [["Other files of this unit", "unit-5-orders.csv (90 orders), unit-5-monthly-files.zip (three monthly files) and sales-2026-04.csv (the fourth month)."], ["What you need", "Power Query: Excel 2016 or later for Windows, or Excel 365. Power Pivot (5.11 to 5.13): Excel for Windows."], ["Solutions" if not solved else "What is in this file", "They are in a separate file: unit-5-solutions.xlsx. Try each exercise on your own first." if not solved else "The results your queries and measures should give, the M code to copy, and the DAX measures. There are no live queries in this file."], ["Data", "All names, companies and numbers are invented."]], text_wrap=True, valign="top")
        if not solved:
            ws = b.sheet("5.3 Report", [14, 15, 9, 9, 9, 9]); b.put(ws, 0, 0, "Sales report 2026", bold=True, font_size=14); b.put(ws, 1, 0, "in thousands", italic=True); H(ws, 3, 0, "Region", "City", "Jan", "Feb", "Mar", "Total")
            for i, x in enumerate(REPORT):
                r = 5 + i
                if x[1]: b.rows(ws, r - 1, 0, [[*x, f"=SUM(C{r}:E{r})"]])
                else: b.rows(ws, r - 1, 0, [[x[0], None] + [f"=SUM({c}{r - 2}:{c}{r - 1})" for c in "CDEF"]], bold=True)
            b.rows(ws, 13 + 1, 0, [["Grand total", None] + [f"={c}7+{c}10+{c}13" for c in "CDEF"]], bold=True)
            ws = b.sheet("5.4 Errors", [10, 12]); table(ws, "Errors", 0, 0, ["Order", "Amount"], ERR)
            ws = b.sheet("5.6 Append", [13, 14, 10, 4, 13, 14, 10]); table(ws, "January", 0, 0, ["Date", "Product", "Amount"], JAN); table(ws, "February", 0, 4, ["Date", "Product", "Amt"], FEB)
            ws = b.sheet("5.10 Settings", [16, 14]); table(ws, "Settings", 0, 0, ["Name", "Value"], [["StartDate", D(2026, 2, 1)], ["MinimumUnits", 10]])
            ws = b.sheet("Orders", [10, 13, 12, 9, 8]); table(ws, "Orders", 0, 0, ["OrderNo", "Date", "CustomerID", "Code", "Units"], Q1); ws.freeze_panes(1, 0)
            ws = b.sheet("Products", [9, 15, 13, 9]); table(ws, "Products", 0, 0, ["Code", "Product", "Category", "Price"], [list(p[:4]) for p in PROD], {"Price": num})
            ws = b.sheet("Customers", [12, 22, 13, 10]); table(ws, "Customers", 0, 0, ["CustomerID", "Customer", "City", "Type"], [list(c) for c in CUSTOMERS])
            ws = b.sheet("Calendar", [13, 8, 10, 10, 9]); table(ws, "Calendar", 0, 0, ["Date", "Year", "MonthNo", "Month", "Quarter"], [[d, d.year, d.month, f"{d:%b}", f"Q{(d.month + 2) // 3}"] for d in (D(2026, 1, 1) + dt.timedelta(k) for k in range(365))]); ws.freeze_panes(1, 0)
        else:
            by = lambda rows, key: {k: sum(amount(o) for o in rows if key(o) == k) for k in dict.fromkeys(sorted(key(o) for o in rows))}; city = {c[0]: c[2] for c in CUSTOMERS}
            ws = b.sheet("5.3 Result", [12, 15, 9, 9]); table(ws, "Result53", 0, 0, ["Region", "City", "Month", "Sales"], LONG)
            ws = b.sheet("5.4 Result", [10, 12, 34]); table(ws, "Result54", 0, 0, ["Order", "Amount", "What happened"], [[o, v if isinstance(v, int) else 1500 if v == "1,500" else None, "text, read as a number" if v == "1,500" else "empty from the beginning" if v is None else "" if isinstance(v, int) else "error, replaced by null"] for o, v in ERR])
            ws = b.sheet("5.5 Result", [10, 13, 12, 9, 8, 15, 13, 9, 11, 14]); table(ws, "Result55", 0, 0, ["OrderNo", "Date", "CustomerID", "Code", "Units", "Product", "Category", "Price", "Amount", "City"], [[*o, *(next(([p[1], p[2], p[3], o[4] * p[3]] for p in PROD if p[0] == o[3]), [None] * 4)), city[o[2]]] for o in Q1], {"Price": num, "Amount": num}); ws.freeze_panes(1, 0)
            ws = b.sheet("5.7 Result", [14, 10, 10, 12, 3, 14, 12]); H(ws, 0, 0, "Month", "Orders", "Units", "Sales"); b.rows(ws, 1, 0, [[f"{D(2026, m, 1):%B}", *(lambda x: [len(x), sum(o[4] for o in x), sum(map(amount, x))])([o for o in O if o[1].month == m])] for m in (1, 2, 3, 4)], num_format=num); H(ws, 0, 5, "Category", "Q1 sales"); b.rows(ws, 1, 5, [[k, v] for k, v in by([o for o in Q1 if o[3] in KIND], lambda o: KIND[o[3]]).items()], num_format=num)
            ws = b.sheet("5.13 Measures", [18, 74, 13]); H(ws, 0, 0, "Measure", "DAX formula", "Result, Q1"); k = kpis(Q1); vals = k + [1, k[1]]
            for i, ((n, f, nf), v) in enumerate(zip(MEASURES, vals)): b.put(ws, i + 1, 0, n, bold=True); ws.write_string(i + 1, 1, f, b.fmt(font_color="#0F47A1", font_name="Consolas")); b.put(ws, i + 1, 2, v, num_format=nf)
            H(ws, 11, 0, "City", "Total Sales"); ws.set_column(1, 1, 74); [(b.put(ws, 12 + i, 0, c), b.put(ws, 12 + i, 1, v, num_format=num, align="left")) for i, (c, v) in enumerate(by(Q1, lambda o: city[o[2]]).items())]
            for p in sorted(glob.glob(os.path.join(HERE, "m/*.pq"))):
                ws = b.sheet("M 5." + os.path.basename(p)[2:-3].replace("-", " "), [110], tab="#7C3AED"); [ws.write_string(i, 0, t, b.fmt(font_name="Consolas", font_color="#53657F" if t.strip().startswith("//") else "#0C1D3A")) for i, t in enumerate(open(p, encoding="utf8").read().rstrip().split("\n"))]
        for s in b.wb.worksheets(): s.set_landscape(); s.fit_to_pages(1, 0)
    return make
def facts():
    f = lambda x: f"{x:,.0f}"; k = kpis(Q1); m = lambda n: [o for o in O if o[1].month == n]; city = {c[0]: c[2] for c in CUSTOMERS}; typ = {c[0]: c[3] for c in CUSTOMERS}
    tab = lambda key, rows=Q1: {x: [o for o in rows if key(o) == x] for x in sorted({key(o) for o in rows})}
    out = {"n": len(Q1), "units": f(k[0]), "sales": f(k[1]), "cust": k[3], "avg": f(k[4]), "school": f(k[5]), "schoolp": f"{100 * k[5] / k[1]:.1f}", "allorders": len(O), "allunits": f(sum(o[4] for o in O)), "allsales": f(sum(map(amount, O))), "apr": len(m(4)), "aprsales": f(sum(map(amount, m(4)))),
           "bad": next(o[0] for o in Q1 if o[3] == "P110"), "badunits": next(o[4] for o in Q1 if o[3] == "P110"), "never": ", ".join(c[1] for c in CUSTOMERS if c[0] not in {o[2] for o in Q1}), "feb10": sum(o[1] >= D(2026, 2, 1) and o[4] >= 10 for o in Q1), "wide": sum(x[3] for x in LONG), "widen": len(LONG)}
    out["months"] = "\n".join(f"| {D(2026, i, 1):%B} | {len(m(i))} | {f(sum(o[4] for o in m(i)))} | {f(sum(map(amount, m(i))))} |" for i in (1, 2, 3)); run = 0; y = []
    for i in (1, 2, 3): run += sum(map(amount, m(i))); y.append(f"| {D(2026, i, 1):%B} | {f(sum(map(amount, m(i))))} | {f(run)} |")
    out["ytd"] = "\n".join(y); out["city"] = "\n".join(f"| {c} | {len(r)} | {len({o[2] for o in r})} | {f(sum(map(amount, r)))} | {100 * sum(map(amount, r)) / k[1]:.1f}% |" for c, r in tab(lambda o: city[o[2]]).items())
    out["cat"] = "\n".join(f"| {c} | {len(r)} | {f(sum(map(amount, r)))} |" for c, r in tab(lambda o: KIND.get(o[3], "(no match)")).items()); out["type"] = "\n".join(f"| {c} | {f(sum(map(amount, r)))} | {f(k[5])} |" for c, r in tab(lambda o: typ[o[2]]).items())
    out["cityunits"] = "\n".join(f"| {c} | {f(sum(o[4] for o in r))} |" for c, r in tab(lambda o: city[o[2]]).items()); out["catunits"] = "\n".join(f"| {c} | {f(sum(o[4] for o in r))} |" for c, r in tab(lambda o: KIND.get(o[3], "(blank)")).items()); out["small"] = sum(o[4] < 20 for o in Q1); out["large"] = len(Q1) - out["small"]; out["perunit"] = f"{k[1] / k[0]:.2f}"
    return {"u5." + a: str(v) for a, v in out.items()}
