# Runs the Unit 6 macros in LibreOffice on the practice workbook and compares the cells with Python. Run: python3 scripts/excel/vba_check.py
# Not covered, because LibreOffice differs from Excel there: the PDF export, the change event, the message boxes, and writing one formula to a whole range.
import os, re, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); BOOK = os.path.join(HERE, "../../public/course-files/excel/unit-6-practice.xlsx")
if len(sys.argv) == 1:  # the second part needs the Python that knows LibreOffice (uno)
    with tempfile.TemporaryDirectory() as t:
        subprocess.Popen(["soffice", f"-env:UserInstallation=file://{t}/p", "--headless", "--norestore", "--accept=pipe,name=vba;urp;"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        sys.exit(subprocess.run(["/usr/bin/python3", __file__, "run"], timeout=240).returncode)
sys.path.insert(0, HERE); import time, uno
from com.sun.star.beans import PropertyValue
import files6 as F
P = lambda n, v: PropertyValue(Name=n, Value=v); ctx = uno.getComponentContext(); res = ctx.ServiceManager.createInstanceWithContext("com.sun.star.bridge.UnoUrlResolver", ctx)
for _ in range(80):
    try: ctx = res.resolve("uno:pipe,name=vba;urp;StarOffice.ComponentContext"); break
    except Exception: time.sleep(.5)
desk = ctx.ServiceManager.createInstanceWithContext("com.sun.star.frame.Desktop", ctx)
import shutil; shutil.copy(BOOK, tmp := tempfile.mkdtemp() + "/book.xlsx"); BOOK = tmp  # a copy, so that no lock file is left behind
doc = desk.loadComponentFromURL("file://" + os.path.abspath(BOOK), "_blank", 0, (P("MacroExecutionMode", 4),)); libs = doc.BasicLibraries; libs.VBACompatibilityMode = True
if not libs.hasByName("Standard"): libs.createLibrary("Standard")
lib = libs.getByName("Standard"); sp = doc.getScriptProvider()
FILL = 'ws.Range("D2:D" & lastRow).Formula = "=B2*C2"'  # Excel moves the references for each row; LibreOffice repeats the same formula
def load(name): lib.insertByName(name, "Option VBASupport 1\nOption Explicit\n" + re.sub(r"^(\s*)MsgBox .*$", r"\1' message", F.code(name + ".bas").replace(FILL, 'Dim q As Long: For q = 2 To lastRow: ws.Range("D" & q).Formula = "=B" & q & "*C" & q: Next q'), flags=re.M))
def run(mod, sub, *a): return sp.getScript(f"vnd.sun.star.script:Standard.{mod}.{sub}?language=Basic&location=document").invoke(a, (), ())[0]
cell = lambda s, a: (lambda c: c.String if c.Type.value == "TEXT" or (c.Type.value == "FORMULA" and c.FormulaResultType2 == 2) else c.Value)(doc.Sheets.getByName(s).getCellRangeByName(a))
def same(a, b, what): assert a == b or (not isinstance(a, str) and abs(a - b) < 1e-6), (what, a, b); print("ok", what, a)
for m in ("v63_format", "v64_shop", "v65_grades", "v65_gst", "v66_split", "v613_summary"): load(m)
doc.CurrentController.setActiveSheet(doc.Sheets.getByName("6.3 Raw")); run("v63_format", "FormatReport"); same(doc.Sheets.getByName("6.3 Raw").getCellRangeByName("A1").CharWeight, 150.0, "bold")
run("v64_shop", "ShopTotal"); same(cell("6.4 Shop", "F1"), sum(q * p for _, q, p in F.SHOP), "shop total")
run("v65_grades", "GradeAll"); [same(cell("6.5 Marks", f"C{i + 2}"), F.grade(m), n) for i, (n, m) in enumerate(F.MARKS)]
same(run("v65_gst", "WithGST", 550.0, 0.18), 649.0, "GST"); same(run("v65_gst", "WithGST", 100.0, 0.05), 105.0, "GST 5%")
for turn in (1, 2):  # running it twice must give the same result
    run("v66_split", "SplitByBranch")
    for b in F.BRANCH: mine = [o for o in F.ORDERS if o[2] == b]; same(cell(b, f"D{len(mine) + 2}"), sum(o[3] for o in mine), f"{b}, run {turn}"); same(cell(b, f"A{len(mine) + 2}"), "Total", b)
    run("v613_summary", "ExpenseSummary"); same(cell("Summary", "B6"), sum(x[4] for x in F.EXP if x[5] == "Approved"), f"summary, run {turn}")
print("all macros gave the expected cells"); doc.close(True)
try: desk.terminate()
except Exception: pass
