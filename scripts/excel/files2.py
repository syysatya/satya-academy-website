# The Unit 2 practice workbook: one sheet for each lesson. Used by files.py; the numbers in unit-2*.md come from here.
import datetime as dt
D = dt.date
MONTH = list(zip("Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(), [120, 95, 150, 110, 130, 140, 160, 155, 170, 190, 165, 215]))
MARK = [("Anitha", "A", 78), ("Bhavesh", "B", 85), ("Charan", "A", 62), ("Divya", "B", 91), ("Eswar", "A", 47), ("Fathima", "B", 88), ("Ganesh", "A", 73), ("Harika", "B", 66), ("Imran", "A", 95), ("Jyothi", "B", 73), ("Kiran", "A", 58), ("Lavanya", "B", 81)]
PAYS = [22000, 24000, 25000, 25000, 28000, 30000, 146000]
STU = [("Anitha", 78, .92, "Yes"), ("Bhavesh", 85, .68, "Yes"), ("Charan", 32, .81, "Yes"), ("Divya", 91, .95, "No"), ("Eswar", 47, .77, "Yes"), ("Fathima", 60, .75, "Yes")]
RAW = [("  ravi   kumar ", "ravi.kumar@example.com", "HYD-2026-014"), ("PRIYA NAIR", "priya.nair@example.com", "CHN-2025-207"), ("arjun  das", "arjun.das@example.org", "PUN-2026-033"), (" Meera Shah", "meera@example.net", "MUM-2024-118")]
STAFF = [("Asha", D(2019, 6, 17)), ("Bala", D(2023, 1, 31)), ("Chitra", D(2025, 11, 3)), ("Dev", D(2021, 3, 31))]
PROD = [("P101", "Notebook", "Stationery", 45, 340), ("P102", "Pen", "Stationery", 10, 900), ("P103", "Geometry box", "Stationery", 120, 75), ("P104", "Calculator", "Electronics", 550, 28), ("P105", "Marker", "Stationery", 30, 210), ("P106", "Desk lamp", "Electronics", 850, 0), ("P107", "Headset", "Electronics", 1800, 16), ("P108", "Bag", "Accessories", 999, 42)]
GRADE = [(0, "E"), (35, "D"), (45, "C"), (60, "B"), (75, "A"), (90, "A+")]
SHIP = [("City", "Hyderabad", "Chennai", "Mumbai", "Delhi"), ("Charge", 40, 60, 80, 100), ("Days", 1, 2, 3, 4)]

# LibreOffice 24.2 cannot work these out, so their results are found here in another way.
code = {p[0]: p for p in PROD}
NEW = {'=XLOOKUP("P104",A2:A9,D2:D9)': code["P104"][3], '=XLOOKUP("Headset",B2:B9,A2:A9)': next(p[0] for p in PROD if p[1] == "Headset"), '=XLOOKUP("P110",A2:A9,B2:B9,"Not found")': code.get("P110", "Not found"),
       '=XLOOKUP(100,D2:D9,B2:B9,"None",1)': min((p for p in PROD if p[3] >= 100), key=lambda p: p[3])[1], '=XLOOKUP("Electronics",C2:C9,B2:B9,"None",0,-1)': [p[1] for p in PROD if p[2] == "Electronics"][-1],
       '=LET(n,TRIM(E2),PROPER(LEFT(n,FIND(" ",n)-1)))': " ".join(RAW[0][0].split()).split(" ")[0].title()}

def unit2(solved, SALES12, NAVY):
    def make(b):
        num, two, pct = "#,##0", "#,##0.00", "0.0%"
        H = lambda ws, r, c, *n: b.head(ws, r, c, n)
        txt = lambda ws, r, c, f: ws.write_string(r, c, f, b.fmt(font_color="#0F47A1"))  # a formula shown as text
        def result(ws, r, c, f, nf, known):  # INDEX, XLOOKUP and LET are stored as modern formulas, so that Excel does not add an @
            if f.startswith(("=INDEX", "=XLOOKUP", "=LET")): ws.write_dynamic_array_formula(r, c, r, c, f.replace("LET(n,", "LET(_xlpm.n,").replace('FIND(" ",n)', 'FIND(" ",_xlpm.n)').replace("LEFT(n,", "LEFT(_xlpm.n,"), b.fmt(num_format=nf), known if known is not None else b.v.get((ws.name, r, c), 0))
            else: b.put(ws, r, c, f, num_format=nf)
        def ans(ws, r, c, rows, fmt="General"):  # question, formula (solutions only), result (solutions only)
            H(ws, r, c, "Question", "Formula", "Result")
            for i, q in enumerate(rows):
                b.put(ws, r + 1 + i, c, q[0], text_wrap=True)
                if solved: txt(ws, r + 1 + i, c + 1, q[1]); result(ws, r + 1 + i, c + 2, q[1], q[2] if len(q) > 2 else fmt, NEW.get(q[1]))
        ws = b.sheet("Start", [24, 80]); b.put(ws, 0, 0, "Satya Academy · Microsoft Excel, Unit 2 " + ("solutions" if solved else "practice"), bold=True, font_size=15, font_color=NAVY)
        b.rows(ws, 2, 0, [["How to use this file", "Each sheet belongs to the lesson with the same number. Open the lesson, and follow its steps here."], ["Solutions" if not solved else "Try it first", "They are in a separate file: unit-2-solutions.xlsx. Try each exercise on your own first." if not solved else "The column Formula shows each formula as text. The column Result holds the working formula."], ["Your version of Excel", "Lessons 2.10 and 2.12 need Excel 365 or Excel 2021. Some text functions in 2.6 need Excel 365 or Excel 2024."], ["Data", "All names, companies and numbers are invented."]], text_wrap=True, valign="top")

        ws = b.sheet("2.1 Syntax", [14, 34, 14, 3, 34, 34, 12]); H(ws, 0, 0, "Amount"); b.rows(ws, 1, 0, [[120], [80], [200], [50], [150]])
        H(ws, 0, 4, "This formula has a mistake", *(["Correct formula", "Result"] if solved else ["Your correct formula"]))
        for i, (bad, good) in enumerate([("=SUM(A2:A6", "=SUM(A2:A6)"), ("=SUMM(A2:A6)", "=SUM(A2:A6)"), ("=AVERAGE(A2-A6)", "=AVERAGE(A2:A6)"), ("=IF(A2>100,High,Low)", '=IF(A2>100,"High","Low")'), ("=ROUND(A2/7)", "=ROUND(A2/7,2)"), ("=MAX A2:A6", "=MAX(A2:A6)")]):
            txt(ws, i + 1, 4, bad)
            if solved: txt(ws, i + 1, 5, good); b.put(ws, i + 1, 6, good)

        ws = b.sheet("2.2 References", [10, 12, 14, 12, 14, 3, 16, 10]); H(ws, 0, 0, "Month", "Sales", "Running total", "Share", "Next year"); b.rows(ws, 1, 0, MONTH); b.put(ws, 13, 0, "Total", bold=True); b.put(ws, 0, 6, "Growth", bold=True); b.put(ws, 0, 7, .1, num_format="0%")
        if solved:
            b.wb.define_name("Growth", "='2.2 References'!$H$1")
            for r in range(2, 14): b.put(ws, r - 1, 2, f"=SUM($B$2:B{r})", num_format=num); b.put(ws, r - 1, 3, f"=B{r}/$B$14", num_format=pct); b.put(ws, r - 1, 4, f"=B{r}*(1+Growth)", num_format="0.0")
            b.put(ws, 13, 1, "=SUM(B2:B13)", bold=True)

        ws = b.sheet("2.3 Maths", [13, 14, 9, 8, 8, 10, 3, 42, 44, 12]); H(ws, 0, 0, "Date", "Product", "Region", "Units", "Price", "Amount"); b.rows(ws, 1, 0, [[*x, x[3] * x[4]] for x in SALES12])
        ans(ws, 0, 7, [("Total of all amounts", "=SUM(F2:F13)"), ("Amount for the region South", '=SUMIF(C2:C13,"South",F2:F13)'), ("Amount for Notebook in the South", '=SUMIFS(F2:F13,B2:B13,"Notebook",C2:C13,"South")'), ("Amount from sales above 2,000", '=SUMIF(F2:F13,">2000")'), ("Units × price added up, without column F", "=SUMPRODUCT(D2:D13,E2:E13)"), ("Whole boxes of 12 in 200 pens", "=INT(200/12)"), ("Pens left over", "=MOD(200,12)"), ("Boxes needed to hold all 200", "=ROUNDUP(200/12,0)"), ("Square root of 144", "=SQRT(144)"), ("Size of the difference 80 - 95", "=ABS(80-95)")])

        ws = b.sheet("2.4 Statistics", [12, 9, 8, 3, 12, 3, 40, 40, 12]); H(ws, 0, 0, "Name", "Section", "Marks"); b.rows(ws, 1, 0, MARK); H(ws, 0, 4, "Salary"); b.rows(ws, 1, 4, [[x] for x in PAYS], num_format=num)
        ans(ws, 0, 6, [("Average mark", "=AVERAGE(C2:C13)", "0.00"), ("Average mark of section A", '=AVERAGEIF(B2:B13,"A",C2:C13)', "0.00"), ("Average mark of section B", '=AVERAGEIF(B2:B13,"B",C2:C13)', "0.00"), ("Students with 75 or more", '=COUNTIF(C2:C13,">=75")'), ("Students in section A with 75 or more", '=COUNTIFS(B2:B13,"A",C2:C13,">=75")'), ("Middle mark", "=MEDIAN(C2:C13)"), ("Most frequent mark", "=MODE.SNGL(C2:C13)"), ("Second highest mark", "=LARGE(C2:C13,2)"), ("Third lowest mark", "=SMALL(C2:C13,3)"), ("Rank of Anitha", "=RANK.EQ(C2,C2:C13)"), ("Standard deviation of the marks", "=STDEV.S(C2:C13)", "0.00"), ("Average salary", "=AVERAGE(E2:E8)", two), ("Middle salary", "=MEDIAN(E2:E8)", num)])

        ws = b.sheet("2.5 Logic", [12, 8, 12, 10, 12, 14, 10, 14]); H(ws, 0, 0, "Name", "Marks", "Attendance", "Fee paid", "Result", "Exam entry", "Grade", "Follow-up"); [(b.rows(ws, i + 1, 0, [[n, m]]), b.put(ws, i + 1, 2, a, num_format="0%"), b.put(ws, i + 1, 3, f)) for i, (n, m, a, f) in enumerate(STU)]
        if solved:
            for r in range(2, 8): b.rows(ws, r - 1, 4, [[f'=IF(B{r}>=35,"Pass","Fail")', f'=IF(AND(C{r}>=75%,D{r}="Yes"),"Allowed","Blocked")', f'=IF(B{r}>=75,"A",IF(B{r}>=60,"B",IF(B{r}>=35,"C","E")))', f'=IF(OR(B{r}<35,C{r}<75%),"Call parent","")']])

        ws = b.sheet("2.6 Text", [20, 28, 16, 16, 9, 9, 10, 18, 20]); H(ws, 0, 0, "Name as typed", "Email", "Code", "Clean name", "City", "Year", "Number", "Email name", "First name"); b.rows(ws, 1, 0, RAW)
        if solved:
            for r in range(2, 6): b.rows(ws, r - 1, 3, [[f"=PROPER(TRIM(A{r}))", f"=LEFT(C{r},3)", f"=VALUE(MID(C{r},5,4))", f"=RIGHT(C{r},3)", f'=LEFT(B{r},FIND("@",B{r})-1)', f'=LEFT(D{r},FIND(" ",D{r})-1)']])
            b.rows(ws, 7, 0, [["All cities in one cell", '=TEXTJOIN(", ",TRUE,E2:E5)'], ["Label", '=D2&" ("&E2&")"'], ["Length of A2", "=LEN(A2)"], ["Length after TRIM", "=LEN(TRIM(A2))"], ["Dash removed", '=SUBSTITUTE(C2,"-","")'], ["Amount as text", '="Total: "&TEXT(20655.9,"#,##0.00")']])

        ws = b.sheet("2.7 Dates", [26, 14, 12, 12, 14, 16, 14]); b.put(ws, 0, 0, "Report date", bold=True); b.put(ws, 0, 1, D(2026, 3, 31)); H(ws, 2, 0, "Name", "Joined", "Full years", "Months", "Joined on", "Review (+6 months)", "End of month"); b.rows(ws, 3, 0, STAFF)
        b.rows(ws, 8, 0, [["Project start", D(2026, 4, 1)], ["Project end", D(2026, 4, 30)], ["Holiday", D(2026, 4, 14)]])
        for r, (t, v) in enumerate([("Start of work", 9.25 / 24), ("End of work", 17.75 / 24)]): b.put(ws, 11 + r, 0, t); b.put(ws, 11 + r, 1, v, num_format="hh:mm")
        if solved:
            for r in range(4, 8): b.put(ws, r - 1, 2, f'=DATEDIF(B{r},$B$1,"Y")'); b.put(ws, r - 1, 3, f'=DATEDIF(B{r},$B$1,"YM")'); b.put(ws, r - 1, 4, f'=TEXT(B{r},"dddd")'); b.put(ws, r - 1, 5, f"=EDATE(B{r},6)", num_format="dd-mmm-yyyy"); b.put(ws, r - 1, 6, f"=EOMONTH(B{r},0)", num_format="dd-mmm-yyyy")
            b.rows(ws, 14, 0, [["Days from start to end", "=B10-B9"], ["Working days, holiday taken out", "=NETWORKDAYS(B9,B10,B11)"], ["Working days, no holiday", "=NETWORKDAYS(B9,B10)"]]); b.put(ws, 17, 0, "10 working days after the start"); b.put(ws, 17, 1, "=WORKDAY(B9,10,B11)", num_format="dd-mmm-yyyy"); b.put(ws, 18, 0, "Hours worked"); b.put(ws, 18, 1, "=(B13-B12)*24", num_format="0.00")

        def products(ws, r=0, c=0): H(ws, r, c, "Code", "Product", "Category", "Price", "Stock"); b.rows(ws, r + 1, c, PROD, num_format=num)
        ws = b.sheet("2.8 Lookup", [9, 15, 13, 9, 9, 3, 12, 9, 3, 36, 36, 12]); products(ws); H(ws, 0, 6, "From marks", "Grade"); b.rows(ws, 1, 6, GRADE)
        ans(ws, 0, 9, [("Position of P104 in column A", '=MATCH("P104",A2:A9,0)'), ("Is P110 in the list? How many times?", '=COUNTIF(A2:A9,"P110")'), ("Position of 82 marks in the grade table", "=MATCH(82,G2:G7,1)"), ("Grade for 82 marks", "=LOOKUP(82,G2:G7,H2:H7)"), ("Grade for 35 marks", "=LOOKUP(35,G2:G7,H2:H7)")])

        ws = b.sheet("2.9 VLOOKUP", [9, 15, 13, 9, 9, 3, 12, 9, 3, 13, 12, 12, 12, 12]); products(ws); H(ws, 0, 6, "From marks", "Grade"); b.rows(ws, 1, 6, GRADE); b.rows(ws, 11, 0, SHIP)
        H(ws, 0, 9, "Order code", "Qty", "Product", "Price", "Amount"); b.rows(ws, 1, 9, [["P104", 2], ["P101", 30], ["P107", 1], ["P110", 5]]); H(ws, 7, 9, "Marks", "Grade"); b.rows(ws, 8, 9, [[82], [35], [94]]); H(ws, 11, 6, "City", "Charge"); b.put(ws, 12, 6, "Mumbai")
        if solved:
            for r in range(2, 6): b.rows(ws, r - 1, 11, [[f"=VLOOKUP(J{r},$A$2:$E$9,2,FALSE)", f"=VLOOKUP(J{r},$A$2:$E$9,4,FALSE)", f"=K{r}*M{r}"]])
            for r in range(9, 12): b.put(ws, r - 1, 10, f"=VLOOKUP(J{r},$G$2:$H$7,2,TRUE)")
            b.put(ws, 12, 7, "=HLOOKUP(G13,$A$12:$E$14,2,FALSE)")

        ws = b.sheet("2.10 XLOOKUP", [9, 15, 13, 9, 9, 3, 40, 50, 14]); products(ws)
        ans(ws, 0, 6, [("Price of P104", '=XLOOKUP("P104",A2:A9,D2:D9)'), ("Code of the Headset (a column to the left)", '=XLOOKUP("Headset",B2:B9,A2:A9)'), ("Product P110, with a message", '=XLOOKUP("P110",A2:A9,B2:B9,"Not found")'), ("First product with a price of 100 or the next one up", "=XLOOKUP(100,D2:D9,B2:B9,\"None\",1)"), ("Last product in the category Electronics", '=XLOOKUP("Electronics",C2:C9,B2:B9,"None",0,-1)')])

        ws = b.sheet("2.11 INDEX MATCH", [9, 15, 13, 9, 9, 3, 13, 12, 10, 10, 10, 3, 34, 46, 12]); products(ws); H(ws, 0, 6, "Branch", "Q1", "Q2", "Q3", "Q4"); b.rows(ws, 1, 6, [["Vijayawada", 325, 365, 340, 410], ["Guntur", 289, 296, 310, 305], ["Rajahmundry", 241, 255, 262, 290]])
        ans(ws, 0, 12, [("The 4th product", "=INDEX(B2:B9,4)"), ("Position of P107", '=MATCH("P107",A2:A9,0)'), ("Price of P107", '=INDEX(D2:D9,MATCH("P107",A2:A9,0))'), ("Code of the Bag", '=INDEX(A2:A9,MATCH("Bag",B2:B9,0))'), ("Guntur in Q3", '=INDEX(H2:K4,MATCH("Guntur",G2:G4,0),MATCH("Q3",H1:K1,0))'), ("Product with the highest price", "=INDEX(B2:B9,MATCH(MAX(D2:D9),D2:D9,0))")])

        ws = b.sheet("2.12 Arrays", [13, 14, 9, 8, 8, 10, 3, 16, 3, 13, 14, 9, 8, 8, 10, 3, 16, 12]); H(ws, 0, 0, "Date", "Product", "Region", "Units", "Price", "Amount"); b.rows(ws, 1, 0, [[*x, x[3] * x[4]] for x in SALES12])
        if solved:
            H(ws, 0, 7, "Products"); H(ws, 0, 9, "South only, largest first", "", "", "", "", ""); H(ws, 0, 16, "Product", "Total")
            south = sorted([[*x, x[3] * x[4]] for x in SALES12 if x[2] == "South"], key=lambda x: -x[5]); prods = sorted({x[1] for x in SALES12})
            b.spill(ws, 1, 7, "=SORT(UNIQUE(B2:B13))", [[p] for p in prods]); b.spill(ws, 1, 9, '=SORT(FILTER(A2:F13,C2:C13="South","None"),6,-1)', south); b.spill(ws, 1, 16, "=SORT(UNIQUE(B2:B13))", [[p] for p in prods]); b.spill(ws, 1, 17, "=SUMIF(B2:B13,ANCHORARRAY(Q2),F2:F13)", [[sum(x[3] * x[4] for x in SALES12 if x[1] == p)] for p in prods]); b.spill(ws, 9, 7, "=SEQUENCE(5,1,10,10)", [[10 * k] for k in range(1, 6)])

        ws = b.sheet("2.13 Nested", [12, 8, 12, 3, 16, 3, 34, 70, 12]); H(ws, 0, 0, "Name", "Marks", "Attendance"); [(b.rows(ws, i + 1, 0, [[n, m]]), b.put(ws, i + 1, 2, a, num_format="0%")) for i, (n, m, a, f) in enumerate(STU)]; H(ws, 0, 4, "Name as typed"); b.rows(ws, 1, 4, [[x[0]] for x in RAW])
        ans(ws, 0, 6, [("Average mark, rounded to 1 decimal", "=ROUND(AVERAGE(B2:B7),1)"), ("First name of E2, clean", '=PROPER(LEFT(TRIM(E2),FIND(" ",TRIM(E2))-1))'), ("Name of the best student", "=INDEX(A2:A7,MATCH(MAX(B2:B7),B2:B7,0))"), ("Bonus: 10% of the marks above 75, at most 1.5", "=MIN(1.5,MAX(0,B3-75)*10%)"), ("Status of Bhavesh", '=IF(C3<75%,"Low attendance",IF(B3>=35,"Pass","Fail"))'), ("The same first name with LET", '=LET(n,TRIM(E2),PROPER(LEFT(n,FIND(" ",n)-1)))')])

        ws = b.sheet("2.14 Errors", [16, 10, 10, 14, 16, 3, 9, 15, 9, 3, 12, 16, 16]); H(ws, 0, 0, "Branch", "Sales", "Target", "Achieved", "With check"); b.rows(ws, 1, 0, [["Vijayawada", 325, 300], ["Guntur", 289, 0], ["Rajahmundry", 241, "not set"], ["Eluru", 180, 200]]); H(ws, 0, 6, "Code", "Product", "Price"); b.rows(ws, 1, 6, [[p[0], p[1], p[3]] for p in PROD]); H(ws, 0, 10, "Look up", "Plain", "With IFNA"); b.rows(ws, 1, 10, [["P104"], ["P110"]])
        if solved:
            for r in range(2, 6): b.put(ws, r - 1, 3, f"=B{r}/C{r}", num_format=pct); b.put(ws, r - 1, 4, f'=IF(N(C{r})=0,"No target",B{r}/C{r})', num_format=pct)
            for r in (2, 3): b.put(ws, r - 1, 11, f"=VLOOKUP(K{r},$G$2:$I$9,2,FALSE)"); b.put(ws, r - 1, 12, f'=IFNA(VLOOKUP(K{r},$G$2:$I$9,2,FALSE),"Not in list")')
        for s in b.wb.worksheets(): s.set_landscape(); s.fit_to_pages(1, 0)
    return make
