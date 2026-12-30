# Makes the practice workbooks in public/course-files/excel/. Run by build.py. Every name, company and number is invented (fixed seed).
# A workbook is written twice: once with formulas only, then LibreOffice works out the results, and they are stored next to
# each formula. So the numbers also show in Protected View, on phones and in previews, where Excel does not calculate.
import datetime as dt, os, random, re, subprocess, tempfile, warnings
import openpyxl, xlsxwriter
from files2 import unit2
from files3 import unit3
from files4 import unit4
import files5, files6
D = dt.date
NAVY, LIGHT = "#12305C", "#E8EFFA"
OUT = os.path.join(os.path.dirname(__file__), "../../public/course-files/excel")

def serial(v):  # a date worked out by LibreOffice, as the day number that the file needs
    return (v - dt.datetime(1899, 12, 30)).total_seconds() / 86400 if isinstance(v, dt.datetime) else v

def col(i):
    s = ""; i += 1
    while i: i, r = divmod(i - 1, 26); s = chr(65 + r) + s
    return s

class Book:
    def __init__(self, path, cached): self.wb, self.v = xlsxwriter.Workbook(path, {"use_future_functions": True}), cached; self.f = {}; self.wb.set_properties({"author": "Satya Academy", "title": os.path.basename(path)}); self.wb.set_calc_mode("auto")
    def fmt(self, **k):
        key = tuple(sorted(k.items()))
        if key not in self.f: self.f[key] = self.wb.add_format(k)
        return self.f[key]
    def sheet(self, name, widths=(), **o):
        ws = self.wb.add_worksheet(name)
        for i, w in enumerate(widths): ws.set_column(i, i, w)
        if o.get("tab"): ws.set_tab_color(o["tab"])
        return ws
    def put(self, ws, r, c, x, **k):
        if isinstance(x, D): k.setdefault("num_format", "dd-mmm-yyyy"); ws.write_datetime(r, c, dt.datetime(x.year, x.month, x.day), self.fmt(**k))
        elif isinstance(x, str) and x.startswith("="): ws.write_formula(r, c, x, self.fmt(**k), serial(self.v.get((ws.name, r, c), 0)))
        elif isinstance(x, str): ws.write_string(r, c, x, self.fmt(**k)) if x else ws.write_blank(r, c, None, self.fmt(**k))
        else: ws.write(r, c, x, self.fmt(**k))
    def spill(self, ws, r, c, f, vals, **k):  # a dynamic array formula and the results it spills
        ws.write_dynamic_array_formula(r, c, r + len(vals) - 1, c + len(vals[0]) - 1, f, self.fmt(**k), vals[0][0] if not isinstance(vals[0][0], D) else (vals[0][0] - D(1899, 12, 30)).days)
        for i, row in enumerate(vals):
            for j, x in enumerate(row):
                if isinstance(x, D): x = (x - D(1899, 12, 30)).days; ws.set_column(c + j, c + j, 13)
                if i or j: ws.write(r + i, c + j, x)
    def rows(self, ws, r, c, data, **k):
        for i, row in enumerate(data):
            for j, x in enumerate(row):
                if x is not None: self.put(ws, r + i, c + j, x, **k)
    def head(self, ws, r, c, names):
        for j, n in enumerate(names): self.put(ws, r, c + j, n, bold=True, font_color="white", bg_color=NAVY, text_wrap=True, valign="vcenter")
    def table(self, ws, name, heads, data, fmts={}, calc=[]):  # calc: [(heading, formula with [@Column], number format)]
        full = lambda f: re.sub(r"\[@([^\]]+)\]", lambda m: f"{name}[[#This Row],[{m[1]}]]", f)  # the file needs the long form of [@Column]
        n = len(data); cols = [{"header": h} for h in heads] + [{"header": h, "formula": full(f), "format": self.fmt(num_format=nf)} for h, f, nf in calc]
        ws.add_table(0, 0, n, len(cols) - 1, {"name": name, "columns": cols, "style": "Table Style Medium 2"})
        for i, row in enumerate(data):
            for j, x in enumerate(row):
                if x is not None: self.put(ws, i + 1, j, x, **({"num_format": fmts[heads[j]]} if heads[j] in fmts else {}))
            for j, (h, f, nf) in enumerate(calc): self.put(ws, i + 1, len(heads) + j, full(f), num_format=nf)
        ws.freeze_panes(1, 0)

def recalc(path):
    with tempfile.TemporaryDirectory() as t:
        # LibreOffice trusts stored results unless told to work everything out again when it opens a file.
        os.makedirs(t + "/profile/user"); open(t + "/profile/user/registrymodifications.xcu", "w").write('<?xml version="1.0" encoding="UTF-8"?><oor:items xmlns:oor="http://openoffice.org/2001/registry" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><item oor:path="/org.openoffice.Office.Calc/Formula/Load"><prop oor:name="OOXMLRecalcMode" oor:op="fuse"><value>0</value></prop></item></oor:items>')
        subprocess.run(["soffice", f"-env:UserInstallation=file://{t}/profile", "--headless", "--convert-to", "xlsx", "--outdir", t, path], check=True, capture_output=True, timeout=180)
        wb = openpyxl.load_workbook(os.path.join(t, os.path.basename(path)), data_only=True)
        return {(ws.title, c.row - 1, c.column - 1): c.value for ws in wb for row in ws.iter_rows() for c in row if c.value is not None}
def save(name, make):
    os.makedirs(OUT, exist_ok=True); path = os.path.join(OUT, name + ".xlsx"); vals = {}
    for turn in (0, 1):
        b = Book(path, vals); make(b); b.wb.close()
        if turn == 0: vals = recalc(path)
    for stored in (True, False): openpyxl.load_workbook(path, data_only=stored)  # stops here if the finished file cannot be read
    return vals

# ---------- Unit 1 practice workbook: one sheet for each lesson ----------
SHOP = [("Notebook", 40, 45), ("Pen", 120, 10), ("Geometry box", 15, 120), ("Calculator", 6, 550), ("Marker", 25, 30)]
BRANCH = ["Vijayawada", "Guntur", "Visakhapatnam", "Rajahmundry"]
MONTHS = {"Jan": [120000, 95000, 150000, 80000], "Feb": [110000, 99000, 162000, 84000], "Mar": [135000, 102000, 158000, 91000]}
MARKS = [("Anitha", 78), ("Bhavesh", 85), ("Charan", 62), ("Divya", 91), ("Eswar", "AB"), ("Fathima", 47), ("Ganesh", 88), ("Harika", 73), ("Imran", 66), ("Jyothi", 95)]
SALES12 = [(D(2026, 4, d), p, r, u, c) for d, p, r, u, c in [(1, "Notebook", "South", 40, 45), (1, "Pen", "North", 120, 10), (2, "Calculator", "South", 6, 550), (3, "Marker", "East", 25, 30), (3, "Notebook", "West", 60, 45), (4, "Geometry box", "South", 15, 120), (5, "Pen", "South", 200, 10), (5, "Calculator", "East", 4, 550), (6, "Notebook", "North", 35, 45), (7, "Marker", "South", 50, 30), (8, "Geometry box", "West", 22, 120), (8, "Pen", "East", 90, 10)]]
SUMS = ["10+5*2", "(10+5)*2", "100/5/2", "100/(5*2)", "2^3+1", "2^(3+1)", "-3^2", "-(3^2)", "50+10%", "50*(1+10%)"]
ATT = ["PPPAP", "PPPPP", "PAPPP", "PPAPP", "PPPPA", "APPPP"]
def orders250():
    r = random.Random(12); cities = ["Hyderabad", "Vijayawada", "Chennai", "Bengaluru", "Pune"]; price = dict((a, c) for a, _, c in SHOP); out = []; day = D(2026, 1, 2)
    for i in range(250):
        if r.random() < .6: day += dt.timedelta(days=1)
        p, u = r.choice(list(price)), r.randint(1, 60); out.append([f"ORD-{1001 + i}", day, r.choice(cities), p, u, u * price[p]])
    return out
def unit1(solved):
    def make(b):
        H = lambda ws, *n: b.head(ws, 0, 0, n); num = "#,##0"; plain = lambda ws, names: b.rows(ws, 0, 0, [names])
        ws = b.sheet("Start", [24, 78]); b.put(ws, 0, 0, "Satya Academy · Microsoft Excel, Unit 1 " + ("solutions" if solved else "practice"), bold=True, font_size=15, font_color=NAVY)
        b.rows(ws, 2, 0, [["How to use this file", "Each sheet belongs to the lesson with the same number. Open the lesson, and follow its steps here."], ["Sheets Jan, Feb, Mar", "These three belong to lesson 1.11, together with the sheet 1.11 Quarter."], ["Lesson 1.3", "You make your own workbook in this lesson, so it has no sheet here."],
            ["Solutions" if not solved else "Try it first", "They are in a separate file: unit-1-solutions.xlsx. Try each exercise on your own first." if not solved else "Click a cell and look at the formula bar to see how each answer was made."], ["Data", "All names, companies and numbers are invented."]], text_wrap=True, valign="top")
        ws = b.sheet("1.1 Explore", [18, 10, 10, 12]); H(ws, "Item", "Qty", "Price", "Amount"); b.rows(ws, 1, 0, [[a, q, p, f"=B{i + 2}*C{i + 2}"] for i, (a, q, p) in enumerate(SHOP)], num_format=num); b.rows(ws, 6, 0, [["Total", None, None, "=SUM(D2:D6)"]], bold=True, top=1, num_format=num)
        o = orders250(); ws = b.sheet("1.2 Navigate", [12, 14, 14, 16, 8, 12]); H(ws, "Order", "Date", "City", "Product", "Units", "Amount"); b.rows(ws, 1, 0, o)
        if solved: ws.set_column(7, 7, 40); ws.set_column(8, 8, 16); b.head(ws, 0, 7, ["Question", "Answer"]); b.rows(ws, 1, 7, [["City in C80", "=C80"], ["Row of order ORD-1200", '=MATCH("ORD-1200",A:A,0)'], ["Product in D137", "=D137"], ["Sum of Amount", "=SUM(F2:F251)"], ["Smallest amount", "=MIN(F2:F251)"], ["Largest amount", "=MAX(F2:F251)"]])
        ws = b.sheet("1.4 Ranges", [14] + [7] * 6); H(ws, "Name", "Mon", "Tue", "Wed", "Thu", "Fri"); att = [[n] + list(a) for (n, _), a in zip(MARKS, ATT)]
        if solved:
            att.insert(2, ["Farhan"] + ["P"] * 5); att = [[r[0], r[1], r[3], r[2], r[4], r[5], "P"] for r in att[:-1]]; H(ws, "Name", "Mon", "Wed", "Tue", "Thu", "Fri", "Sat")
        b.rows(ws, 1, 0, att)
        ws = b.sheet("1.5 Entry", [10, 16, 14, 10, 10]); H(ws, "Roll no", "Name", "Joined", "Fee", "Paid %")
        if solved:
            for i, n in enumerate(["Kiran", "Lavanya", "Manoj", "Nithya", "Omkar"]): b.put(ws, i + 1, 0, f"{i + 1:03d}", num_format="@"); b.put(ws, i + 1, 1, n); b.put(ws, i + 1, 2, D(2026, 6, 1 + i)); b.put(ws, i + 1, 3, 4500)
            b.put(ws, 1, 4, .5, num_format="0%")
        ws = b.sheet("1.6 Format", [18, 14, 14, 14] if solved else []); q = [["Vijayawada", 325000.5, 365000.25], ["Guntur", 289400, 296000.75], ["Visakhapatnam", 448750.4, 470000], ["Rajahmundry", 241300, 255000.1]]
        d = [[a, x, y, f"=B{i + 2}+C{i + 2}"] for i, (a, x, y) in enumerate(q)]; tot = [["Total", "=SUM(B2:B5)", "=SUM(C2:C5)", "=SUM(D2:D5)"]]; hd = ["Branch", "Q1 sales (₹)", "Q2 sales (₹)", "Total (₹)"]
        if solved:
            b.head(ws, 0, 0, hd[:1]); [b.put(ws, 0, j, hd[j], bold=True, font_color="white", bg_color=NAVY, align="right") for j in (1, 2, 3)]; b.rows(ws, 1, 0, d, num_format=num); b.rows(ws, 5, 0, tot, num_format=num, bold=True, top=1); ws.hide_gridlines(2)
        else: plain(ws, hd); b.rows(ws, 1, 0, d); b.rows(ws, 5, 0, tot)
        ws = b.sheet("1.7 Maths", [20, 14]); H(ws, "Calculation", "Result"); b.rows(ws, 1, 0, [[s] for s in SUMS])
        if solved: b.rows(ws, 1, 1, [["=" + s] for s in SUMS])
        ws = b.sheet("1.8 Invoice", [18, 8, 10, 14]); H(ws, "Item", "Qty", "Rate", "Amount"); b.rows(ws, 1, 0, [["Desk", 2, 4500], ["Chair", 4, 1800], ["Lamp", 5, 650]], num_format=num)
        b.rows(ws, 5, 0, [["Subtotal"], ["Discount"], ["Taxable amount"], ["GST"], ["Total"]]); b.put(ws, 6, 2, .1, num_format="0%"); b.put(ws, 8, 2, .18, num_format="0%")
        if solved: b.rows(ws, 1, 3, [["=B2*C2"], ["=B3*C3"], ["=B4*C4"], [None], ["=D2+D3+D4"], ["=D6*C7"], ["=D6-D7"], ["=D8*C9"], ["=D8+D9"]], num_format="#,##0.00")
        ws = b.sheet("1.9 Functions", [14, 10, 10, 24, 12]); H(ws, "Name", "Marks"); b.rows(ws, 1, 0, MARKS); b.head(ws, 0, 3, ["Summary", "Result"]); b.rows(ws, 1, 3, [[x] for x in ["Total", "Average", "Highest", "Lowest", "Students present", "Students in class", "Absent", "Average, 1 decimal"]])
        if solved: b.rows(ws, 1, 4, [["=SUM(B2:B11)"], ["=AVERAGE(B2:B11)"], ["=MAX(B2:B11)"], ["=MIN(B2:B11)"], ["=COUNT(B2:B11)"], ["=COUNTA(B2:B11)"], ["=E7-E6"], ["=ROUND(E3,1)"]], num_format="General")
        ws = b.sheet("1.10 References", [16, 12, 12, 12, 10]); b.put(ws, 0, 0, "GST rate", bold=True); b.put(ws, 0, 1, .18, num_format="0%"); b.head(ws, 2, 0, ["Item", "Price", "GST", "Total", "Share"])
        b.rows(ws, 3, 0, [["Office chair", 1200], ["Desk lamp", 850], ["Bookshelf", 2400], ["Wall clock", 640]], num_format=num); b.put(ws, 7, 0, "Total", bold=True); b.put(ws, 9, 0, "Sales", bold=True); [b.put(ws, 9, 1 + j, x, num_format="0%", bold=True) for j, x in enumerate([.05, .08, .1])]; b.rows(ws, 10, 0, [[x] for x in [10000, 25000, 40000, 60000]], num_format=num)
        if solved:
            for r in range(4, 8): b.put(ws, r - 1, 2, f"=B{r}*$B$1", num_format="#,##0.00"); b.put(ws, r - 1, 3, f"=B{r}+C{r}", num_format="#,##0.00"); b.put(ws, r - 1, 4, f"=B{r}/$B$8", num_format="0.0%")
            b.put(ws, 7, 1, "=SUM(B4:B7)", num_format=num, bold=True); [b.put(ws, r - 1, c, f"=$A{r}*{col(c)}$10", num_format=num) for r in range(11, 15) for c in (1, 2, 3)]
        for m, v in MONTHS.items(): ws = b.sheet(m, [18, 14], tab="#2F6FD6"); H(ws, "Branch", "Sales"); b.rows(ws, 1, 0, [[a, x] for a, x in zip(BRANCH, v)], num_format=num); b.rows(ws, 5, 0, [["Total", "=SUM(B2:B5)"]], num_format=num, bold=True, top=1)
        ws = b.sheet("1.11 Quarter", [18, 14, 16, 18]); H(ws, "Branch", "Quarter", "Monthly average", "Growth Jan to Mar"); b.rows(ws, 1, 0, [[x] for x in BRANCH + ["Total", "Check"]])
        if solved:
            for r in range(2, 6): b.put(ws, r - 1, 1, f"=SUM(Jan:Mar!B{r})", num_format=num); b.put(ws, r - 1, 2, f"=AVERAGE(Jan:Mar!B{r})", num_format="#,##0.00"); b.put(ws, r - 1, 3, f"=(Mar!B{r}-Jan!B{r})/Jan!B{r}", num_format="0.0%")
            b.put(ws, 5, 1, "=SUM(B2:B5)", num_format=num, bold=True); b.put(ws, 6, 1, "=SUM(Jan:Mar!B6)", num_format=num)
        ws = b.sheet("1.12 Table", [14, 16, 10, 8, 8, 12, 3, 14]); names = ["Date", "Product", "Region", "Units", "Price"]
        if solved: b.table(ws, "Sales", names, SALES12, {}, [("Amount", "=[@Units]*[@Price]", num)]); b.put(ws, 0, 7, "Total", bold=True); b.put(ws, 1, 7, "=SUM(Sales[Amount])", num_format=num)
        else: H(ws, *names); b.rows(ws, 1, 0, SALES12)
        for s in b.wb.worksheets(): s.set_landscape(); s.fit_to_pages(1, 0)
    return make

# ---------- The eight datasets ----------
FIRST = "Aarav Aditi Akhil Ananya Arjun Bhavana Chaitanya Deepika Dinesh Farah Gautham Geetha Harsha Ishita Jaya Karthik Kavya Keerthi Lakshmi Madhav Meera Mohan Naveen Neha Nikhil Pallavi Pranav Priya Rahul Ramya Rohit Sahana Sai Sandhya Sneha Srinivas Swathi Tarun Uma Varun Vidya Vikram Yamini Zoya".split()
LAST = "Achari Bose Chowdary Das Fernandes Gupta Iyer Joshi Khan Kumar Menon Mishra Naidu Nair Patel Pillai Prasad Raju Rao Reddy Shah Sharma Singh Varma".split()
def names(r, n):
    s = []; seen = set()
    while len(s) < n:
        x = f"{r.choice(FIRST)} {r.choice(LAST)}"
        if x not in seen: seen.add(x); s.append(x)
    return s
SUBJ = ["English", "Maths", "Science", "Social", "Computer"]
def d_marks():
    r = random.Random(1); out = []
    for i, n in enumerate(names(r, 60)):
        a = r.gauss(66, 14); att = max(52, min(100, round(78 + (a - 66) * .7 + r.gauss(4, 6)))); out.append([101 + i, n, "ABC"[i % 3]] + [max(18, min(99, round(a + o + r.gauss(0, 8)))) for o in (2, -6, 0, 3, 6)] + [att / 100])
    return out
def d_pay():
    r = random.Random(2); job = {"Sales": [("Executive", 24000), ("Manager", 52000)], "Operations": [("Assistant", 19000), ("Supervisor", 34000)], "Finance": [("Accountant", 32000), ("Manager", 58000)], "IT": [("Support Engineer", 30000), ("Developer", 56000)], "HR": [("Executive", 27000), ("Manager", 50000)]}; out = []
    for i, n in enumerate(names(r, 50)):
        d = r.choice(list(job)); t, p = job[d][0 if r.random() < .75 else 1]; out.append([f"E{1001 + i}", n, d, t, D(r.randint(2015, 2025), r.randint(1, 12), r.randint(1, 28)), p + 500 * r.randint(0, 12), 30 if r.random() < .6 else r.randint(22, 29), r.choice([0, 0, 0, 2, 4, 6, 8, 10])])
    return out
def d_sales():
    r = random.Random(3); prod = {"Laptop": ("Computers", 52000), "Monitor": ("Computers", 11500), "Keyboard": ("Accessories", 950), "Mouse": ("Accessories", 550), "Headset": ("Accessories", 1800), "Printer": ("Office", 13500), "Scanner": ("Office", 8200), "Router": ("Network", 2600), "Switch": ("Network", 4300)}
    reg = {"South": (["Hyderabad", "Chennai", "Bengaluru"], ["Anjali Rao", "Kiran Naidu"], .36), "West": (["Mumbai", "Pune"], ["Rohan Shah", "Isha Patel"], .28), "North": (["Delhi", "Jaipur"], ["Aman Singh", "Ritu Sharma"], .22), "East": (["Kolkata", "Bhubaneswar"], ["Sourav Das", "Mita Bose"], .14)}
    season = [.8, .75, 1, .9, .85, .9, .95, 1.1, 1.2, 1.7, 1.3, 1.05]; days = sorted(D(2025, r.choices(range(1, 13), season)[0], r.randint(1, 28)) for _ in range(500)); out = []
    for i, day in enumerate(days):
        g = r.choices(list(reg), [x[2] for x in reg.values()])[0]; k = r.randrange(len(reg[g][0])); p = r.choices(list(prod), [3, 5, 9, 10, 7, 3, 2, 6, 4])[0]; c, pr = prod[p]; disc = r.choice([0, 0, 0, .05, .05, .1, .15]); out.append([f"S-{5001 + i}", day, g, reg[g][0][k], r.choice(reg[g][1]), c, p, r.randint(1, 5 if pr > 9000 else 20) + (2 if disc >= .1 else 0), pr, disc])
    return out
def d_stock():
    r = random.Random(4); cat = {"Stationery": ["A4 paper ream", "Ball pen box", "Marker set", "Notebook pack", "Stapler", "File folder", "Glue stick", "Calculator", "Envelope pack", "Sticky notes"], "Cleaning": ["Floor cleaner", "Hand wash", "Tissue roll", "Garbage bags", "Glass cleaner", "Mop", "Broom", "Bucket", "Gloves pack", "Air freshener"], "Pantry": ["Tea bags", "Coffee powder", "Sugar", "Milk powder", "Biscuits", "Paper cups", "Water can", "Spoons pack", "Napkins", "Green tea"], "Electrical": ["LED bulb", "Extension board", "Battery AA", "Tube light", "Fuse pack", "Cable tie", "Switch board", "USB cable", "Adapter", "Torch"]}
    sup = ["Coastal Traders", "Deccan Supplies", "Metro Wholesale", "Sunrise Agencies"]; out = []
    for i, (c, x, size) in enumerate((c, x, s) for c, l in cat.items() for x in l for s in ("Small", "Large")): out.append([f"SKU-{101 + i}", f"{x} ({size})", c, r.choice(sup), r.randint(10, 120), r.choice([0, 20, 40, 50, 60]), 0, r.choice([15, 20, 25, 30]), round(r.uniform(20, 480) * (2 if size == "Large" else 1))]); out[-1][6] = min(out[-1][4] + out[-1][5], r.randint(10, 130))
    return out
CITY = ["Hyderabad", "Chennai", "Mumbai", "Pune", "Delhi", "Kolkata"]
def d_cust():
    r = random.Random(5); clean = []
    for i, n in enumerate(names(r, 200)): f, l = n.split(); clean.append([f"C{2001 + i}", n, "" if r.random() < .06 else f"{f}.{l}{i}@example.com".lower(), "+91 00000 " + f"{10000 + i * 37}", r.choice(CITY), D(r.randint(2021, 2025), r.randint(1, 12), r.randint(1, 28)), r.choice(["Retail", "Wholesale", "Online"])])
    messy = []
    for c in clean:
        m = list(c); x = r.random()
        if x < .12: m[1] = m[1].upper()
        elif x < .24: m[1] = m[1].lower()
        elif x < .36: m[1] = "  " + m[1].replace(" ", "   ") + " "
        if r.random() < .15: m[4] = {"Hyderabad": "Hyd", "Chennai": "chennai ", "Mumbai": "Bombay", "Pune": "PUNE", "Delhi": "New Delhi", "Kolkata": "Calcutta"}[m[4]]
        messy.append(m)
    for k in r.sample(range(200), 12): messy.append(list(messy[k]))
    r.shuffle(messy); return clean, messy
def d_fin():
    r = random.Random(6); inc = [("Sales", ["Walk-in customers", "Online orders", "Corporate orders"], 18000, 95000), ("Service income", ["Annual contracts"], 5000, 30000)]; exp = [("Rent", ["Lotus Properties"], 45000, 45000), ("Salaries", ["Staff"], 90000, 98000), ("Purchases", ["Metro Wholesale", "Deccan Supplies"], 12000, 60000), ("Electricity", ["Power company"], 6000, 12000), ("Travel", ["Staff claims"], 800, 7000), ("Marketing", ["Print House", "Online ads"], 4000, 22000)]; out = []
    for m in range(4, 16):
        y, mo = 2025 + (m > 12), (m - 1) % 12 + 1
        for a, party, lo, hi in inc: out += [[D(y, mo, r.randint(1, 28)), a, "Income", r.choice(party), r.randint(lo, hi)] for _ in range(9 if a == "Sales" else 3)]
        for a, party, lo, hi in exp: out += [[D(y, mo, 1 if a == "Rent" else r.randint(2, 28)), a, "Expense", r.choice(party), r.randint(lo, hi)] for _ in range({"Purchases": 5, "Travel": 3, "Marketing": 2}.get(a, 1))]
    out.sort(key=lambda x: x[0]); return [[f"V{3001 + i}", *x[:4], r.choice(["Bank", "UPI", "Cash"]) if x[4] < 40000 else "Bank", x[4]] for i, x in enumerate(out)]
def d_mkt():
    r = random.Random(7); ch = {"Search ads": (90000, .042, .11, .24, 16, 4200), "Social media": (240000, .016, .06, .15, 6, 3900), "Email": (30000, .03, .12, .15, 6, 3600), "Video ads": (300000, .008, .05, .14, 8, 4000), "Referral": (9000, .11, .2, .2, 25, 4600), "Events": (5000, .2, .25, .2, 60, 5200)}; out = []
    for m in range(1, 13):
        for c, (im, ctr, ld, cu, cpc, val) in ch.items(): i = round(im * r.uniform(.8, 1.25)); k = round(i * ctr * r.uniform(.85, 1.15)); l = round(k * ld * r.uniform(.85, 1.15)); n = max(1, round(l * cu * r.uniform(.8, 1.2))); out.append([D(2025, m, 1), c, i, k, l, n, round(k * cpc * r.uniform(.9, 1.1), -1), round(n * val * r.uniform(.9, 1.1), -1)])
    return out
def d_rev():
    r = random.Random(8); u = {"Retail": (4200000, .62, .24, .011), "Online": (1900000, .58, .27, .026), "Wholesale": (5200000, .78, .13, .006), "Services": (1300000, .35, .43, .015)}; out = []
    for m in range(24):
        for n, (b, cs, op, g) in u.items(): v = round(b * (1 + g) ** m * r.uniform(.93, 1.07), -3); out.append([D(2024 + m // 12, m % 12 + 1, 1), n, v, round(v * cs * r.uniform(.97, 1.03), -3), round(b * op * (1 + g * .8) ** m * r.uniform(.97, 1.03), -3), round(b * (1 + g) ** m, -4)])
    return out

def dataset(slug, title, table, heads, data, fmts, widths, tasks, calc, summary, extra=None):
    def make(solved):
        def m(b):
            ws = b.sheet("Data", widths + [15] * len(calc)); b.table(ws, table, heads, data, fmts, calc) if solved else (b.head(ws, 0, 0, heads), [b.put(ws, i + 1, j, x, **({"num_format": fmts[heads[j]]} if heads[j] in fmts else {})) for i, row in enumerate(data) for j, x in enumerate(row) if x is not None], ws.freeze_panes(1, 0))
            ws.set_landscape(); ws.fit_to_pages(1, 0); ws.repeat_rows(0)
            if extra: extra(b, solved)
            if solved: s = b.sheet("Summary", [30, 18, 18, 18, 18, 18, 18], tab="#1F7A4D"); s.hide_gridlines(2); summary(b, s); s.set_landscape(); s.fit_to_pages(1, 1)
            else:
                s = b.sheet("Tasks", [6, 12, 95]); b.put(s, 0, 0, title, bold=True, font_size=15, font_color=NAVY); b.put(s, 1, 0, "Invented practice data from Satya Academy. Keep the sheet Data as it is and work on a copy.", italic=True); b.head(s, 3, 0, ["No.", "Unit", "Task"]); b.rows(s, 4, 0, [[i + 1, u, t] for i, (u, t) in enumerate(tasks)], text_wrap=True, valign="top"); s.fit_to_pages(1, 0)
        return m
    save(slug, make(False)); return save(slug + "-solution", make(True))
def block(b, s, r, heads, rows, fmts):  # one small summary table
    b.head(s, r, 0, heads); [b.put(s, r + 1 + i, j, x, num_format=fmts[j]) for i, row in enumerate(rows) for j, x in enumerate(row)]; return r + len(rows) + 3
def title(b, s, t): b.put(s, 0, 0, t, bold=True, font_size=15, font_color=NAVY)

def build():
    v = {}; v["u1"] = save("unit-1-solutions", unit1(True)); save("unit-1-practice", unit1(False)); v["u2"] = save("unit-2-solutions", unit2(True, SALES12, NAVY)); save("unit-2-practice", unit2(False, SALES12, NAVY)); v["u3"] = save("unit-3-solutions", unit3(True, NAVY)); save("unit-3-practice", unit3(False, NAVY)); N, M, P = "#,##0", "#,##0.00", "0.0%"
    marks, pay, sales, stock, (clean, messy), fin, mkt, rev = d_marks(), d_pay(), d_sales(), d_stock(), d_cust(), d_fin(), d_mkt(), d_rev()

    v["u4"] = save("unit-4-solutions", unit4(True, sales, SALES12)); save("unit-4-practice", unit4(False, sales, SALES12))
    v["u6"] = save("unit-6-solutions", files6.unit6(True, NAVY, SALES12)); save("unit-6-practice", files6.unit6(False, NAVY, SALES12)); files5.text_files(); save("unit-5-solutions", files5.unit5(True, NAVY)); v["u5"] = save("unit-5-practice", files5.unit5(False, NAVY)); assert [v["u5"][("5.3 Report", 14, c)] for c in (2, 3, 4, 5)] == [343, 352, 382, 1077]

    def s_marks(b, s):
        title(b, s, "Class result"); b.rows(s, 2, 0, [["Maximum total", 500], ["Students", "=COUNT(Marks[Roll No])"], ["Highest total", "=MAX(Marks[Total])"]]); b.put(s, 5, 0, "Average percentage"); b.put(s, 5, 1, "=AVERAGE(Marks[Percent])", num_format=P)
        r = block(b, s, 7, ["Subject", "Average", "Highest", "Lowest"], [[x, f"=AVERAGE(Marks[{x}])", f"=MAX(Marks[{x}])", f"=MIN(Marks[{x}])"] for x in SUBJ], ["@", "0.0", "0", "0"])
        block(b, s, r, ["Section", "Students", "Average percentage"], [[x, f'=COUNTIFS(Marks[Section],"{x}")', f'=AVERAGEIFS(Marks[Percent],Marks[Section],"{x}")'] for x in "ABC"], ["@", "0", P])
    v["marks"] = dataset("student-marksheet", "Student marksheet", "Marks", ["Roll No", "Name", "Section"] + SUBJ + ["Attendance"], marks, {"Attendance": "0%"}, [9, 22, 9] + [10] * 5 + [12],
        [("Unit 1", "Turn the data into a table named Marks and add the columns Total and Percent. Put the maximum total, 500, in a cell of its own."), ("Unit 1", "Make a summary: average, highest and lowest mark for each subject, number of students, average percentage."), ("Unit 2", "Add a Grade with a lookup table, and a Result: fail if any subject is below 35."), ("Unit 3", "Mark every subject mark below 35 with conditional formatting."), ("Unit 4", "Compare the three sections with a pivot table and a chart.")],
        [("Total", "=SUM(Marks[[#This Row],[English]:[Computer]])", "0"), ("Percent", "=[@Total]/Summary!$B$3", P)], s_marks)

    RATES = [["HRA (share of earned basic pay)", .4], ["DA (share of earned basic pay)", .12], ["PF (share of earned basic pay)", .12], ["Professional tax (₹ a month)", 200], ["Days in the month", 30], ["Hours in a day", 8], ["Overtime factor", 2]]
    def rates(b, solved): ws = b.sheet("Rates", [36, 12]); b.head(ws, 0, 0, ["Rate (examples for practice)", "Value"]); [(b.put(ws, i + 1, 0, a), b.put(ws, i + 1, 1, x, num_format="0%" if x < 1 else "0")) for i, (a, x) in enumerate(RATES)]
    DEPT = ["Finance", "HR", "IT", "Operations", "Sales"]
    def s_pay(b, s):
        title(b, s, "Payroll summary"); r = block(b, s, 2, ["Department", "Employees", "Gross pay", "Deductions", "Net pay"], [[d, f'=COUNTIFS(Payroll[Department],"{d}")', f'=SUMIFS(Payroll[Gross],Payroll[Department],"{d}")', f"=C{4 + i}-E{4 + i}", f'=SUMIFS(Payroll[Net Pay],Payroll[Department],"{d}")'] for i, d in enumerate(DEPT)] + [["Total", "=SUM(B4:B8)", "=SUM(C4:C8)", "=SUM(D4:D8)", "=SUM(E4:E8)"]], ["@", "0", M, M, M])
        b.rows(s, r, 0, [["Check: net pay from the table", "=SUM(Payroll[Net Pay])"]], num_format=M)
    v["pay"] = dataset("employee-payroll", "Employee payroll", "Payroll", ["Emp ID", "Name", "Department", "Designation", "Joined", "Basic Pay", "Days Worked", "Overtime Hours"], pay, {"Basic Pay": N}, [9, 22, 13, 18, 13, 11, 9, 10],
        [("Unit 2", "Work out the earned basic pay: basic pay × days worked ÷ days in the month."), ("Unit 2", "Add HRA, DA, overtime, gross pay, PF, professional tax and net pay. Take every rate from the sheet Rates with $ references."), ("Unit 2", "Show the total net pay of each department with SUMIFS."), ("Unit 3", "Allow only 0 to 30 in Days Worked with data validation."), ("Unit 6", "Build a payslip that changes with a drop-down list.")],
        [("Earned Basic", "=[@Basic Pay]*[@Days Worked]/Rates!$B$6", M), ("HRA", "=[@Earned Basic]*Rates!$B$2", M), ("DA", "=[@Earned Basic]*Rates!$B$3", M), ("Overtime", "=[@Basic Pay]/Rates!$B$6/Rates!$B$7*Rates!$B$8*[@Overtime Hours]", M), ("Gross", "=[@Earned Basic]+[@HRA]+[@DA]+[@Overtime]", M), ("PF", "=[@Earned Basic]*Rates!$B$4", M), ("Prof Tax", "=Rates!$B$5", M), ("Net Pay", "=[@Gross]-[@PF]-[@Prof Tax]", M)], s_pay, rates)

    def s_sales(b, s):
        title(b, s, "Sales summary 2025"); b.rows(s, 2, 0, [["Net sales", "=SUM(Sales[Net Sales])"], ["Orders", "=COUNTA(Sales[Order ID])"], ["Average order", "=B3/B4"]], num_format=N); r = 6
        for h, c, l in [("Region", "Region", ["East", "North", "South", "West"]), ("Category", "Category", ["Accessories", "Computers", "Network", "Office"]), ("Salesperson", "Salesperson", sorted({x[4] for x in sales}))]: r = block(b, s, r, [h, "Orders", "Units", "Net sales", "Share"], [[x, f'=COUNTIFS(Sales[{c}],"{x}")', f'=SUMIFS(Sales[Units],Sales[{c}],"{x}")', f'=SUMIFS(Sales[Net Sales],Sales[{c}],"{x}")', f"=D{r + 2 + i}/$B$3"] for i, x in enumerate(l)], ["@", N, N, N, P])
        block(b, s, r, ["Month", "Orders", "Net sales"], [[D(2025, m, 1), f'=COUNTIFS(Sales[Date],">="&A{r + 1 + m},Sales[Date],"<"&EDATE(A{r + 1 + m},1))', f'=SUMIFS(Sales[Net Sales],Sales[Date],">="&A{r + 1 + m},Sales[Date],"<"&EDATE(A{r + 1 + m},1))'] for m in range(1, 13)], ["mmm yyyy", N, N])
    v["sales"] = dataset("sales-transactions", "Sales transactions 2025", "Sales", ["Order ID", "Date", "Region", "City", "Salesperson", "Category", "Product", "Units", "Unit Price", "Discount"], sales, {"Unit Price": N, "Discount": "0%"}, [10, 13, 9, 14, 15, 13, 11, 8, 11, 10],
        [("Unit 1", "Make a table named Sales and add Net Sales = Units × Unit Price × (1 − Discount)."), ("Unit 2", "Show the number of orders, the units and the net sales of each region with COUNTIFS and SUMIFS."), ("Unit 3", "Sort and filter: which ten orders are the largest?"), ("Unit 4", "Build a pivot table by month and category, and a line chart."), ("Unit 4", "Build an interactive dashboard with slicers.")],
        [("Net Sales", "=[@Units]*[@Unit Price]*(1-[@Discount])", N)], s_sales)

    CATS = ["Cleaning", "Electrical", "Pantry", "Stationery"]
    def s_stock(b, s): title(b, s, "Stock summary"); b.rows(s, 2, 0, [["Stock value", "=SUM(Stock[Stock Value])"], ["Items to order", '=COUNTIFS(Stock[Status],"Order")'], ["Items out of stock", "=COUNTIFS(Stock[Closing],0)"]], num_format=N); block(b, s, 6, ["Category", "Items", "Stock value", "To order"], [[c, f'=COUNTIFS(Stock[Category],"{c}")', f'=SUMIFS(Stock[Stock Value],Stock[Category],"{c}")', f'=COUNTIFS(Stock[Category],"{c}",Stock[Status],"Order")'] for c in CATS], ["@", N, N, N])
    v["stock"] = dataset("inventory-management", "Inventory management", "Stock", ["SKU", "Item", "Category", "Supplier", "Opening", "Received", "Issued", "Reorder Level", "Unit Cost"], stock, {"Unit Cost": N}, [10, 26, 13, 18, 9, 9, 9, 10, 10],
        [("Unit 1", "Add the closing stock (opening + received − issued) and the stock value."), ("Unit 2", 'Add a Status: "Order" if the closing stock is at or below the reorder level, otherwise "OK".'), ("Unit 2", "Count the items to order in each category."), ("Unit 3", "Colour the items to order with conditional formatting."), ("Unit 4", "Show the stock value of each supplier in a pivot table.")],
        [("Closing", "=[@Opening]+[@Received]-[@Issued]", "0"), ("Stock Value", "=[@Closing]*[@Unit Cost]", N), ("Status", '=IF([@Closing]<=[@Reorder Level],"Order","OK")', "@")], s_stock)

    CH = ["Customer ID", "Name", "Email", "Phone", "City", "Joined", "Type"]; CW = [12, 26, 34, 18, 14, 13, 12]
    def raw(b, solved):
        if solved: ws = b.sheet("Raw", CW); b.head(ws, 0, 0, CH); b.rows(ws, 1, 0, messy); ws.freeze_panes(1, 0)
    def s_cust(b, s): title(b, s, "What was cleaned"); n = len(messy) + 1; b.rows(s, 2, 0, [["Rows in the raw list", f"=COUNTA(Raw!A2:A{n})"], ["Rows after removing duplicates", "=COUNTA(Customers[Customer ID])"], ["Duplicate rows removed", "=B3-B4"], ["Names with wrong spaces or capitals", f"=SUMPRODUCT(--NOT(EXACT(Raw!B2:B{n},PROPER(TRIM(Raw!B2:B{n})))))"], ["Customers without an email", "=COUNTBLANK(Customers[Email])"]]); block(b, s, 9, ["City", "Customers", "Cell in Raw with this exact spelling"], [[c, f'=COUNTIFS(Customers[City],"{c}")', f'=SUMPRODUCT(--EXACT(Raw!E2:E{n},"{c}"))'] for c in sorted(CITY)], ["@", N, N])
    TC = [("Unit 3", "Look through the list first. Write down every problem you can see: capitals, spaces, city names, empty emails, duplicates."), ("Unit 3", "Correct the names with TRIM and PROPER in a new column."), ("Unit 3", "Use one spelling for each city: Hyderabad, Chennai, Mumbai, Pune, Delhi, Kolkata."), ("Unit 3", "Remove the duplicate customers. How many are left?"), ("Unit 5", "Do the whole cleaning again with Power Query, and compare the result.")]
    def cust(solved):
        def m(b):
            ws = b.sheet("Data", CW)
            if solved: b.table(ws, "Customers", CH, [[x if x != "" else None for x in c] for c in clean]); raw(b, True); s = b.sheet("Summary", [38, 14, 34], tab="#1F7A4D"); s_cust(b, s)
            else: b.head(ws, 0, 0, CH); b.rows(ws, 1, 0, [[x if x != "" else None for x in c] for c in messy]); ws.freeze_panes(1, 0); s = b.sheet("Tasks", [6, 12, 95]); b.put(s, 0, 0, "Customer database (needs cleaning)", bold=True, font_size=15, font_color=NAVY); b.put(s, 1, 0, "Invented practice data from Satya Academy. The mistakes are there on purpose. The phone numbers are not real.", italic=True); b.head(s, 3, 0, ["No.", "Unit", "Task"]); b.rows(s, 4, 0, [[i + 1, u, t] for i, (u, t) in enumerate(TC)], text_wrap=True, valign="top")
        return m
    save("customer-database", cust(False)); v["cust"] = save("customer-database-solution", cust(True))

    def s_fin(b, s):
        title(b, s, "Income and expenses, April 2025 to March 2026"); b.rows(s, 2, 0, [["Income", '=SUMIFS(Ledger[Amount],Ledger[Type],"Income")'], ["Expense", '=SUMIFS(Ledger[Amount],Ledger[Type],"Expense")'], ["Surplus", "=B3-B4"]], num_format=N); r = block(b, s, 6, ["Month", "Income", "Expense", "Surplus"], [[D(2025 + (m > 12), (m - 1) % 12 + 1, 1)] + [f'=SUMIFS(Ledger[Amount],Ledger[Type],"{t}",Ledger[Date],">="&A{m + 4},Ledger[Date],"<"&EDATE(A{m + 4},1))' for t in ("Income", "Expense")] + [f"=B{m + 4}-C{m + 4}"] for m in range(4, 16)], ["mmm yyyy", N, N, N])
        block(b, s, r, ["Account", "Entries", "Amount"], [[a, f'=COUNTIFS(Ledger[Account],"{a}")', f'=SUMIFS(Ledger[Amount],Ledger[Account],"{a}")'] for a in ["Sales", "Service income", "Salaries", "Rent", "Purchases", "Electricity", "Travel", "Marketing"]], ["@", N, N])
    v["fin"] = dataset("financial-transactions", "Financial transactions", "Ledger", ["Voucher", "Date", "Account", "Type", "Party", "Mode", "Amount"], fin, {"Amount": N}, [10, 13, 16, 10, 20, 9, 12],
        [("Unit 1", "Find the total of all amounts. Why is this number not useful?"), ("Unit 2", "Work out income, expense and surplus with SUMIFS."), ("Unit 2", "Do the same for each month. In which months was there a loss?"), ("Unit 3", "Mark every expense above 50,000 with conditional formatting."), ("Unit 4", "Show the expenses by account and quarter in a pivot table.")], [], s_fin)

    CHN = ["Email", "Events", "Referral", "Search ads", "Social media", "Video ads"]
    def s_mkt(b, s): title(b, s, "Marketing channels 2025"); block(b, s, 2, ["Channel", "Spend", "Revenue", "Customers", "ROAS", "Cost per customer"], [[c, f'=SUMIFS(Campaigns[Spend],Campaigns[Channel],"{c}")', f'=SUMIFS(Campaigns[Revenue],Campaigns[Channel],"{c}")', f'=SUMIFS(Campaigns[Customers],Campaigns[Channel],"{c}")', f"=C{4 + i}/B{4 + i}", f"=B{4 + i}/D{4 + i}"] for i, c in enumerate(CHN)] + [["Total", "=SUM(B4:B9)", "=SUM(C4:C9)", "=SUM(D4:D9)", "=C10/B10", "=B10/D10"]], ["@", N, N, N, "0.00", N])
    v["mkt"] = dataset("marketing-campaigns", "Marketing campaign performance", "Campaigns", ["Month", "Channel", "Impressions", "Clicks", "Leads", "Customers", "Spend", "Revenue"], mkt, {"Month": "mmm yyyy", **{k: N for k in ("Impressions", "Clicks", "Leads", "Customers", "Spend", "Revenue")}}, [12, 14, 13, 10, 10, 11, 12, 12],
        [("Unit 1", "Add the click rate (clicks ÷ impressions) and the cost of each click."), ("Unit 2", "Add ROAS (revenue ÷ spend) and the cost of each new customer."), ("Unit 2", "Which channel has the best ROAS over the whole year? Add up spend and revenue first, and do not average the monthly values."), ("Unit 4", "Compare the channels in a pivot chart."), ("Unit 4", "Where would you spend 100,000 more? Give a reason with numbers.")],
        [("Click Rate", "=[@Clicks]/[@Impressions]", "0.0%"), ("Cost per Click", "=[@Spend]/[@Clicks]", M), ("ROAS", "=[@Revenue]/[@Spend]", "0.00"), ("Cost per Customer", "=[@Spend]/[@Customers]", N)], s_mkt)

    U = ["Online", "Retail", "Services", "Wholesale"]
    def s_rev(b, s):
        title(b, s, "Business performance 2024 and 2025"); r = block(b, s, 2, ["Unit", "Revenue", "Gross profit", "Net profit", "Net margin", "Target", "Against target"], [[u] + [f'=SUMIFS(Revenue[{c}],Revenue[Business Unit],"{u}")' for c in ("Revenue", "Gross Profit", "Net Profit")] + [f"=D{4 + i}/B{4 + i}", f'=SUMIFS(Revenue[Target],Revenue[Business Unit],"{u}")', f"=B{4 + i}/F{4 + i}-1"] for i, u in enumerate(U)] + [["Total", "=SUM(B4:B7)", "=SUM(C4:C7)", "=SUM(D4:D7)", "=D8/B8", "=SUM(F4:F7)", "=B8/F8-1"]], ["@", N, N, N, P, N, P])
        block(b, s, r, ["Year", "Revenue", "Net profit"], [[y] + [f"=SUMIFS(Revenue[{c}],Revenue[Year],A{r + 2 + i})" for c in ("Revenue", "Net Profit")] for i, y in enumerate((2024, 2025))] + [["Growth", f"=B{r + 3}/B{r + 2}-1", f"=C{r + 3}/C{r + 2}-1"]], ["0", N, N]); [b.put(s, r + 3, c, f"={col(c)}{r + 3}/{col(c)}{r + 2}-1", num_format=P) for c in (1, 2)]
    v["rev"] = dataset("business-revenue", "Business revenue analysis", "Revenue", ["Month", "Business Unit", "Revenue", "Cost of Sales", "Operating Cost", "Target"], rev, {"Month": "mmm yyyy", **{k: N for k in ("Revenue", "Cost of Sales", "Operating Cost", "Target")}}, [12, 15, 14, 14, 15, 14],
        [("Unit 1", "Add gross profit (revenue − cost of sales) and net profit (gross profit − operating cost)."), ("Unit 2", "Add the net margin, and the difference between revenue and target in per cent."), ("Unit 2", "Which unit has the highest net margin? Which one brings the most profit in rupees?"), ("Unit 3", "What-if: what is the net profit of 2025 if operating cost rises by 10%?"), ("Unit 4", "Build a one-page dashboard with revenue, profit and target.")],
        [("Gross Profit", "=[@Revenue]-[@Cost of Sales]", N), ("Net Profit", "=[@Gross Profit]-[@Operating Cost]", N), ("Net Margin", "=[@Net Profit]/[@Revenue]", P), ("Year", "=YEAR([@Month])", "0")], s_rev)

    # The same numbers worked out here in Python, to check the workbooks and to fill {{…}} in the lesson text.
    eq = lambda a, b, what: (_ for _ in ()).throw(SystemExit(f"{what}: workbook {a}, Python {b}")) if abs(float(a) - float(b)) > .01 else None
    g = lambda k, cell, sh="Summary": v[k].get((sh, int(re.sub(r"\D", "", cell)) - 1, openpyxl.utils.column_index_from_string(re.sub(r"\d", "", cell)) - 1), 0)
    tot = [sum(m[3:8]) for m in marks]; gross = net = 0; pnet = []
    for e in pay: eb = e[5] * e[6] / 30; gr = eb * 1.52 + e[5] / 30 / 8 * 2 * e[7]; gross += gr; net += gr - eb * .12 - 200; pnet.append(gr - eb * .12 - 200)
    ns = [x[7] * x[8] * (1 - x[9]) for x in sales]; by = lambda k, val: {a: sum(y for x, y in zip(k, val) if x == a) for a in dict.fromkeys(k)}; top = lambda d: max(d, key=d.get)
    nrev = sum(x[2] - x[3] - x[4] for x in rev); y1, y2 = (sum(x[2] for x in rev if x[0].year == y) for y in (2024, 2025)); roas = {c: sum(x[7] for x in mkt if x[1] == c) / sum(x[6] for x in mkt if x[1] == c) for c in CHN}; sub = {s: sum(m[3 + i] for m in marks) / 60 for i, s in enumerate(SUBJ)}
    eq(g("marks", "B6"), sum(tot) / 60 / 500, "marks average"); eq(g("marks", "B4"), 60, "students"); eq(g("pay", "C9"), gross, "gross"); eq(g("pay", "E9"), net, "net"); eq(g("sales", "B3"), sum(ns), "net sales"); eq(g("sales", "B4"), 500, "orders"); eq(g("rev", "D8"), nrev, "net profit"); eq(g("cust", "B4"), 200, "customers"); eq(g("cust", "B5"), 12, "duplicates")
    eq(g("fin", "B5"), sum(x[6] * (1 if x[3] == "Income" else -1) for x in fin), "surplus"); eq(g("stock", "B3"), sum((x[4] + x[5] - x[6]) * x[8] for x in stock), "stock value"); [eq(g("mkt", f"E{4 + i}"), roas[c], c) for i, c in enumerate(CHN)]
    s, u = "1.8 Invoice", "u1"
    for sh, cell, want in [("2.2 References", "C13", 1800), ("2.3 Maths", "J3", 10400), ("2.3 Maths", "J4", 1800), ("2.3 Maths", "J5", 10840), ("2.4 Statistics", "I3", 413 / 6), ("2.4 Statistics", "I7", 75.5), ("2.4 Statistics", "I11", 6), ("2.7 Dates", "B16", 21), ("2.7 Dates", "B19", 8.5), ("2.8 Lookup", "L4", 5), ("2.9 VLOOKUP", "N3", 1350), ("2.9 VLOOKUP", "H13", 80), ("2.11 INDEX MATCH", "O4", 1800), ("2.11 INDEX MATCH", "O6", 310), ("2.13 Nested", "I2", 65.5), ("2.13 Nested", "I5", 1)]: eq(g("u2", cell, sh), want, f"{sh} {cell}")
    for sh, cell, want in [("3.1 Quality", "I10", 12350), ("3.1 Quality", "I9", 2), ("3.2 Sort Filter", "I4", 218000), ("3.3 Duplicates", "B13", 6), ("3.6 Replace", "E2", 6), ("3.8 Formatting", "H2", 5), ("3.8 Formatting", "H3", 2), ("3.9 Missing", "G4", 8500 / 7), ("3.9 Missing", "G5", 8500 / 6), ("3.10 Cleaning", "B12", 6150), ("3.11 What-if", "H12", 31000), ("3.12 Goal Seek", "B12", 360), ("3.12 Goal Seek", "B14", 136), ("3.13 Scenarios", "B16", -2800), ("3.13 Scenarios", "D16", 19200)]: eq(g("u3", cell, sh), want, f"{sh} {cell}")
    if any(isinstance(x, str) and x.startswith("#") for x in v["u3"].values()): raise SystemExit("formula error in unit 3")
    wrong = sum(m[1] != " ".join(m[1].split()).title() for m in messy); eq(g("cust", "B6"), wrong, "names"); eq(g("cust", "B7"), sum(c[2] == "" for c in clean), "emails"); live = by([c[4] for c in clean], [1] * len(clean))
    if any(isinstance(x, str) and x.startswith("#") for x in v["u4"].values()): raise SystemExit("formula error in unit 4")
    part = lambda f, val=None: sum(y for x, y in zip(sales, val or ns) if f(x))
    for sh, cell, want in [("Check", "D3", part(lambda x: x[2] == "East")), ("Check", "E5", part(lambda x: x[2] == "South") / 181), ("Check", "D13", part(lambda x: x[5] == "Computers")), ("Check", "D23", 2283577.5), ("Check", "C59", part(lambda x: x[1].month > 9)), ("Check", "E59", part(lambda x: x[1].month > 9) / part(lambda x: 6 < x[1].month < 10) - 1), ("Check", "C66", part(lambda x: x[2] == "South" and x[5] == "Computers")), ("Check", "C72", sum(y < 50000 for y in ns)), ("Check", "D83", part(lambda x: x[2] == "North") / 3200000), ("Calc", "K2", sum(ns)), ("Calc", "B11", part(lambda x: x[1].month == 10)), ("4.1 Small", "I4", 10400)]: eq(g("u4", cell, sh), want, f"{sh} {cell}")
    odd = [c for c, x in v["u2"].items() if x == "#NAME?" and c[0] not in ("2.10 XLOOKUP", "2.12 Arrays", "2.13 Nested")]
    if odd: raise SystemExit(f"unknown names in unit 2: {odd}")
    for sh, cell, want in [("1.1 Explore", "D7", 8850), (s, "D6", 19450), (s, "D10", 20655.9), ("1.9 Functions", "E2", 685), ("1.9 Functions", "E3", 685 / 9), ("1.9 Functions", "E8", 1), ("1.9 Functions", "E9", 76.1), ("1.10 References", "C7", 115.2), ("1.10 References", "B8", 5090), ("1.10 References", "D14", 6000), ("1.11 Quarter", "B2", 365000), ("1.11 Quarter", "B7", 1386000), ("1.11 Quarter", "C2", 365000 / 3), ("1.11 Quarter", "D2", .125), ("1.12 Table", "H2", 22365), ("1.2 Navigate", "I3", 201)] + [("1.7 Maths", f"B{i + 2}", x) for i, x in enumerate([20, 30, 10, 10, 9, 16, 9, -9, 50.1, 55])]: eq(g(u, cell, sh), want, f"{sh} {cell}")
    F6 = files6.facts(SALES12); num = lambda k: float(F6["u6." + k].replace(",", ""))  # Unit 6: LibreOffice against Python
    for sh, r, c, k in [("6.1 Loan", 4, 1, "emi"), ("6.1 Loan", 1, 7, "interest"), ("6.1 Loan", 7, 4, "b1"), ("6.4 Shop", 0, 5, "shop"), ("6.6 Orders", 5, 6, "orders"), ("6.10 Analytics", 5, 7, "beu"), ("6.10 Analytics", 6, 7, "be60"), ("6.10 Analytics", 14, 10, "fc"), ("6.10 Analytics", 15, 10, "slope"), ("6.10 Analytics", 12, 11, "ma"), ("6.13 Result", 5, 1, "exptotal"), ("6.13 Result", 5, 2, "expn"), ("6.11 Test task", 1, 8, "t.Total"), ("6.11 Test task", 2, 8, "t.Asha"), ("6.11 Test task", 3, 8, "t.South"), ("6.11 Test task", 4, 8, "t.Second"), ("6.11 Test task", 6, 8, "t.Above")]: assert abs(v["u6"][(sh, r, c)] - num(k)) < .06, (sh, k, v["u6"][(sh, r, c)])
    assert v["u6"][("6.1 Loan", 2, 7)] == v["u6"][("6.1 Loan", 3, 7)] == "OK" and v["u6"][("6.11 Test task", 5, 8)] == F6["u6.t.Best"] and [v["u6"][("6.10 Analytics", i, 4)] for i in range(1, 11)] == list("AAABBBCCCC")
    bad = [(k, c, x) for k, d in v.items() if k != "u2" for c, x in d.items() if isinstance(x, str) and x.startswith("#") and (k, c) != ("u5", ("5.4 Errors", 8, 1))]  # that one is there on purpose, for lesson 5.4
    if bad: raise SystemExit(f"formula errors: {bad[:5]}")
    f = lambda x: f"{x:,.0f}"
    return {**files5.facts(), **files6.facts(SALES12), "marks.n": "60", "marks.avgpct": f"{sum(tot) / 300:.1f}", "marks.fail": str(sum(min(m[3:8]) < 35 for m in marks)), "marks.weak": min(sub, key=sub.get), "pay.n": "50", "pay.gross": f"{gross:,.2f}", "pay.net": f"{net:,.2f}", "pay.top": top(by([e[2] for e in pay], pnet)), "pay.long": str(sum(e[4] < D(2020, 1, 1) for e in pay)), "pay.e1010": f"{next(n for e, n in zip(pay, pnet) if e[0] == 'E1010'):,.2f}", "sales.n": "500", "sales.net": f(sum(ns)), "sales.region": top(by([x[2] for x in sales], ns)), "sales.month": D(2025, top(by([x[1].month for x in sales], ns)), 1).strftime("%B"), "rev.net": f(nrev), "rev.growth": f"{(y2 / y1 - 1) * 100:.1f}", "mkt.best": max(roas, key=roas.get), "mkt.rows": "\n".join("| {} | {} | {} | {} | {} |".format(c, *(f"{sum(x[k] for x in mkt if x[1] == c):,.0f}" for k in (6, 7, 5)), f"{roas[c]:.2f}") for c in CHN), "cust.raw": str(len(messy)), "cust.n": str(len(clean)), "cust.dup": str(len(messy) - len(clean)), "cust.names": str(wrong), "cust.noemail": str(sum(c[2] == "" for c in clean)), "cust.hyd": str(live["Hyderabad"]), "cust.mum": str(live["Mumbai"]), "cust.online": str(sum(c[6] == "Online" for c in clean))}, roas, by([x[2] for x in sales], ns), by([x[1].month for x in sales], ns)
if __name__ == "__main__": print(build())
