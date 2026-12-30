# Builds the Excel course: practice workbooks, pictures, content packs and the course outline. Run: python3 scripts/excel/build.py
#   *.md         lesson text and quizzes (the format is explained in README.md)   files.py  workbooks   pictures.py  pictures
#   -> public/course-files/excel/*.xlsx, public/course-img/excel/*.svg, content/excel/packs/unit-N.json, content/excel/course.sql
import json, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../.."); sys.path.insert(0, HERE)
import files, pictures, pictures2, pictures3, pictures4, pictures5, pictures6
COURSE = "Microsoft Excel – Beginner to Advanced"
UNITS = [
 ("Excel Fundamentals", "Find your way around Excel, enter and format data, and write your first formulas and tables.", ["Introduction to Microsoft Excel", "Excel Interface and Navigation", "Workbook and Worksheet Management", "Rows, Columns, Cells and Ranges", "Data Entry and Editing", "Formatting Worksheets", "Basic Mathematical Operations", "Introduction to Excel Formulas", "Basic Functions", "Cell References", "Worksheet Management", "Introduction to Excel Tables"]),
 ("Excel Formulas and Functions", "Logic, text, dates, lookups and dynamic arrays, and how to handle errors.", ["Understanding Formula Syntax", "Relative, Absolute and Mixed References", "Mathematical Functions", "Statistical Functions", "Logical Functions", "Text Functions", "Date and Time Functions", "Lookup Functions", "VLOOKUP and HLOOKUP", "XLOOKUP", "INDEX and MATCH", "Dynamic Array Functions", "Nested Functions", "Error Handling"]),
 ("Data Cleaning and Analysis", "Turn messy lists into data you can trust, and answer what-if questions.", ["Data Types and Data Quality", "Sorting and Filtering", "Remove Duplicates", "Text to Columns", "Flash Fill", "Find and Replace", "Data Validation", "Conditional Formatting", "Handling Missing Values", "Data Cleaning Techniques", "What-If Analysis", "Goal Seek", "Scenario Manager"]),
 ("Pivot Tables and Dashboards", "Summarise thousands of rows, choose the right chart and build interactive dashboards.", ["Introduction to Pivot Tables", "Creating Pivot Tables", "Grouping and Summarizing Data", "Pivot Table Calculations", "Pivot Charts", "Slicers and Timelines", "Chart Types", "Data Visualization Principles", "Interactive Dashboards", "KPI Cards", "Dashboard Design", "Business Reporting Project"]),
 ("Power Query and Automation", "Import, clean and combine files with Refresh, and take the first steps with the data model and DAX.", ["Introduction to Power Query", "Importing Data", "Data Transformation", "Removing Errors", "Merging Queries", "Appending Queries", "Combining Multiple Files", "Power Query M Language", "Refreshing Data", "Query Automation", "Data Model Fundamentals", "Introduction to Power Pivot", "Introduction to DAX"]),
 ("Advanced Excel, VBA and AI", "Macros, VBA, Copilot and Power Automate, interview preparation and four capstone projects.", ["Advanced Excel Techniques", "Advanced Formula Applications", "Macros", "VBA Fundamentals", "VBA Programming", "Automating Excel Tasks", "Copilot in Excel", "AI-Assisted Data Analysis", "Power Automate Integration", "Business Analytics Applications", "Excel Interview Preparation", "Capstone Project"]),
]
unit = lambda u: f"Unit {u}: {UNITS[u - 1][0]}"
def outline():
    pos = 0
    for u, (_, _, ls) in enumerate(UNITS, 1):
        for i, t in enumerate(ls + [f"Unit {u} Exam and Practical Assignment"], 1): pos += 1; yield pos, u, f"{u}.{i} {t}"

def parse(text, facts):
    out = []
    for part in re.split(r"^=== ", text, flags=re.M)[1:]:
        title, rest = part.split("\n", 1); body, quiz = rest.split("\n--- quiz\n"); t = {"lesson": title.strip(), "minutes": 0, "obj": []}
        while m := re.match(r"(minutes|obj): (.*)\n", body): t["minutes" if m[1] == "minutes" else "obj"] = int(m[2]) if m[1] == "minutes" else t["obj"] + [m[2]]; body = body[m.end():]
        t["text"] = re.sub(r"\{\{([\w.]+)\}\}", lambda m: facts[m[1]], body).strip(); t["quiz"] = []
        for q in re.split(r"^Q ", quiz, flags=re.M)[1:]:
            head, *lines = q.strip().split("\n"); m = re.match(r"(easy|medium|hard)( tf)?: (.*)", head); good = [l[2:] for l in lines if l[0] == "+"]; bad = [l[2:] for l in lines if l[0] == "-"]; why = [l[2:] for l in lines if l[0] == ">"]
            assert m and len(good) == len(why) == 1 and (good[0] in ("True", "False") if m[2] else len(bad) == 3), head
            t["quiz"].append((m[1], bool(m[2]), m[3], good[0], bad, why[0]))
        out.append(t)
    return out
def pack(u, topics, r):
    res = []; where = {t: p for p, _, t in outline()}
    for t in topics:
        qs = []; start = 3 - topics.index(t) % 4 if u in (4, 5) or u == 6 and len(topics) > 1 else 0; slots = [(k + start) % 4 for k in range(sum(not q[1] for q in t["quiz"]))]; r.shuffle(slots)  # right answers spread evenly over A to D
        for level, tf, stem, good, bad, why in t["quiz"]:
            if tf: choices = ["True", "False"]; stem = "True or false? " + stem
            else: choices = bad[:]; r.shuffle(choices); choices.insert(slots.pop(), good)
            qs.append({"difficulty": level, "stem": stem, "choices": choices, "correctIndex": choices.index(good), "explanation": why})
        res.append({"lesson": t["lesson"], "position": where[t["lesson"]], "focus": t["text"], "objectives": "\n".join(t["obj"]), "questions": qs, "frqs": []})
    return {"course": COURSE, "name": unit(u), "create": True, "topics": res}
def sql(minutes, objectives):
    q = lambda s: "'" + str(s).replace("'", "''") + "'"; ID = f"(SELECT id FROM courses WHERE title={q(COURSE)})"; ls = list(outline()); first = {}
    for p, u, _ in ls: first.setdefault(u, p)
    return f"""-- {COURSE}: the course, its 6 units and {len(ls)} lessons, added as a draft that students cannot see. Written by scripts/excel/build.py.
-- Not a migration: run by hand on a database. Safe to repeat; it only adds what is missing.
-- Lesson text and quizzes then load from the course page ("New content is ready to load").
INSERT INTO courses (title,description,grade,published)
SELECT {q(COURSE)},'Learn Excel 365 from the first cell to dashboards, Power Query, VBA and Copilot. Every lesson has step-by-step practice in a real workbook, an exercise with answers, homework and a quiz. You finish with a portfolio project.','Data Analytics · College, job seekers and professionals',0
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title={q(COURSE)});

INSERT OR IGNORE INTO course_units (course_id,position,title,description)
SELECT {ID},column1,column2,column3 FROM (VALUES
{",\n".join(f"  ({first[u]},{q(unit(u))},{q(UNITS[u - 1][1])})" for u in range(1, 7))});

INSERT INTO lessons (course_id,position,title,unit_title,estimated_minutes,objectives,published)
SELECT {ID},column1,column2,column3,column4,column5,1 FROM (VALUES
{",\n".join(f"  ({p},{q(t)},{q(unit(u))},{minutes.get(t, 0)},{q(objectives.get(t, ''))})" for p, u, t in ls)})
WHERE NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id={ID} AND l.title=column2);

INSERT OR IGNORE INTO bank_skills (course_id,unit_id,title,ap_topic,lesson_id,position)
SELECT l.course_id,u.id,l.title,substr(l.title,1,instr(l.title,' ')-1),l.id,l.position
FROM lessons l JOIN course_units u ON u.course_id=l.course_id AND u.title=l.unit_title
WHERE l.course_id={ID} AND NOT EXISTS (SELECT 1 FROM bank_skills s WHERE s.lesson_id=l.id);
"""
def main():
    facts = files.build()[0]; pictures.build(); pictures2.build(); pictures3.build(); pictures4.build(); pictures5.build(); pictures6.build(); r = random.Random(2026); read = lambda *n: "".join(open(os.path.join(HERE, f), encoding="utf8").read() for f in n)
    # New units go last: the answer order of the units before them then stays as it is.
    parts = [(1, parse(read("unit-1a.md", "unit-1b.md"), facts)), (6, parse(read("unit-6-capstone.md"), facts)), (2, parse(read("unit-2a.md", "unit-2b.md"), facts)), (3, parse(read("unit-3a.md", "unit-3b.md"), facts)), (4, parse(read("unit-4a.md", "unit-4b.md"), facts)), (5, parse(read("unit-5a.md", "unit-5b.md"), facts)), (6, parse(read("unit-6a.md", "unit-6b.md"), facts))]; packs = {}; known = {t for _, _, t in outline()}
    os.makedirs(os.path.join(ROOT, "content/excel/packs"), exist_ok=True)
    for u, ts in parts:
        for t in ts:
            assert t["lesson"] in known, t["lesson"]; assert len(t["text"]) < 60000
            for s in [t["text"]] + [x for q in t["quiz"] for x in (q[2], q[3], *q[4], q[5])]: assert "$" not in re.sub(r"`[^`\n]+`", "", s), ("a $ outside `code` would be read as maths", t["lesson"], s[:80])
        p = pack(u, ts, r); packs[u] = {**p, "topics": sorted(packs.get(u, {"topics": []})["topics"] + p["topics"], key=lambda t: t["position"])}
    for u, p in packs.items():
        with open(os.path.join(ROOT, f"content/excel/packs/unit-{u}.json"), "w", encoding="utf8") as f: json.dump(p, f, ensure_ascii=False, indent=1); f.write("\n")
    every = [t for _, ts in parts for t in ts]
    open(os.path.join(ROOT, "content/excel/course.sql"), "w", encoding="utf8").write(sql({t["lesson"]: t["minutes"] for t in every}, {t["lesson"]: "\n".join(t["obj"]) for t in every}))
    print(len(every), "lessons,", sum(len(t["quiz"]) for t in every), "questions;", facts)
if __name__ == "__main__": main()
