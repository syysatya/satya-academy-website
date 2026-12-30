# The course dataset "Godavari Retail": invented sales of an invented shop chain, the same on every run (fixed random seed).
#   -> public/course-files/power-bi/godavari-retail.xlsx (star schema), orders-messy.csv and budget-wide.csv (Power Query lab)
import csv, datetime as dt, io, os, random, zipfile
import xlsxwriter
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/course-files/power-bi")
r = random.Random(2027)
D0, D1 = dt.date(2024, 1, 1), dt.date(2025, 12, 31)
PRODUCTS = [("P%02d" % (i + 1), *p) for i, p in enumerate([
 ("Laptop 14", "Electronics", 52000, 43200), ("Tablet 10", "Electronics", 21000, 16900), ("Monitor 24", "Electronics", 11500, 8900), ("Headphones", "Electronics", 2400, 1450), ("Webcam", "Electronics", 1900, 1150), ("Keyboard", "Electronics", 1250, 760),
 ("Office Desk", "Furniture", 14500, 10100), ("Office Chair", "Furniture", 7800, 5200), ("Bookshelf", "Furniture", 6200, 4300), ("Filing Cabinet", "Furniture", 8900, 6500), ("Desk Lamp", "Furniture", 1350, 780),
 ("Air Cooler", "Appliances", 8600, 6700), ("Microwave", "Appliances", 9400, 7500), ("Mixer Grinder", "Appliances", 3900, 2800), ("Water Purifier", "Appliances", 12800, 9700), ("Table Fan", "Appliances", 1800, 1250),
 ("Notebook Pack", "Stationery", 420, 230), ("Pen Set", "Stationery", 260, 130), ("Printer Paper", "Stationery", 310, 215), ("Whiteboard", "Stationery", 2100, 1380)])]
STORES = [(1, "Vijayawada Central", "Vijayawada", "South"), (2, "Chennai Mount", "Chennai", "South"), (3, "Bengaluru East", "Bengaluru", "South"), (4, "Delhi Plaza", "Delhi", "North"), (5, "Lucknow Main", "Lucknow", "North"), (6, "Mumbai Harbour", "Mumbai", "West"), (7, "Pune Station", "Pune", "West"), (8, "Kolkata Lake", "Kolkata", "East")]
STORE_W = [16, 14, 17, 15, 7, 15, 9, 8]
SEGMENTS = ["Consumer", "Corporate", "Small Business"]
FIRST = "Aarav Diya Vihaan Ananya Arjun Ishita Kabir Meera Rohan Sneha Karthik Lakshmi Nikhil Pooja Rahul".split(); LAST = "Rao Sharma Iyer Khan Reddy Das Patel Nair Singh Joseph".split()
CUSTOMERS = [(1001 + i, f"{FIRST[i % 15]} {LAST[(i // 15 + i) % 10]}", r.choices(SEGMENTS, [55, 20, 25])[0]) for i in range(150)]
def active(c):  # 6 customers never buy, 12 stop after 2024, 18 start in 2025
    i = c - 1001; return (None if i % 25 == 7 else (D0, dt.date(2024, 12, 31)) if i % 12 == 5 else (dt.date(2025, 1, 1) + dt.timedelta(i * 2), D1) if i % 8 == 3 else (D0, D1))
SPAN = {c[0]: active(c[0]) for c in CUSTOMERS}; WEIGHT = {c[0]: r.choice([1, 1, 2, 3, 5]) for c in CUSTOMERS}
SEASON = [1, .9, 1, 1.05, 1.1, .95, .9, 1, 1.05, 1.45, 1.35, 1.2]
def sales():
    out = []; order = 50000; line = 0; d = D0
    while d <= D1:
        for _ in range(max(0, round(r.gauss(3.4 * SEASON[d.month - 1] * (1.16 if d.year == 2025 else 1), 1.4)))):
            order += 1; pool = [c for c, s in SPAN.items() if s and s[0] <= d <= s[1]]
            cust = r.choices(pool, [WEIGHT[c] for c in pool])[0]; store = r.choices(STORES, STORE_W)[0][0]; days = r.choices([1, 2, 3, 4, 5, 6, 7, 9], [10, 20, 25, 18, 12, 7, 5, 3])[0]; ship = d + dt.timedelta(days)
            for p in r.sample(PRODUCTS, r.choices([1, 2, 3, 4], [35, 35, 20, 10])[0]):
                line += 1; cheap = p[3] < 3000; q = r.choices([1, 2, 3, 5, 8, 10], [25, 25, 20, 15, 10, 5] if cheap else [60, 25, 8, 5, 2, 0])[0]
                price = p[3] if d.year == 2024 else round(p[3] * 1.04 / 10) * 10; cost = p[4] if d.year == 2024 else round(p[4] * 1.05)
                out.append(dict(line=line, order=order, date=d, ship=ship if ship <= D1 else None, cust=cust, prod=p[0], store=store, qty=q, price=price, disc=r.choices([0, 5, 10, 15, 20], [55, 15, 15, 10, 5])[0], cost=cost))
        d += dt.timedelta(1)
    P = {p[0]: p for p in PRODUCTS}; T = {s[0]: s for s in STORES}; C = {c[0]: c for c in CUSTOMERS}
    for s in out: s.update(net=s["qty"] * s["price"] * (100 - s["disc"]) / 100, costs=s["qty"] * s["cost"], product=P[s["prod"]][1], cat=P[s["prod"]][2], list=P[s["prod"]][3], storename=T[s["store"]][1], region=T[s["store"]][3], seg=C[s["cust"]][2], y=s["date"].year, m=s["date"].month, q=(s["date"].month + 2) // 3)
    return out
SALES = sales()
def targets():  # monthly target of each region: last year's month (or this year's, in 2024) with a stretch, rounded to 1,000
    out = []
    for y in (2024, 2025):
        for m in range(1, 13):
            for g in ("East", "North", "South", "West"):
                base = sum(s["net"] for s in SALES if s["region"] == g and s["m"] == m and s["y"] == 2024); out.append((dt.date(y, m, 1), g, round(max(base, 90000) * (1.02 if y == 2024 else 1.12) / 1000) * 1000))
    return out
TARGETS = targets()
CITIES = ["Vijayawada", "Chennai", "Bengaluru", "Hyderabad", "Kochi"]
def messy():
    rows = []
    for i in range(240):
        d = dt.date(2025, 1, 1) + dt.timedelta(r.randrange(181)); p = r.choice(PRODUCTS); q = r.randint(1, 6); code = p[0] if i % 30 != 11 else "X%02d" % (i % 90 // 10)
        rows.append(dict(no=9001 + i, date=d, city=r.choice(CITIES), code=code, qty=q, amount=None if i % 48 == 20 else q * p[3]))
    return rows
MESSY = messy(); MESSY_DUP = [MESSY[i] for i in (14, 52, 97, 133, 171, 208)]
BUDGET = [(g, [r.randrange(20, 90) * 5000 for _ in range(12)]) for g in ("East", "North", "South", "West")]
MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
def build():
    os.makedirs(OUT, exist_ok=True)
    wb = xlsxwriter.Workbook(os.path.join(OUT, "godavari-retail.xlsx")); wb.set_properties({"created": dt.datetime(2026, 12, 30), "title": "Godavari Retail (invented data)"}); day = wb.add_format({"num_format": "yyyy-mm-dd"}); pc = wb.add_format({"num_format": "0%"})
    def sheet(name, heads, rows, dates=(), percent=()):
        ws = wb.add_worksheet(name); ws.freeze_panes(1, 0); ws.add_table(0, 0, len(rows), len(heads) - 1, {"name": name, "columns": [{"header": h} for h in heads], "style": "Table Style Light 9"}); ws.set_column(0, len(heads) - 1, 15)
        for i, row in enumerate(rows, 1):
            for j, v in enumerate(row):
                if v is None: continue
                if j in dates: ws.write_datetime(i, j, dt.datetime.combine(v, dt.time()), day)
                elif j in percent: ws.write_number(i, j, v, pc)
                else: ws.write(i, j, v)
    sheet("Sales", ["LineID", "OrderID", "OrderDate", "ShipDate", "CustomerID", "ProductID", "StoreID", "Quantity", "UnitPrice", "Discount", "UnitCost"], [(s["line"], s["order"], s["date"], s["ship"], s["cust"], s["prod"], s["store"], s["qty"], s["price"], s["disc"] / 100, s["cost"]) for s in SALES], (2, 3), (9,))
    sheet("Products", ["ProductID", "Product", "Category", "ListPrice", "StandardCost"], PRODUCTS); sheet("Stores", ["StoreID", "Store", "City", "Region"], STORES); sheet("Customers", ["CustomerID", "Customer", "Segment"], CUSTOMERS)
    days = [D0 + dt.timedelta(i) for i in range((D1 - D0).days + 1)]
    sheet("Date", ["Date", "Year", "Quarter", "MonthNo", "Month", "YearMonth", "Weekday"], [(d, d.year, f"Q{(d.month + 2) // 3}", d.month, MON[d.month - 1], d.year * 100 + d.month, d.strftime("%a")) for d in days], (0,))
    sheet("Targets", ["MonthStart", "Region", "Target"], TARGETS, (0,)); sheet("Metric", ["Metric", "Sort"], [("Sales", 1), ("Profit", 2), ("Orders", 3)]); sheet("Increase", ["Percent"], [(i,) for i in range(0, 21)]); sheet("TopChoice", ["N"], [(3,), (5,), (10,)])
    wb.close()
    q = random.Random(5); f = io.StringIO(); w = csv.writer(f, lineterminator="\r\n")
    for row in (["Godavari Retail - online orders"], ["Exported 01/07/2025"], [""], ["Order No", "Order Date", "City", "Product Code", "Qty", "Amount"]): w.writerow(row)
    for i, m in enumerate(MESSY + MESSY_DUP):
        c = m["city"] if i >= 240 else q.choice([m["city"], m["city"].upper(), "  " + m["city"], m["city"].lower() + " "])
        w.writerow([m["no"], m["date"].strftime("%d/%m/%Y"), c, m["code"], m["qty"], "N/A" if m["amount"] is None else m["amount"]])
    open(os.path.join(OUT, "orders-messy.csv"), "w", encoding="utf8", newline="").write(f.getvalue())
    f = io.StringIO(); w = csv.writer(f, lineterminator="\r\n"); w.writerow(["Region"] + MON); [w.writerow([g] + v) for g, v in BUDGET]; open(os.path.join(OUT, "budget-wide.csv"), "w", encoding="utf8", newline="").write(f.getvalue())
if __name__ == "__main__": build(); print(len(SALES), "sales lines", round(sum(s["net"] for s in SALES)))
