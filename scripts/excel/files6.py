# The Unit 6 files: a practice workbook (no macros in it) and the solutions with results, VBA code and an Office Script as text.
# The macros in vba/*.bas are run in LibreOffice by vba_check.py. LAMBDA and SCAN results are worked out here in Python.
import datetime as dt, glob, os, random
D = dt.date; HERE = os.path.dirname(os.path.abspath(__file__))
code = lambda name: open(os.path.join(HERE, "vba", name), encoding="utf8").read().rstrip()
LOAN = (500000, .12, 24)
SHOP = [("Notebook", 40, 45), ("Pen", 120, 10), ("Geometry box", 15, 120), ("Calculator", 6, 550), ("Marker", 25, 30), ("Bag", 4, 999)]
RAW = [("Chennai", "Laptop", 4, 168000), ("Chennai", "Router", 9, 24300), ("Guntur", "Printer", 3, 28500), ("Guntur", "Laptop", 2, 84000), ("Pune", "Router", 6, 16200), ("Pune", "Monitor", 5, 47500), ("Vizag", "Laptop", 3, 126000), ("Vizag", "Monitor", 7, 66500)]
MARKS = [("Anitha", 78), ("Bhavesh", 61), ("Charan", 32), ("Divya", 91), ("Eswar", "AB"), ("Fathima", 47), ("Ganesh", 35), ("Harika", 60), ("Imran", 28), ("Jyothi", 75)]
grade = lambda m: "Absent" if isinstance(m, str) else "A" if m >= 75 else "B" if m >= 60 else "C" if m >= 35 else "Fail"
BRANCH = ["Chennai", "Guntur", "Pune", "Vizag"]; r_ = random.Random(66)
ORDERS = [[f"R{101 + i}", D(2026, 6, 1 + i), r_.choice(BRANCH), r_.randint(12, 95) * 100] for i in range(24)]
FEED = [("The teacher explains every step slowly.", "Teaching"), ("Videos stop when the internet is slow.", "Technical"), ("Fees are fine, but please allow two parts.", "Fees"), ("I liked the homework with real data.", "Material"), ("The evening class starts too late for me.", "Timing"), ("My quiz score was not saved.", "Technical"), ("Great examples from Indian companies.", "Material"), ("Not bad, but I expected more practice.", "Material"), ("Could we have a class on Sunday?", "Timing"), ("The receipt for my fee did not come.", "Fees"), ("The teacher answers questions the same day.", "Teaching"), ("Wonderful, the page crashed again.", "Technical")]
REQ = [("Q001", "Asha Rao", "asha@example.com", 4200, "Approved"), ("Q002", "Bala Iyer", "bala@example.com", 18500, "Waiting"), ("Q003", "Chitra Das", "chitra@example.com", 950, "Approved"), ("Q004", "Dev Nair", "dev@example.com", 12600, "Waiting"), ("Q005", "Esha Khan", "esha@example.com", 7300, "Rejected")]
ABC = [("Laptop", 420000), ("Projector", 260000), ("Monitor", 95000), ("Printer", 70000), ("Router", 52000), ("Keyboard", 34000), ("Mouse", 26000), ("Webcam", 19000), ("Cable", 14000), ("Pad", 10000)]
MONTHS = [820, 845, 870, 860, 905, 930, 925, 960, 985, 1010, 1005, 1045]
BE = (120000, 250, 100)
TEST = [["T01", "Asha", "South", 12000, D(2026, 1, 12)], ["T02", "Bala", "North", 8000, D(2026, 1, 20)], ["T03", "Asha", "South", 15000, D(2026, 2, 3)], ["T04", "Chitra", "East", 6500, D(2026, 2, 14)], ["T05", "Bala", "North", 21000, D(2026, 2, 26)], ["T06", "Chitra", "East", 9500, D(2026, 3, 5)], ["T07", "Asha", "South", 11000, D(2026, 3, 9)], ["T08", "Bala", "South", 7000, D(2026, 3, 21)]]
q_ = random.Random(613); DEPT = ["Admin", "Marketing", "Sales", "Training"]
EXP = [[f"X{201 + i}", D(2026, 7, 1) + dt.timedelta(q_.randint(0, 91)), q_.choice(DEPT), q_.choice(["Travel", "Software", "Food", "Printing"]), q_.randint(5, 240) * 50, q_.choices(["Approved", "Waiting", "Rejected"], [7, 2, 1])[0]] for i in range(40)]; EXP.sort(key=lambda x: x[1]); [x.__setitem__(0, f"X{201 + i}") for i, x in enumerate(EXP)]
def emi(p, y, n): i = y / 12; return p * i / (1 - (1 + i) ** -n)
def trend(ys, x):
    n = len(ys); xs = range(1, n + 1); mx, my = sum(xs) / n, sum(ys) / n; b = sum((a - mx) * (c - my) for a, c in zip(xs, ys)) / sum((a - mx) ** 2 for a in xs); return my + b * (x - mx), b

def unit6(solved, NAVY, SALES12):
    def make(b):
        num, two, pct = "#,##0", "#,##0.00", "0.0%"; H = lambda ws, r, c, *n: b.head(ws, r, c, n)
        txt = lambda ws, r, c, f: ws.write_string(r, c, f, b.fmt(font_color="#0F47A1", font_name="Consolas"))
        ws = b.sheet("Start", [26, 96]); b.put(ws, 0, 0, "Satya Academy · Microsoft Excel, Unit 6 " + ("solutions" if solved else "practice"), bold=True, font_size=15, font_color=NAVY)
        b.rows(ws, 2, 0, [["No macros in this file", "This is a normal .xlsx file. For lessons 6.3 to 6.6, save it as an Excel Macro-Enabled Workbook (.xlsm) first."], ["Solutions" if not solved else "What is in this file", "They are in a separate file: unit-6-solutions.xlsx. Try each exercise on your own first." if not solved else "The results, and the VBA code and the Office Script as text. Copy a code sheet into a module of your own workbook."], ["Data", "All names, companies and numbers are invented."]], text_wrap=True, valign="top")
        ws = b.sheet("6.1 Loan", [22, 15, 15, 15, 15, 3, 18, 15]); H(ws, 0, 0, "Input", "Value"); b.put(ws, 1, 0, "Loan amount"); b.put(ws, 1, 1, LOAN[0], num_format=num, bg_color="#FFF4D6"); b.put(ws, 2, 0, "Interest for a year"); b.put(ws, 2, 1, LOAN[1], num_format=pct, bg_color="#FFF4D6"); b.put(ws, 3, 0, "Months"); b.put(ws, 3, 1, LOAN[2], bg_color="#FFF4D6"); H(ws, 6, 0, "Month", "Payment", "Interest", "Principal", "Balance")
        if solved:
            b.put(ws, 4, 0, "Monthly payment", bold=True); b.put(ws, 4, 1, "=-PMT(B3/12,B4,B2)", num_format=two, bold=True)
            for i in range(24):
                r = 8 + i; b.put(ws, r - 1, 0, i + 1); b.put(ws, r - 1, 1, "=$B$5", num_format=two); b.put(ws, r - 1, 2, f"={'$B$2' if i == 0 else f'E{r - 1}'}*$B$3/12", num_format=two); b.put(ws, r - 1, 3, f"=B{r}-C{r}", num_format=two); b.put(ws, r - 1, 4, f"={'$B$2' if i == 0 else f'E{r - 1}'}-D{r}", num_format=two)
            H(ws, 0, 6, "Check", "Result"); b.rows(ws, 1, 6, [["Total interest", "=SUM(C8:C31)"]], num_format=two); b.rows(ws, 2, 6, [["Last balance is 0", '=IF(ABS(E31)<0.01,"OK","Check")'], ["Principal = loan", '=IF(ABS(SUM(D8:D31)-B2)<0.01,"OK","Check")']])
        ws = b.sheet("6.2 Sales", [12, 15, 10, 8, 8, 3, 40, 56, 16]); b_rows = [[d, p, r, u, c] for d, p, r, u, c in SALES12]
        ws.add_table(0, 0, 12, 4, {"name": "Sales", "columns": [{"header": h} for h in ("Date", "Product", "Region", "Units", "Price")], "style": "Table Style Medium 2"}); b.rows(ws, 1, 0, b_rows)
        if solved:
            H(ws, 0, 6, "Question", "Formula (Excel 365)", "Result")
            for i, (q, f, v) in enumerate(ADV(SALES12)): b.put(ws, i + 1, 6, q); txt(ws, i + 1, 7, f); b.put(ws, i + 1, 8, v)
        ws = b.sheet("6.3 Raw", [12, 12, 8, 10]); b.rows(ws, 0, 0, [["Branch", "Product", "Units", "Amount"], *map(list, RAW)])
        ws = b.sheet("6.4 Shop", [15, 8, 8, 10]); b.rows(ws, 0, 0, [["Item", "Qty", "Price"], *map(list, SHOP)])
        if solved: b.put(ws, 0, 3, "Amount"); [b.put(ws, i + 1, 3, f"=B{i + 2}*C{i + 2}", num_format=num) for i in range(6)]; b.put(ws, 0, 5, "=SUM(D2:D7)", num_format=num, bold=True)
        ws = b.sheet("6.5 Marks", [13, 8, 10]); b.rows(ws, 0, 0, [["Name", "Marks", "Result"], *([n, m, grade(m) if solved else None] for n, m in MARKS)])
        ws = b.sheet("6.6 Orders", [10, 13, 12, 10, 3, 12, 10]); b.rows(ws, 0, 0, [["Order", "Date", "Branch", "Amount"], *ORDERS])
        if solved: b.rows(ws, 0, 5, [["Branch", "Total"], *([x, f'=SUMIFS(D2:D25,C2:C25,F{i + 2})'] for i, x in enumerate(BRANCH)), ["Total", "=SUM(G2:G5)"]])
        ws = b.sheet("6.8 Feedback", [6, 48, 14]); H(ws, 0, 0, "No.", "Comment", "Topic"); b.rows(ws, 1, 0, [[i + 1, t, k if solved else None] for i, (t, k) in enumerate(FEED)])
        ws = b.sheet("6.9 Requests", [8, 14, 24, 10, 12]); ws.add_table(0, 0, 5, 4, {"name": "Requests", "columns": [{"header": h} for h in ("ID", "Name", "Email", "Amount", "Status")], "style": "Table Style Medium 2"}); b.rows(ws, 1, 0, [list(x) for x in REQ])
        ws = b.sheet("6.10 Analytics", [16, 12, 12, 12, 9, 3, 18, 12, 3, 9, 9, 14]); H(ws, 0, 0, "Product", "Sales", *(("Share", "Cumulative", "Class") if solved else ())); b.rows(ws, 1, 0, [list(x) for x in ABC], num_format=num)
        H(ws, 0, 6, "Break-even", "Value"); b.rows(ws, 1, 6, [["Fixed costs", BE[0]], ["Price", BE[1]], ["Variable cost", BE[2]]], num_format=num); H(ws, 0, 9, "Month", "Sales", *(("Average of 3",) if solved else ())); b.rows(ws, 1, 9, [[i + 1, v] for i, v in enumerate(MONTHS)], num_format=num)
        if solved:
            for i in range(10): r = i + 2; b.put(ws, i + 1, 2, f"=B{r}/SUM($B$2:$B$11)", num_format=pct); b.put(ws, i + 1, 3, f"=SUM($C$2:C{r})", num_format=pct); b.put(ws, i + 1, 4, f'=IF(D{r}<=80%,"A",IF(D{r}<=95%,"B","C"))')
            b.rows(ws, 4, 6, [["Margin for each unit", "=H3-H4"], ["Break-even units", "=ROUNDUP(H2/H5,0)"], ["Units for 60,000", "=ROUNDUP((H2+60000)/H5,0)"], ["Profit at 1,000 units", "=1000*H5-H2"]], num_format=num)
            for i in range(2, 12): b.put(ws, i + 1, 11, f"=AVERAGE(K{i}:K{i + 2})", num_format="#,##0.0")
            b.put(ws, 14, 9, "13"); b.put(ws, 14, 10, "=FORECAST(13,K2:K13,J2:J13)", num_format="#,##0.0"); b.put(ws, 14, 11, "forecast"); b.put(ws, 15, 9, "Trend"); b.put(ws, 15, 10, "=SLOPE(K2:K13,J2:J13)", num_format="0.0")
        ws = b.sheet("6.11 Test task", [8, 11, 10, 10, 13, 3, 30, 60, 12]); H(ws, 0, 0, "ID", "Seller", "Region", "Amount", "Date"); b.rows(ws, 1, 0, TEST)
        if solved:
            H(ws, 0, 6, "Task", "Formula", "Result")
            for i, (q, f) in enumerate(TASKS): b.put(ws, i + 1, 6, q); txt(ws, i + 1, 7, f); b.put(ws, i + 1, 8, f, num_format="General" if "INDEX" in f else num)
        ws = b.sheet("6.13 Expenses", [9, 13, 13, 12, 10, 12]); b.rows(ws, 0, 0, [["ID", "Date", "Department", "Type", "Amount", "Status"], *EXP]); ws.freeze_panes(1, 0)
        if solved:
            ws = b.sheet("6.13 Result", [14, 12, 10]); H(ws, 0, 0, "Department", "Approved", "Requests"); b.rows(ws, 1, 0, [*([x, f"=SUMIFS('6.13 Expenses'!E2:E41,'6.13 Expenses'!C2:C41,A{i + 2},'6.13 Expenses'!F2:F41,\"Approved\")", f"=COUNTIFS('6.13 Expenses'!C2:C41,A{i + 2},'6.13 Expenses'!F2:F41,\"Approved\")"] for i, x in enumerate(DEPT)), ["Total", "=SUM(B2:B5)", "=SUM(C2:C5)"]], num_format=num)
            for t, f in [("Code 6.3", "v63_format.bas"), ("Code 6.4", "v64_shop.bas"), ("Code 6.5 grades", "v65_grades.bas"), ("Code 6.5 GST", "v65_gst.bas"), ("Code 6.6 split", "v66_split.bas"), ("Code 6.6 PDF", "v66_pdf.bas"), ("Code 6.6 date", "v66_event.bas"), ("Code 6.9 script", "s69_waiting.ts"), ("Code 6.13", "v613_summary.bas")]:
                ws = b.sheet(t, [125], tab="#7C3AED"); [ws.write_string(i, 0, x, b.fmt(font_name="Consolas", font_color="#53657F" if x.strip()[:1] in ("'", "/") else "#0C1D3A")) for i, x in enumerate(code(f).split("\n"))]
        for s in b.wb.worksheets(): s.set_landscape(); s.fit_to_pages(1, 0)
    return make
TASKS = [("Total sales", "=SUM(D2:D9)"), ("Sales of Asha", '=SUMIFS(D2:D9,B2:B9,"Asha")'), ("South, February to March", '=SUMIFS(D2:D9,C2:C9,"South",E2:E9,">="&DATE(2026,2,1),E2:E9,"<"&DATE(2026,4,1))'), ("Second highest amount", "=LARGE(D2:D9,2)"), ("Seller of the highest amount", "=INDEX(B2:B9,MATCH(MAX(D2:D9),D2:D9,0))"), ("Orders above the average", '=COUNTIF(D2:D9,">"&AVERAGE(D2:D9))')]
def ADV(S):
    amt = [u * c for _, _, _, u, c in S]; by = {r: sum(a for a, s in zip(amt, S) if s[2] == r) for r in ("South", "West", "North", "East")}; run = 0; first = 0
    for i, a in enumerate(amt):
        run += a
        if run >= 10000 and not first: first = i + 1
    south = [(a, s) for a, s in zip(amt, S) if s[2] == "South"]
    return [("Average amount of the South orders", '=LET(a,Sales[Units]*Sales[Price],s,FILTER(a,Sales[Region]="South"),AVERAGE(s))', round(sum(a for a, _ in south) / len(south), 2)), ("Price with GST, own function", "=LAMBDA(price,rate,ROUND(price*(1+rate),2))(550,18%)", 649), ("Largest order in the South", '=MAX(FILTER(Sales[Units]*Sales[Price],Sales[Region]="South"))', max(a for a, _ in south)), ("Running total, last value", "=TAKE(SCAN(0,Sales[Units]*Sales[Price],LAMBDA(t,x,t+x)),-1)", sum(amt)), ("Order in which the running total passes 10,000", "=XMATCH(TRUE,SCAN(0,Sales[Units]*Sales[Price],LAMBDA(t,x,t+x))>=10000)", first), *((f"GROUPBY: {r}", "=GROUPBY(Sales[Region],Sales[Units]*Sales[Price],SUM)", v) for r, v in sorted(by.items()))]
def facts(S):
    f = lambda x: f"{x:,.0f}"; f2 = lambda x: f"{x:,.2f}"; e = emi(*LOAN); amt = [u * c for _, _, _, u, c in S]; run = [sum(amt[:i + 1]) for i in range(12)]; adv = {q: v for q, _, v in ADV(S)}; T = sum(v for _, v in ABC); cum = 0; abc = []
    for n, v in ABC: cum += v; abc.append((n, v, v / T, cum / T, "A" if cum / T <= .8 else "B" if cum / T <= .95 else "C"))
    ok = [x for x in EXP if x[5] == "Approved"]; per = lambda xs, i, j: {k: sum(x[j] for x in xs if x[i] == k) for k in sorted({x[i] for x in xs})}
    out = {"emi": f2(e), "interest": f2(e * 24 - LOAN[0]), "i1": f2(5000), "p1": f2(e - 5000), "b1": f2(LOAN[0] - e + 5000), "emi36": f2(emi(LOAN[0], LOAN[1], 36)), "int36": f2(emi(LOAN[0], LOAN[1], 36) * 36 - LOAN[0]), "southavg": f2(adv["Average amount of the South orders"]), "southmax": f(adv["Largest order in the South"]), "salestotal": f(run[-1]), "first": adv["Order in which the running total passes 10,000"], "run3": ", ".join(f(x) for x in run[:3]), "groupby": "\n".join(f"| {r} | {f(v)} |" for r, v in sorted(per([[s[2], a] for s, a in zip(S, amt)], 0, 1).items())),
           "raw": f(sum(x[3] for x in RAW)), "shop": f(sum(q * p for _, q, p in SHOP)), "fails": sum(grade(m) == "Fail" for _, m in MARKS), "grades": "\n".join(f"| {n} | {m} | {grade(m)} |" for n, m in MARKS), "branch": "\n".join(f"| {k} | {sum(o[2] == k for o in ORDERS)} | {f(v)} |" for k, v in per(ORDERS, 2, 3).items()), "orders": f(sum(o[3] for o in ORDERS)),
           "topics": "\n".join(f"| {k} | {sum(t == k for _, t in FEED)} |" for k in sorted({t for _, t in FEED})), "abc": "\n".join(f"| {n} | {f(v)} | {100 * s:.1f}% | {100 * c:.1f}% | {k} |" for n, v, s, c, k in abc), "beu": f(BE[0] / (BE[1] - BE[2])), "be60": f((BE[0] + 60000) / 150), "fc": f"{trend(MONTHS, 13)[0]:,.1f}", "slope": f"{trend(MONTHS, 13)[1]:.1f}", "ma": f"{sum(MONTHS[-3:]) / 3:,.1f}", "wait": sum(x[4] == "Waiting" for x in REQ), "waitsum": f(sum(x[3] for x in REQ if x[4] == "Waiting")),
           "exp": "\n".join(f"| {k} | {f(v)} |" for k, v in per(ok, 2, 4).items()), "exptotal": f(sum(x[4] for x in ok)), "expn": len(ok), "expall": f(sum(x[4] for x in EXP))}
    past = [trend(MONTHS[:9], m)[0] for m in (10, 11, 12)]; out.update({f"f{m}": f"{v:,.0f}" for m, v in zip((10, 11, 12), past)}); out["fmax"] = f"{max(abs(p / r - 1) for p, r in zip(past, MONTHS[9:])) * 100:.0f}"
    t = {a: v for a, v in [("Total", sum(x[3] for x in TEST)), ("Asha", sum(x[3] for x in TEST if x[1] == "Asha")), ("South", sum(x[3] for x in TEST if x[2] == "South" and x[4] >= D(2026, 2, 1))), ("Second", sorted(x[3] for x in TEST)[-2]), ("Best", max(TEST, key=lambda x: x[3])[1]), ("Above", sum(x[3] > sum(y[3] for y in TEST) / 8 for x in TEST))]}
    out.update({"t." + k: f(v) if isinstance(v, int) else v for k, v in t.items()})
    return {**{"u6." + k: str(v) for k, v in out.items()}, **{"code." + os.path.basename(p).split(".")[0]: "```\n" + code(os.path.basename(p)) + "\n```" for p in glob.glob(os.path.join(HERE, "vba/*")) if p.endswith((".bas", ".ts"))}}
