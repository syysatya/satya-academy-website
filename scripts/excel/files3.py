# The Unit 3 practice workbook: one sheet for each lesson. Used by files.py; the numbers in unit-3*.md come from here.
import datetime as dt
D = dt.date
ORDERS = [["Q01", D(2026, 4, 1), "Hyderabad", 3, 1500], ["Q02", D(2026, 4, 2), "Chennai", 2, 900], ["Q03", "03.04.2026", "Chennai", 1, 450], ["Q04", D(2026, 4, 4), "hyderabad", 5, "2,500 "], ["Q05", D(2026, 4, 5), None, 4, 2000], ["Q06", D(2026, 4, 6), "Pune", -2, 1000], ["Q07", D(2026, 4, 6), "Pune", 2, 1000], ["Q07", D(2026, 4, 7), "Chennai", 6, 3000], ["Q09", D(2062, 4, 8), "Hyderabad", 1, 500], ["Q10", D(2026, 4, 9), "Pune", 40, 2000]]
STAFF = [("Anitha", "Sales", "Hyderabad", D(2021, 6, 14), 32000), ("Bhavesh", "IT", "Pune", D(2019, 2, 1), 58000), ("Charan", "Sales", "Chennai", D(2023, 9, 18), 27000), ("Divya", "HR", "Hyderabad", D(2020, 11, 5), 41000), ("Eswar", "IT", "Hyderabad", D(2022, 3, 21), 52000), ("Fathima", "Sales", "Pune", D(2018, 7, 30), 45000), ("Ganesh", "HR", "Chennai", D(2024, 1, 8), 29000), ("Harika", "IT", "Chennai", D(2021, 12, 13), 61000), ("Imran", "Sales", "Hyderabad", D(2022, 8, 22), 35000), ("Jyothi", "Finance", "Pune", D(2017, 5, 15), 64000), ("Kiran", "Finance", "Hyderabad", D(2023, 4, 3), 38000), ("Lavanya", "IT", "Pune", D(2024, 6, 10), 47000)]
CUST = [("ravi@example.com", "Ravi Kumar", "Hyderabad", D(2026, 1, 10)), ("priya@example.com", "Priya Nair", "Chennai", D(2026, 1, 14)), ("ravi@example.com", "Ravi Kumar", "Hyderabad", D(2026, 1, 10)), ("arjun@example.com", "Arjun Das", "Pune", D(2026, 1, 20)), ("priya@example.com", "Priya Nair", "Chennai", D(2026, 2, 22)), ("meera@example.com", "Meera Shah", "Mumbai", D(2026, 1, 25)), ("arjun@example.com ", "Arjun Das", "Pune", D(2026, 1, 20)), ("MEERA@EXAMPLE.COM", "Meera Shah", "Mumbai", D(2026, 1, 25)), ("kavya@example.com", "Kavya Rao", "Hyderabad", D(2026, 2, 2)), ("ravi.k@example.com", "Ravi Kumar", "Hyderabad", D(2026, 2, 5))]
LINES = [("0045", "Ravi Kumar", "Hyderabad", D(2026, 4, 3), 1200), ("0046", "Priya Nair", "Chennai", D(2026, 4, 15), 900), ("0101", "Arjun Das", "Pune", D(2026, 5, 7), 1500), ("0102", "Meera Shah", "Mumbai", D(2026, 5, 28), 800), ("0117", "Kavya Rao", "Hyderabad", D(2026, 6, 11), 650)]
FLASH = [("Kumar, Ravi", "0000012345"), ("Nair, Priya", "0000023456"), ("Das, Arjun", "0000034567"), ("Shah, Meera", "0000045678"), ("Rao, Kavya", "0000056789")]
CITY = ["Hyd", "Hyderabad", "hyderabad", "Bombay", "Chennai", "Hyd.", "HYD", "Mumbai", "Madras", "Hyderabad", "Mumbai", "Chennai"]
FIX = [("Hyd", "Hyderabad"), ("Hyderabad", "Hyderabad"), ("Pune", "Pune"), ("Bombay", "Mumbai"), ("Mumbai", "Mumbai"), ("Chennai", "Chennai")]
SALE = [("Anitha", 100, 112), ("Bhavesh", 100, 87), ("Charan", 120, 120), ("Divya", 90, 61), ("Eswar", 110, 134), ("Fathima", 100, 95), ("Ganesh", 80, 78), ("Harika", 120, 70)]
GAPS = [1200, None, 1500, 0, 1350, "n/a", 1600, 1450, None, 1400]
MESS = [("C01", "  ravi   KUMAR", "Hyd", D(2026, 3, 2), "1,200"), ("C02", "Priya Nair", "Chennai", D(2026, 3, 4), 900), ("C03", "arjun das ", "PUNE", "05-03-2026", 1500), ("C02", "Priya Nair", "Chennai", D(2026, 3, 4), 900), ("C04", "MEERA SHAH", "Bombay", D(2026, 3, 9), "₹ 800"), ("C05", "Kavya Rao", None, D(2026, 3, 11), 650), ("C06", "Imran Khan", "hyderabad ", D(2026, 3, 12), 1100), ("C07", "Sahana  Iyer", "Chennai", D(2026, 3, 15), None)]
LISTS = {"Stationery": ["Notebook", "Pen", "Marker"], "Electronics": ["Calculator", "Headset", "Desk lamp"]}

def unit3(solved, NAVY):
    def make(b):
        num, H = "#,##0", lambda ws, r, c, *n: b.head(ws, r, c, n)
        def ans(ws, r, c, rows):
            H(ws, r, c, "Question", "Formula", "Result")
            for i, q in enumerate(rows):
                b.put(ws, r + 1 + i, c, q[0], text_wrap=True)
                if solved: ws.write_string(r + 1 + i, c + 1, q[1], b.fmt(font_color="#0F47A1")); b.put(ws, r + 1 + i, c + 2, q[1], num_format=q[2] if len(q) > 2 else "General")
        def model(ws, price=120, units=500, var=70, fixed=18000, filled=True):
            b.rows(ws, 0, 0, [["Price for one cup", price], ["Cups a month", units], ["Cost of one cup", var], ["Fixed cost a month", fixed]], num_format=num)
            b.rows(ws, 5, 0, [["Revenue", "=B1*B2"], ["Total cost", "=B3*B2+B4"], ["Profit", "=B6-B7"]], num_format=num, bold=True); [b.put(ws, r, 1, x, num_format=num, bg_color="#FFF4D6") for r, x in enumerate([price, units, var, fixed])]
        ws = b.sheet("Start", [24, 80]); b.put(ws, 0, 0, "Satya Academy · Microsoft Excel, Unit 3 " + ("solutions" if solved else "practice"), bold=True, font_size=15, font_color=NAVY)
        b.rows(ws, 2, 0, [["How to use this file", "Each sheet belongs to the lesson with the same number. Open the lesson, and follow its steps here."], ["Solutions" if not solved else "Try it first", "They are in a separate file: unit-3-solutions.xlsx. Try each exercise on your own first." if not solved else "Yellow cells are inputs. Click a result to see its formula."], ["Mistakes in the data", "They are there on purpose. Finding them is the exercise."], ["Data", "All names, companies and numbers are invented. The phone numbers are not real."]], text_wrap=True, valign="top")

        ws = b.sheet("3.1 Quality", [9, 13, 13, 8, 10, 3, 44, 46, 12]); H(ws, 0, 0, "Order", "Date", "City", "Qty", "Amount"); b.rows(ws, 1, 0, ORDERS)
        ans(ws, 0, 6, [("Filled cells in Amount", "=COUNTA(E2:E11)"), ("Numbers in Amount", "=COUNT(E2:E11)"), ("Real dates in Date", "=COUNT(B2:B11)"), ("Empty cells in City", "=COUNTBLANK(C2:C11)"), ("Quantities of 0 or less", '=COUNTIF(D2:D11,"<=0")'), ("Latest date", "=MAX(B2:B11)", "dd-mmm-yyyy"), ("Largest quantity", "=MAX(D2:D11)"), ("Rows whose order number is there more than once", "=SUMPRODUCT(--(COUNTIF(A2:A11,A2:A11)>1))"), ("Sum of Amount, as it is", "=SUM(E2:E11)", num)])

        ws = b.sheet("3.2 Sort Filter", [12, 11, 13, 13, 10, 3, 34, 30, 12]); H(ws, 0, 0, "Name", "Department", "City", "Joined", "Salary"); b.rows(ws, 1, 0, STAFF)
        ans(ws, 0, 6, [("Total of all salaries", "=SUM(E2:E13)", num), ("Total for Sales", '=SUMIFS(E2:E13,B2:B13,"Sales")', num), ("Total for IT", '=SUMIFS(E2:E13,B2:B13,"IT")', num), ("Total of the visible rows", "=SUBTOTAL(109,E2:E13)", num)])

        ws = b.sheet("3.3 Duplicates", [24, 14, 13, 13, 12, 12]); H(ws, 0, 0, "Email", "Name", "City", "Last order"); b.rows(ws, 1, 0, CUST)
        if solved: H(ws, 0, 4, "Clean email", "Which time?"); [b.rows(ws, r - 1, 4, [[f"=LOWER(TRIM(A{r}))", f"=COUNTIF($E$2:E{r},E{r})"]]) for r in range(2, 12)]; ws.set_column(4, 4, 24); b.rows(ws, 12, 0, [["Different customers", '=COUNTIF(F2:F11,1)']])

        ws = b.sheet("3.4 Columns", [48, 3, 9, 14, 13, 13, 10]); H(ws, 0, 0, "One line from another program"); b.rows(ws, 1, 0, [[f"{c},{n},{t},{d:%d/%m/%Y},{a}"] for c, n, t, d, a in LINES])
        if solved: H(ws, 0, 2, "Code", "Name", "City", "Date", "Amount"); b.rows(ws, 1, 2, LINES)

        ws = b.sheet("3.5 Flash Fill", [18, 14, 16, 10, 16, 26]); H(ws, 0, 0, "Name", "Phone", "First and last", "Initials", "Phone, split", "Email"); [ws.write_string(i + 1, j, x) for i, p in enumerate(FLASH) for j, x in enumerate(p)]
        if solved: b.rows(ws, 1, 2, [[f"{f} {l}", f"{f[0]}.{l[0]}.", f"{p[:5]}-{p[5:]}", f"{f}.{l}@example.com".lower()] for (l, f), p in ((n.split(", "), p) for n, p in FLASH)])

        ws = b.sheet("3.6 Replace", [14, 14, 3, 14, 10]); H(ws, 0, 0, "City"); b.rows(ws, 1, 0, [[c] for c in CITY]); H(ws, 0, 3, "City", "Count"); b.rows(ws, 1, 3, [["Hyderabad"], ["Mumbai"], ["Chennai"]])
        full = {"hyd": "Hyderabad", "hyd.": "Hyderabad", "hyderabad": "Hyderabad", "bombay": "Mumbai", "madras": "Chennai"}
        if solved: H(ws, 0, 1, "Corrected"); b.rows(ws, 1, 1, [[full.get(c.lower(), c)] for c in CITY]); b.rows(ws, 1, 4, [[f"=COUNTIF($B$2:$B$13,D{r})"] for r in (2, 3, 4)])

        ws = b.sheet("3.7 Validation", [13, 13, 13, 8, 10, 12, 3, 13, 13]); H(ws, 0, 0, "Date", "Category", "Product", "Qty", "Discount", "Code"); H(ws, 0, 7, *LISTS); b.rows(ws, 1, 7, [list(x) for x in zip(*LISTS.values())])
        if solved:
            for n, c in zip(LISTS, "HI"): b.wb.define_name(n, f"='3.7 Validation'!${c}$2:${c}$4")
            box = lambda t, m: {"error_title": t, "error_message": m, "error_type": "stop"}
            ws.data_validation("A2:A21", {"validate": "date", "criteria": "between", "minimum": D(2026, 1, 1), "maximum": D(2026, 12, 31), "input_title": "Date", "input_message": "A date in 2026", **box("Wrong date", "Type a date in 2026, such as 15-Apr-2026.")})
            ws.data_validation("B2:B21", {"validate": "list", "source": "=$H$1:$I$1", **box("Unknown category", "Choose one from the list.")}); ws.data_validation("C2:C21", {"validate": "list", "source": "=INDIRECT($B2)", **box("Unknown product", "Choose a category first, then a product from the list.")})
            ws.data_validation("D2:D21", {"validate": "integer", "criteria": "between", "minimum": 1, "maximum": 100, **box("Wrong quantity", "Type a whole number from 1 to 100.")}); ws.data_validation("E2:E21", {"validate": "decimal", "criteria": "between", "minimum": 0, "maximum": .2, **box("Too much", "The discount can be 0% to 20%.")}); ws.data_validation("F2:F21", {"validate": "custom", "value": "=AND(LEN($F2)=6,COUNTIF($F$2:$F$21,$F2)=1)", **box("Wrong code", "The code needs 6 characters and may be used only once.")})
            b.rows(ws, 1, 0, [[D(2026, 4, 15), "Stationery", "Pen", 20]]); b.put(ws, 1, 4, .05, num_format="0%"); b.put(ws, 1, 5, "AB1001"); [b.put(ws, r, 4, "", num_format="0%") for r in range(2, 21)]; [b.put(ws, r, 0, "", num_format="dd-mmm-yyyy") for r in range(2, 21)]

        ws = b.sheet("3.8 Formatting", [12, 9, 9, 11, 3, 36, 34, 10]); H(ws, 0, 0, "Name", "Target", "Sales", "Reached"); b.rows(ws, 1, 0, SALE); b.rows(ws, 1, 3, [[f"=C{r}/B{r}"] for r in range(2, 10)], num_format="0%")
        ans(ws, 0, 5, [("People below their target", '=COUNTIF(D2:D9,"<1")'), ("People below 75%", '=COUNTIF(D2:D9,"<0.75")')])
        if solved: ws.conditional_format("A2:D9", {"type": "formula", "criteria": "=$D2<75%", "format": b.fmt(bg_color="#FBE3D9", font_color="#9A3412"), "stop_if_true": True}); ws.conditional_format("A2:D9", {"type": "formula", "criteria": "=$D2>=100%", "format": b.fmt(bg_color="#D9F0E3", font_color="#14532D")}); ws.conditional_format("C2:C9", {"type": "data_bar", "bar_color": "#8DB4F0", "bar_solid": True})

        ws = b.sheet("3.9 Missing", [13, 10, 14, 3, 44, 34, 12]); H(ws, 0, 0, "Date", "Sales"); b.rows(ws, 1, 0, [[D(2026, 4, 1 + i), x] for i, x in enumerate(GAPS)])
        ans(ws, 0, 4, [("Days with a number", "=COUNT(B2:B11)"), ("Days without a number", "=ROWS(B2:B11)-COUNT(B2:B11)"), ("Average of the numbers, with the 0", "=AVERAGE(B2:B11)", "0.00"), ("Average of the days with sales", '=AVERAGEIF(B2:B11,">0")', "0.00"), ("Average if every gap counts as 0", "=SUM(B2:B11)/ROWS(B2:B11)", "0.00")])
        if solved: H(ws, 0, 2, "Status"); b.rows(ws, 1, 2, [[f'=IF(ISNUMBER(B{r}),IF(B{r}=0,"Closed","OK"),"Missing")'] for r in range(2, 12)])

        ws = b.sheet("3.10 Cleaning", [8, 18, 13, 13, 10, 3, 14, 13, 3, 14, 14, 13, 10, 10]); H(ws, 0, 0, "ID", "Name", "City", "Joined", "Amount"); b.rows(ws, 1, 0, MESS); H(ws, 0, 6, "Written as", "Correct"); b.rows(ws, 1, 6, FIX)
        if solved:
            H(ws, 0, 9, "Name", "City", "Joined", "Amount", "Which time?")
            for r in range(2, 10): b.put(ws, r - 1, 9, f"=PROPER(TRIM(B{r}))"); b.put(ws, r - 1, 10, f'=IF(TRIM(C{r})="","Unknown",IFERROR(VLOOKUP(TRIM(C{r}),$G$2:$H$7,2,FALSE),"CHECK"))'); b.put(ws, r - 1, 11, f"=IF(ISNUMBER(D{r}),D{r},DATE(RIGHT(D{r},4),MID(D{r},4,2),LEFT(D{r},2)))", num_format="dd-mmm-yyyy"); b.put(ws, r - 1, 12, f'=IF(E{r}="","",VALUE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(E{r},"₹","")," ",""),",","")))', num_format=num); b.put(ws, r - 1, 13, f"=COUNTIF($A$2:A{r},A{r})")
            b.rows(ws, 10, 0, [["Raw", "=SUM(E2:E9)"], ["Clean", "=SUMIFS(M2:M9,N2:N9,1)"], ["Rows", "=COUNTIF(N2:N9,1)"]], num_format=num)

        ws = b.sheet("3.11 What-if", [22, 12, 3, 12, 11, 11, 11, 11]); model(ws); b.put(ws, 0, 3, "Price"); b.put(ws, 0, 4, "Profit"); b.rows(ws, 1, 3, [[p] for p in (110, 120, 130, 140)]); b.put(ws, 7, 3, "Price, cups"); b.rows(ws, 7, 4, [[400, 500, 600, 700]]); b.rows(ws, 8, 3, [[p] for p in (110, 120, 130, 140)])
        if solved: b.rows(ws, 1, 4, [[f"=(D{r}-$B$3)*$B$2-$B$4"] for r in range(2, 6)], num_format=num); b.rows(ws, 8, 4, [[f"=($D{r}-$B$3)*{c}$8-$B$4" for c in "EFGH"] for r in range(9, 13)], num_format=num); b.rows(ws, 13, 0, [["The two grids are made with normal formulas here. They give the same numbers as a Data Table."]], italic=True)

        ws = b.sheet("3.12 Goal Seek", [24, 13, 3, 24, 12, 3, 24, 14]); model(ws); b.rows(ws, 0, 3, [["Test 1", 72], ["Test 2", 65], ["Test 3", 80], ["Test 4", None], ["Average", "=SUM(E1:E4)/4"]]); b.rows(ws, 0, 6, [["Loan", 500000], ["Rate a year", .09], ["Months", 60], ["Monthly payment", "=-PMT(H2/12,H3,H1)"]]); b.put(ws, 1, 7, .09, num_format="0%"); b.put(ws, 0, 7, 500000, num_format=num); b.put(ws, 3, 7, "=-PMT(H2/12,H3,H1)", num_format="#,##0.00")
        if solved: H(ws, 10, 0, "Goal", "Answer"); b.rows(ws, 11, 0, [["Cups for a profit of 0", "=B4/(B1-B3)"], ["Cups for a profit of 15,000", "=(15000+B4)/(B1-B3)"], ["Price for 15,000 at 500 cups", "=(15000+B4)/B2+B3"], ["Test 4 for an average of 75", "=75*4-SUM(E1:E3)"], ["Loan for 15,000 a month", "=PV(H2/12,H3,-15000)"]], num_format="#,##0.##")

        ws = b.sheet("3.13 Scenarios", [22, 12, 12, 12]); model(ws)
        if solved:
            H(ws, 10, 0, "Scenario", "Bad", "Normal", "Good"); b.rows(ws, 11, 0, [["Price for one cup", 115, 120, 130], ["Cups a month", 380, 500, 600], ["Cost of one cup", 75, 70, 68], ["Fixed cost a month", 18000, 18000, 18000], ["Profit"] + [f"=({c}12-{c}14)*{c}13-{c}15" for c in "BCD"]], num_format=num)
        for s in b.wb.worksheets(): s.set_landscape(); s.fit_to_pages(1, 0)
    return make
