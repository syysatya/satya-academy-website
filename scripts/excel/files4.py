# The Unit 4 practice workbook: 500 orders for the pivot tables, targets, chart data, and (in the solutions) check tables,
# charts and a finished dashboard. The dashboard is made with formulas, because pivot tables cannot be written from Python.
import datetime as dt
D = dt.date
TARGET = {"East": 2800000, "North": 3200000, "South": 4400000, "West": 3600000}
REG, CAT = list(TARGET), ["Accessories", "Computers", "Network", "Office"]
PROD = ["Headset", "Keyboard", "Laptop", "Monitor", "Mouse", "Printer", "Router", "Scanner", "Switch"]
HOURS = [(2, 48), (3, 55), (4, 52), (5, 63), (6, 70), (7, 68), (8, 79), (9, 84), (10, 86), (11, 91)]
PARTS = [("Rent", 45), ("Salaries", 98), ("Purchases", 60), ("Electricity", 12), ("Travel", 7), ("Marketing", 22), ("Repairs", 9), ("Other", 5)]
HEADS = ["Order ID", "Date", "Region", "City", "Salesperson", "Category", "Product", "Units", "Unit Price", "Discount"]
NAVY, BLUE, GREY, ORANGE, LIGHT = "#12305C", "#2F6FD6", "#94A3B8", "#C2410C", "#EEF3FB"

def unit4(solved, sales, SALES12):
    def make(b):
        num, pct = "#,##0", "0.0%"; H = lambda ws, r, c, *n: b.head(ws, r, c, n)
        ws = b.sheet("Start", [24, 84]); b.put(ws, 0, 0, "Satya Academy · Microsoft Excel, Unit 4 " + ("solutions" if solved else "practice"), bold=True, font_size=15, font_color=NAVY)
        b.rows(ws, 2, 0, [["Sheet Sales", "500 orders of 2025 in an Excel Table named Sales. All pivot tables of this unit use it."], ["Sheet Targets", "The sales target of each region for 2025."], ["Other sheets", "They belong to the lesson with the same number."],
            ["Solutions" if not solved else "About the solutions", "They are in a separate file: unit-4-solutions.xlsx. Try each exercise on your own first." if not solved else "Check: the numbers your pivot tables should show, worked out with formulas. Dashboard: a finished example with formulas and a drop-down list. Yours will have pivot tables and slicers."], ["Data", "All names, companies and numbers are invented."]], text_wrap=True, valign="top")
        ws = b.sheet("Sales", [10, 13, 9, 14, 15, 13, 11, 8, 11, 10, 13]); b.table(ws, "Sales", HEADS, sales, {"Unit Price": num, "Discount": "0%"}, [("Net Sales", "=[@Units]*[@Unit Price]*(1-[@Discount])", num)])
        ws = b.sheet("Targets", [12, 14]); H(ws, 0, 0, "Region", "Target 2025"); b.rows(ws, 1, 0, [[k, v] for k, v in TARGET.items()], num_format=num)
        ws = b.sheet("4.1 Small", [13, 14, 10, 8, 8, 10, 3, 14, 12]); H(ws, 0, 0, "Date", "Product", "Region", "Units", "Price", "Amount"); b.rows(ws, 1, 0, [[*x, x[3] * x[4]] for x in SALES12]); H(ws, 0, 7, "Region", "Amount"); b.rows(ws, 1, 7, [[r] for r in REG + ["Total"]])
        if solved: b.rows(ws, 1, 8, [[f"=SUMIFS(F2:F13,C2:C13,H{r})"] for r in range(2, 6)] + [["=SUM(I2:I5)"]], num_format=num)
        ws = b.sheet("4.7 Charts", [12, 12, 3, 13, 12, 3, 14, 10, 3, 13, 12]); H(ws, 0, 0, "Month", "Net sales"); H(ws, 0, 3, "Region", "Net sales"); H(ws, 0, 6, "Study hours", "Marks"); H(ws, 0, 9, "Expense", "Thousands")
        b.rows(ws, 1, 0, [[f"{D(2025, m, 1):%b}", sum(x[7] * x[8] * (1 - x[9]) for x in sales if x[1].month == m)] for m in range(1, 13)], num_format=num); b.rows(ws, 1, 3, [[r, sum(x[7] * x[8] * (1 - x[9]) for x in sales if x[2] == r)] for r in REG], num_format=num); b.rows(ws, 1, 6, HOURS); b.rows(ws, 1, 9, PARTS)
        def chart(ws, at, kind, title, cat, val, colour=BLUE, size=(405, 270), **o):
            c = b.wb.add_chart({"type": kind, **({"subtype": o["sub"]} if "sub" in o else {})}); s = {"categories": cat, "values": val, "name": title}
            if kind == "line": s["line"] = {"color": colour, "width": 2.5}
            elif kind == "scatter": s["marker"] = {"type": "circle", "size": 8, "fill": {"color": colour}, "border": {"color": colour}}
            elif kind != "pie": s["fill"] = {"color": colour}; s["gap"] = 60
            if o.get("labels"): s["data_labels"] = {"value": True, "num_format": o["labels"]}
            if o.get("points"): s["points"] = [{"fill": {"color": x}} for x in o["points"]]
            c.add_series(s); c.set_title({"name": title, "name_font": {"size": 12, "color": NAVY}, "overlay": False}); c.set_size({"width": size[0], "height": size[1]}); c.set_chartarea({"border": {"none": o.get("flat", False)}})
            if not o.get("legend"): c.set_legend({"none": True})
            if kind != "pie": c.set_y_axis({"major_gridlines": {"visible": not o.get("labels"), "line": {"color": "#D5DDEA"}}, "visible": True, **({"reverse": True, "line": {"none": True}} if kind == "bar" else {"num_format": o.get("fmt", num), "min": o.get("min", 0), "visible": not o.get("labels")}), **({"name": o["yname"]} if "yname" in o else {})}); c.set_x_axis({**({"visible": False, "major_gridlines": {"visible": False}} if kind == "bar" else {}), **({"name": o["xname"], "min": 0} if "xname" in o else {})})
            ws.insert_chart(at, c, {"object_position": 3}); return c
        ws.set_landscape(); ws.fit_to_pages(1, 1)
        MILL = '0.0,,"M"'
        if solved:
            chart(ws, "A16", "line", "Sales peak in October", "='4.7 Charts'!$A$2:$A$13", "='4.7 Charts'!$B$2:$B$13", fmt=MILL); chart(ws, "G16", "column", "South sells the most", "='4.7 Charts'!$D$2:$D$5", "='4.7 Charts'!$E$2:$E$5", labels=MILL)
            chart(ws, "A31", "scatter", "More study hours, better marks", "='4.7 Charts'!$G$2:$G$11", "='4.7 Charts'!$H$2:$H$11", fmt="0", xname="Hours a week", yname="Marks"); chart(ws, "G31", "bar", "Salaries are the largest expense (thousands)", "='4.7 Charts'!$J$2:$J$9", "='4.7 Charts'!$K$2:$K$9", labels="0")
        ws = b.sheet("4.8 Repair", [14, 13, 3, 14, 12]); H(ws, 0, 0, "Region", "Net sales"); b.rows(ws, 1, 0, [["East", 2903692.5], ["North", 2887992.5], ["South", 4453995], ["West", 3851107.5]], num_format=num); H(ws, 0, 3, "Expense", "Thousands"); b.rows(ws, 1, 3, PARTS if not solved else sorted(PARTS, key=lambda x: -x[1]))
        ws.set_landscape(); ws.fit_to_pages(1, 1)
        A, V, E1, E2 = "='4.8 Repair'!$A$2:$A$5", "='4.8 Repair'!$B$2:$B$5", "='4.8 Repair'!$D$2:$D$9", "='4.8 Repair'!$E$2:$E$9"
        if not solved: chart(ws, "G1", "column", "Chart 1", A, V, "#DC2626", min=2800000, fmt="General"); chart(ws, "G16", "pie", "Chart 2", E1, E2, legend=True)
        else: chart(ws, "G1", "column", "South and West bring in 59% of net sales", A, V, points=[GREY, GREY, BLUE, BLUE], labels=MILL); chart(ws, "G16", "bar", "Salaries cost more than rent and marketing together (thousands)", E1, E2, points=[BLUE] + [GREY] * 7, labels="0")
        if not solved: return
        S = lambda col, *cond: "=SUMIFS(Sales[%s],%s)" % (col, ",".join(cond)); N = lambda *cond: "=COUNTIFS(%s)" % ",".join(cond); on = lambda col, cell: f"Sales[{col}],{cell}"
        ws = b.sheet("Check", [18] + [14] * 8, tab="#1F7A4D"); r = 0
        def block(title, heads, rows, fmts):
            nonlocal r
            b.put(ws, r, 0, title, bold=True, font_color=NAVY); H(ws, r + 1, 0, *heads); [b.put(ws, r + 2 + i, j, x, num_format=fmts[j]) for i, row in enumerate(rows) for j, x in enumerate(row)]; r += len(rows) + 4; return r - len(rows) - 1
        T = "SUM(Sales[Net Sales])"
        def simple(title, col, keys): q = r + 3; return block(title, [col, "Orders", "Units", "Net sales", "Average order", "Share"], [[k, N(on(col, f"A{q + i}")), S("Units", on(col, f"A{q + i}")), S("Net Sales", on(col, f"A{q + i}")), f"=D{q + i}/B{q + i}", f"=D{q + i}/{T}"] for i, k in enumerate(keys)] + [["Total", "=ROWS(Sales[Units])", "=SUM(Sales[Units])", "=" + T, f"=D{q + len(keys)}/B{q + len(keys)}", f"=D{q + len(keys)}/{T}"]], ["@", num, num, num, num, pct])
        simple("4.2 By region", "Region", REG); simple("4.2 By category", "Category", CAT); simple("4.3 By salesperson", "Salesperson", sorted({x[4] for x in sales})); simple("4.3 By product", "Product", PROD); simple("4.4 By discount", "Discount", [0, .05, .1, .15]) if 0 else None
        q = r + 3; block("4.4 By discount", ["Discount", "Orders", "Units", "Net sales", "Average order"], [[k, N(on("Discount", f"A{q + i}")), S("Units", on("Discount", f"A{q + i}")), S("Net Sales", on("Discount", f"A{q + i}")), f"=D{q + i}/B{q + i}"] for i, k in enumerate([0, .05, .1, .15])], ["0%", num, num, num, num])
        q = r + 3; block("4.3 By quarter, and 4.4 running total and growth", ["Quarter", "Orders", "Net sales", "Running total", "Growth", "First day"], [[f"Q{i + 1}", f'=COUNTIFS(Sales[Date],">="&F{q + i},Sales[Date],"<"&EDATE(F{q + i},3))', f'=SUMIFS(Sales[Net Sales],Sales[Date],">="&F{q + i},Sales[Date],"<"&EDATE(F{q + i},3))', f"=SUM($C${q}:C{q + i})", "" if i == 0 else f"=C{q + i}/C{q + i - 1}-1", D(2025, 3 * i + 1, 1)] for i in range(4)], ["@", num, num, num, pct, "dd-mmm-yyyy"])
        q = r + 3; block("4.2 Region and category", ["Region", *CAT, "Total"], [[g] + [S("Net Sales", on("Region", f"$A{q + i}"), on("Category", f"{c}${q - 1}")) for c in "BCDE"] + [f"=SUM(B{q + i}:E{q + i})"] for i, g in enumerate(REG)], ["@"] + [num] * 5)
        q = r + 3; block("4.3 Orders by size", ["From", "Up to", "Orders"], [[50000 * i, 50000 * (i + 1), f'=COUNTIFS(Sales[Net Sales],">="&A{q + i},Sales[Net Sales],"<"&B{q + i})'] for i in range(6)], [num, num, num])
        q = r + 3; block("4.10 Targets", ["Region", "Net sales", "Target", "Reached"], [[g, S("Net Sales", on("Region", f"A{q + i}")), f"=Targets!B{2 + i}", f"=B{q + i}/C{q + i}"] for i, g in enumerate(REG)] + [["Total", f"=SUM(B{q}:B{q + 3})", f"=SUM(C{q}:C{q + 3})", f"=B{q + 4}/C{q + 4}"]], ["@", num, num, pct])

        # The finished dashboard. Calc holds the numbers, Dashboard shows them; the drop-down list in C3 chooses the region.
        k = b.sheet("Calc", [14, 14, 3, 14, 14, 3, 14, 14, 3, 20, 14]); W = 'IF(Dashboard!$C$3="All","*",Dashboard!$C$3)'; reg = f"Sales[Region],{W}"
        H(k, 0, 0, "Month", "Net sales"); b.rows(k, 1, 0, [[f"{D(2025, m, 1):%b}", f'=SUMIFS(Sales[Net Sales],{reg},Sales[Date],">="&DATE(2025,{m},1),Sales[Date],"<"&DATE(2025,{m + 1},1))'] for m in range(1, 13)], num_format=num)
        H(k, 0, 3, "Region", "Net sales"); b.rows(k, 1, 3, [[g, f"=SUMIFS(Sales[Net Sales],Sales[Region],D{i + 2})"] for i, g in enumerate(REG)], num_format=num); H(k, 0, 6, "Product", "Net sales"); b.rows(k, 1, 6, [[p, f"=SUMIFS(Sales[Net Sales],{reg},Sales[Product],G{i + 2})"] for i, p in enumerate(sorted(PROD, key=lambda p: -sum(x[7] * x[8] * (1 - x[9]) for x in sales if x[6] == p)))], num_format=num)
        H(k, 0, 9, "KPI", "Value"); b.rows(k, 1, 9, [["Net sales", f"=SUMIFS(Sales[Net Sales],{reg})"], ["Orders", f"=COUNTIFS({reg})"], ["Average order", "=K2/K3"], ["Target", '=IF(Dashboard!$C$3="All",SUM(Targets!B2:B5),SUMIFS(Targets!B2:B5,Targets!A2:A5,Dashboard!$C$3))'], ["Reached", "=K2/K5"], ["Best month", '=INDEX(A2:A13,MATCH(MAX(B2:B13),B2:B13,0))']], num_format="General")
        d = b.sheet("Dashboard", [2] + [11] * 12, tab="#2F6FD6"); d.hide_gridlines(2); d.set_row(0, 30); b.put(d, 0, 1, "Sales dashboard 2025", bold=True, font_size=20, font_color=NAVY); b.put(d, 2, 1, "Region:", bold=True, align="right"); d.merge_range(2, 2, 2, 3, "All", b.fmt(bold=True, bg_color="#FFF4D6", border=1, border_color="#D9A400", align="center")); d.data_validation("C3", {"validate": "list", "source": ["All"] + REG}); b.put(d, 2, 4, "Choose a region here. Everything except the region chart follows.", italic=True, font_color="#53657F")
        for i, (name, cell, nf) in enumerate([("Net sales", "Calc!K2", '0.00,,"M"'), ("Orders", "Calc!K3", num), ("Average order", "Calc!K4", num), ("Target reached", "Calc!K6", "0.0%"), ("Best month", "Calc!K7", "@")]):
            c = 1 + i * 2; d.merge_range(4, c, 4, c + 1, name, b.fmt(font_color="#53657F", bg_color=LIGHT, align="center", top=2, top_color=BLUE)); d.merge_range(5, c, 5, c + 1, "", b.fmt(bg_color=LIGHT)); d.write_formula(5, c, "=" + cell, b.fmt(num_format=nf if nf != "@" else "General", bold=True, font_size=18, font_color=NAVY, bg_color=LIGHT, align="center", valign="vcenter"), b.v.get(("Dashboard", 5, c), 0))
        d.set_row(5, 32); d.conditional_format("H6:I6", {"type": "cell", "criteria": "<", "value": 1, "format": b.fmt(font_color=ORANGE)})
        chart(d, "B8", "line", "Net sales by month", "=Calc!$A$2:$A$13", "=Calc!$B$2:$B$13", size=(800, 250), fmt=MILL, flat=True); chart(d, "B21", "column", "Net sales by region", "=Calc!$D$2:$D$5", "=Calc!$E$2:$E$5", size=(395, 280), labels=MILL, flat=True); chart(d, "G21", "bar", "Net sales by product", "=Calc!$G$2:$G$10", "=Calc!$H$2:$H$10", size=(405, 280), labels=MILL, flat=True)
        d.set_landscape(); d.fit_to_pages(1, 1); d.print_area("A1:L36"); d.activate()
    return make
