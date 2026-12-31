# Builds the Advanced Power BI course. Run: python3 scripts/power-bi/build.py   (needs: pip install xlsxwriter)
#   outline.py units and lessons · unit-N.md lesson text and quizzes · labs.py challenges · work.py graded work · data.py dataset
#   -> content/power-bi/course.sql, content/power-bi/packs/*.json, public/course-files/power-bi/, public/course-img/power-bi/,
#      the curriculum on public/advanced-power-bi.html, and check-all.dax (runs every DAX solution in Power BI Desktop)
import hashlib, html, json, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../.."); sys.path.insert(0, HERE)
import data, labs, pictures as pics, work
from facts import FACTS
from outline import COURSE, UNITS, lessons, unit
PARTS = {u: [f"unit-{u}.md"] for u in range(1, 17) if os.path.exists(os.path.join(HERE, f"unit-{u}.md"))}  # a new unit: just write unit-N.md
LS = list(lessons()); MIN = {l["title"]: l for l in LS}
def write(path, text): os.makedirs(os.path.dirname(os.path.join(ROOT, path)), exist_ok=True); open(os.path.join(ROOT, path), "w", encoding="utf8").write(text)
dump = lambda x: json.dumps(x, ensure_ascii=False, indent=1) + "\n"
def parse(text, facts):  # the same lesson format as the Excel course (scripts/excel/README.md)
    out = []
    for part in re.split(r"^=== ", text, flags=re.M)[1:]:
        title, rest = part.split("\n", 1); body, quiz = rest.split("\n--- quiz\n"); t = {"lesson": title.strip(), "obj": [], "quiz": []}
        while m := re.match(r"obj: (.*)\n", body): t["obj"].append(m[1]); body = body[m.end():]
        t["obj"] = t["obj"] or MIN[t["lesson"]]["obj"]; count = [0]; no = t["lesson"].split(" ")[0].replace(".", "-")
        def pic(m):
            count[0] += 1; kind, alt, *items = [x.strip() for x in m[1].split("|")]; f = f"course-img/power-bi/{no}-p{count[0]}.svg"; write("public/" + f, pics.draw(kind, alt, items)); return f"![{alt}](/{f})"
        t["text"] = re.sub(r"^@pic (.+)$", pic, re.sub(r"\{\{(\w+)\}\}", lambda m: facts[m[1]], body), flags=re.M).strip()
        for q in re.split(r"^Q ", quiz, flags=re.M)[1:]:
            head, *lines = q.strip().split("\n"); m = re.match(r"(easy|medium|hard)( tf)?: (.*)", head); good = [l[2:] for l in lines if l[0] == "+"]; bad = [l[2:] for l in lines if l[0] == "-"]; why = [l[2:] for l in lines if l[0] == ">"]
            assert m and len(good) == len(why) == 1 and (good[0] in ("True", "False") if m[2] else len(bad) == 3), head
            t["quiz"].append((m[1], bool(m[2]), m[3], good[0], bad, why[0]))
        out.append(t)
    return out
def pack(u, topics):
    r = random.Random(4000 + u); res = []; k = 0
    for t in topics:
        assert t["obj"] == MIN[t["lesson"]]["obj"], ("objectives differ from outline.py", t["lesson"], MIN[t["lesson"]]["obj"]); assert "$" not in re.sub(r"`[^`]+`", "", t["text"]), t["lesson"]; qs = []
        slots = [(k + i) % 4 for i in range(sum(not q[1] for q in t["quiz"]))]; k += len(slots); r.shuffle(slots)  # right answers spread evenly over A to D
        for level, tf, stem, good, bad, why in t["quiz"]:
            if tf: choices = ["True", "False"]; stem = "True or false? " + stem
            else: choices = bad[:]; r.shuffle(choices); choices.insert(slots.pop(), good)
            qs.append({"difficulty": level, "stem": stem, "choices": choices, "correctIndex": choices.index(good), "explanation": why})
        res.append({"lesson": t["lesson"], "position": MIN[t["lesson"]]["pos"], "focus": t["text"], "objectives": "\n".join(t["obj"]), "questions": qs, "frqs": []})
    assert [t["lesson"] for t in topics] == [l["title"] for l in LS if l["unit"] == u]
    return {"course": COURSE, "name": unit(u), "create": True, "topics": res}
def outline():
    first = {}; [first.setdefault(l["unit"], l["pos"]) for l in LS]
    return {"units": [{"pos": first[u], "title": unit(u), "description": d} for u, (_, d, _) in enumerate(UNITS, 1)], "lessons": [{"pos": l["pos"], "lesson": l["title"], "unit": unit(l["unit"]), "minutes": l["minutes"], "obj": "\n".join(l["obj"])} for l in LS]}
def lab_pack():
    keys = ["lab", "code", "category", "difficulty", "title", "problem", "dataset", "expected", "checkpoint", "answer", "tolerance", "hints", "solution", "explanation", "criteria"]; out = []
    for x in labs.ALL: y = {k: x[k] for k in keys}; y["version"] = hashlib.sha256(json.dumps(y, sort_keys=True).encode()).hexdigest()[:10]; out.append(y)
    return {"course": COURSE, "name": "Outline, graded work and practice labs", "topics": [], "outline": outline(), "grading": work.GRADING, "work": work.ALL, "labs": out}
def check_dax():
    d = [x for x in labs.ALL if x["lab"] == "dax"]; defs = [m.strip().replace("\n\n", "\n") for m in re.findall(r"```\n((?:Total \w+) =\n.*?)```", open(os.path.join(HERE, "unit-1.md"), encoding="utf8").read(), re.S)] + [x["solution"] for x in d]
    def measure(s): name, body = s.split(" =\n", 1); return f"MEASURE Sales[{name}] =\n" + "\n".join("    " + l for l in body.split("\n"))
    rows = [f'    ROW ( "Code", "{x["code"]}", "Result", {x["scale"]} * ( {x["chk"]} ), "Expected", {x["answer"]}, "Tolerance", {x["tolerance"]} )' for x in d if x["chk"]]
    return ("// Runs every DAX Lab solution and compares it with the value on the site. Written by build.py.\n// Open the course model (lesson 1.4) in Power BI Desktop, open the DAX query view, paste all of this and press Run.\n// The column OK must be TRUE in every row. Not included (check with a slicer in a report): " + ", ".join(x["code"] for x in d if not x["chk"]) + "\nDEFINE\n" + "\n".join(measure(s) for s in defs)
        + "\nEVALUATE\nADDCOLUMNS (\n  UNION (\n" + ",\n".join(rows) + "\n  ),\n  \"OK\", ABS ( [Result] - [Expected] ) <= [Tolerance] + 0.0001\n)\nORDER BY [Code]\n")
def sql():
    q = lambda s: "'" + str(s).replace("'", "''") + "'"
    return f"""-- {COURSE}: adds the course as a draft that students cannot see. Written by scripts/power-bi/build.py.
-- Not a migration: run by hand on a database, after migration 0083. Safe to repeat.
-- Units, lessons, quizzes, graded work and labs then load from the course page ("New content is ready to load").
INSERT INTO courses (title,description,grade,published)
SELECT {q(COURSE)},'A 16-week course from professional data models to expert DAX, security and deployment. Live classes and self-paced lessons, practice labs, graded projects, a capstone and a Satya Academy certificate.','Data Analytics · College, graduates and BI professionals',0
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title={q(COURSE)});
"""
FONT = 'font-family="Figtree,Segoe UI,Arial,sans-serif"'
def svg(w, h, title, body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{title}"><rect width="{w}" height="{h}" rx="14" fill="#f4f7fc"/><defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#53657f"/></marker></defs>{body}</svg>\n'
def box(x, y, w, h, head, lines, dark=False):
    t = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{"#0a2f6e" if dark else "#fff"}" stroke="#0f47a1" stroke-width="1.5"/><text x="{x + w / 2}" y="{y + 26}" text-anchor="middle" font-size="16" font-weight="700" fill="{"#fff" if dark else "#0c1d3a"}" {FONT}>{head}</text>'
    return t + "".join(f'<text x="{x + w / 2}" y="{y + 48 + 19 * i}" text-anchor="middle" font-size="13" fill="{"#dbe7fb" if dark else "#53657f"}" {FONT}>{l}</text>' for i, l in enumerate(lines))
line = lambda *p, dash="": f'<path d="M{p[0]} {p[1]}L{p[2]} {p[3]}" stroke="#53657f" stroke-width="2" fill="none" marker-end="url(#a)"{dash}/>'
def pictures():
    five = [("1 Sources", ["files, databases,", "web, apps"]), ("2 Power Query", ["connect, clean,", "reshape"]), ("3 Model", ["tables, relations,", "DAX measures"]), ("4 Report", ["pages with", "visuals"]), ("5 Readers", ["browser, phone,", "e-mail"])]
    write("public/course-img/power-bi/1-1-flow.svg", svg(860, 190, "Five stations: sources, Power Query, model, report, readers", "".join(box(16 + i * 168, 36, 140, 84, h, l, i == 2) + (line(158 + i * 168, 78, 182 + i * 168, 78) if i < 4 else "") for i, (h, l) in enumerate(five)) + f'<text x="352" y="154" text-anchor="middle" font-size="13" fill="#0f47a1" font-weight="600" {FONT}>built in Power BI Desktop (stations 2 to 4)</text><path d="M184 134H660" stroke="#0f47a1" stroke-width="2"/><text x="758" y="154" text-anchor="middle" font-size="13" fill="#0f47a1" font-weight="600" {FONT}>Power BI Service</text><path d="M688 134H828" stroke="#0f47a1" stroke-width="2"/>'))
    one = lambda x, y, t: f'<text x="{x}" y="{y}" font-size="14" font-weight="700" fill="#0f47a1" {FONT}>{t}</text>'
    write("public/course-img/power-bi/1-4-star.svg", svg(760, 420, "Star schema: Sales in the middle, dimensions around it", line(200, 95, 288, 160) + line(560, 95, 472, 160) + line(200, 325, 288, 262) + line(560, 312, 472, 250) + line(560, 340, 472, 272, dash=' stroke-dasharray="6 5"')
        + box(290, 135, 180, 150, "Sales", ["OrderDate, ShipDate", "Quantity, UnitPrice", "Discount, UnitCost", "3 key columns", "one row = one line"], True) + box(30, 45, 170, 90, "Products", ["Product, Category", "ListPrice"]) + box(560, 45, 170, 90, "Stores", ["Store, City", "Region"]) + box(30, 280, 170, 90, "Customers", ["Customer", "Segment"]) + box(560, 280, 170, 90, "Date", ["Year, Quarter, Month", "marked as date table"])
        + one(206, 90, "1") + one(545, 90, "1") + one(206, 345, "1") + one(543, 304, "1") + one(276, 146, "*") + one(478, 146, "*") + one(276, 284, "*") + one(480, 240, "*") + f'<text x="380" y="372" text-anchor="middle" font-size="13" fill="#53657f" {FONT}>dashed line: inactive relationship on ShipDate</text>'))
def landing():
    f = os.path.join(ROOT, "public/advanced-power-bi.html"); s = open(f, encoding="utf8").read(); e = html.escape
    blocks = "\n".join(f'<details><summary>Unit {u}: {e(n)} <span class="muted">Week {u}</span></summary><p>{e(d)}</p><ul>{"".join("<li>" + e(l["name"]) + "</li>" for l in LS if l["unit"] == u)}</ul></details>' for u, (n, d, _) in enumerate(UNITS, 1))
    write("public/advanced-power-bi.html", re.sub(r"<!-- curriculum -->.*?<!-- /curriculum -->", lambda m: f"<!-- curriculum -->\n{blocks}\n<!-- /curriculum -->", s, flags=re.S))
def main():
    data.build(); pictures()
    for u, files in PARTS.items(): write(f"content/power-bi/packs/unit-{u}.json", dump(pack(u, parse("".join(open(os.path.join(HERE, f), encoding="utf8").read() for f in files), FACTS))))
    write("content/power-bi/packs/course-work.json", dump(lab_pack())); write("content/power-bi/course.sql", sql()); write("scripts/power-bi/check-all.dax", check_dax()); landing()
    write("cloudflare/power-bi-packs.ts", "// Written by scripts/power-bi/build.py: every finished unit of the Advanced Power BI course. The outline comes first.\n" + 'import work from "../content/power-bi/packs/course-work.json" with { type: "json" };\n' + "".join(f'import unit{u} from "../content/power-bi/packs/unit-{u}.json" with {{ type: "json" }};\n' for u in PARTS) + f"export const POWER_BI: unknown[] = [work, {', '.join(f'unit{u}' for u in PARTS)}];\n")
    print("units written:", *PARTS, "·",len(LS), "lessons;", len(labs.ALL), "challenges;", len(work.ALL), "graded pieces")
if __name__ == "__main__": main()
