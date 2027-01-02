# Builds the Digital SAT Math Mastery course. Run: python3 scripts/digital-sat-math/build.py   (needs sympy)
#   unit-*.md, test-questions.md  ->  content/digital-sat-math/packs/*.json, content/digital-sat-math/course.sql,
#   public/course-img/digital-sat-math/*.svg and the curriculum list inside public/digital-sat-math.html
# Every "?" line works out the answer again with sympy; the build stops when it differs from the answer key.
import json, os, random, re, sys
import sympy as sp
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../.."); sys.path.insert(0, HERE)
import pictures
COURSE = "Digital SAT Math Mastery"; IMG = "/course-img/digital-sat-math/"
ALG, ADV, PSD, GEO = "Algebra", "Advanced Math", "Problem Solving and Data Analysis", "Geometry and Trigonometry"
SKILLS = {
 ALG: ["Solving linear equations and inequalities", "Linear equation word problems", "Linear relationship word problems", "Graphs of linear equations and functions", "Solving systems of linear equations", "Systems of linear equations word problems", "Linear inequality word problems", "Graphs of linear systems and inequalities"],
 PSD: ["Ratios, rates, and proportions", "Unit conversion", "Percentages", "Center, spread, and shape of distributions", "Data representations", "Scatterplots", "Linear and exponential growth", "Probability and relative frequency", "Data inferences", "Evaluating statistical claims"],
 ADV: ["Factoring quadratic and polynomial expressions", "Radicals and rational exponents", "Operations with polynomials", "Operations with rational expressions", "Nonlinear functions", "Isolating quantities", "Solving quadratic equations", "Linear and quadratic systems", "Radical, rational, and absolute value equations", "Quadratic and exponential word problems", "Quadratic graphs", "Exponential graphs", "Polynomial and other nonlinear graphs"],
 GEO: ["Area and volume", "Congruence, similarity, and angle relationships", "Right triangle trigonometry", "Circle theorems", "Unit circle trigonometry", "Circle equations"]}
CHALLENGE = [("Linear equations, functions, and inequalities", ALG), ("Linear word problems", ALG), ("Systems of linear equations", ALG), ("Ratios, rates, proportions, and unit conversion", PSD), ("Percentages and probability", PSD), ("Data and distributions", PSD), ("Solving quadratic equations", ADV), ("Quadratic word problems", ADV), ("Quadratic graphs", ADV), ("Linear and quadratic systems", ADV), ("Exponential graphs and word problems", ADV), ("Radical, rational, and absolute value expressions and equations", ADV), ("Polynomial expressions, equations, and graphs", ADV), ("Area, volume, and angle relationships", GEO), ("Right triangle and unit circle trigonometry", GEO), ("Circle equations", GEO)]
STAGES = [("Foundations", "Weeks 1–6", "Learn each skill from the start, with short questions."), ("Medium", "Weeks 7–12", "The same skills at the level of a typical SAT question."), ("Advanced", "Weeks 13–18", "The same skills at the level of the hardest questions in Module 2.")]
UNITS = [(f"{s[0]} – {d}", s[2], [(t, d) for t in SKILLS[d]]) for s in STAGES for d in (ALG, PSD, ADV, GEO)] + [("Highest-Difficulty SAT Challenge", "Mixed skills at the highest level, then full practice tests.", CHALLENGE)]
unit = lambda u: f"Unit {u}: {UNITS[u - 1][0]}"
OUT = []  # (position, unit, title, domain)
for u, (_, _, ls) in enumerate(UNITS, 1):
    for i, (t, d) in enumerate(ls, 1): OUT.append((len(OUT) + 1, u, f"{u}.{i} {t}", d))
assert len(UNITS) == 13 and len(OUT) == 127
WHERE = {t: p for p, _, t, _ in OUT}; BYNO = {t.split(" ")[0]: t for _, _, t, _ in OUT}
# 24 weeks, 3 classes a week: (weeks, classes) for units 1 to 13, then the last four weeks.
WEEKS = [(1, 4), (2, 5), (2, 6), (1, 3)] * 3 + [(2, 6)]
LAST = ["Week 21: Algebra and Advanced Math integration", "Week 22: Data Analysis and Geometry integration", "Week 23: Adaptive examination practice", "Week 24: Final revision and examination readiness"]
assert sum(w for w, _ in WEEKS) + 4 == 24 and sum(c for _, c in WEEKS) + 12 == 72

x, y = sp.symbols("x y", real=True); ENV = {k: getattr(sp, k) for k in dir(sp) if not k.startswith("_")}; ENV.update(x=x, y=y, sum=sum, max=max, min=min, all=all, sorted=sorted, abs=abs, len=len, log=sp.log, range=range, eq=lambda a, b: sp.simplify(a - b) == 0, prod=sp.prod)
def number(s):
    s = s.strip().strip("$").replace(",", "").replace("°", ""); s = re.sub(r"^(-?)\\d?frac\{?(\d+)\}?\{?(\d+)\}?$", r"\1\2/\3", s)
    return sp.Rational(s) if re.fullmatch(r"-?\d*\.?\d+(/\d+)?", s) else None
def check(expr, answer, stem):
    got = eval(expr, dict(ENV)); key = number(answer)
    if isinstance(got, (bool, sp.logic.boolalg.BooleanAtom)): assert bool(got), ("check failed", expr, stem)
    else: assert key is not None and sp.simplify(sp.nsimplify(got) - key) == 0, ("answer key differs", got, answer, stem)
FILES = {1: ("unit-1a.md", "unit-1b.md"), 2: ("unit-2a.md", "unit-2b.md"), 3: ("unit-3a.md", "unit-3b.md"), 4: ("unit-4a.md", "unit-4b.md"), 5: ("unit-5a.md", "unit-5b.md"), 6: ("unit-6a.md", "unit-6b.md"), 7: ("unit-7a.md", "unit-7b.md"), 8: ("unit-8a.md", "unit-8b.md"), 9: ("unit-9a.md", "unit-9b.md"), 10: ("unit-10a.md", "unit-10b.md"), 11: ("unit-11a.md", "unit-11b.md")}  # finished units
COUNT = {"checked": 0, "total": 0}
def questions(text):
    out = []
    for q in re.split(r"^Q ", text, flags=re.M)[1:]:
        head, rest = q.split("\n+ ", 1); m = re.match(r"(easy|medium|hard)( num)?: ([\s\S]*)$", head); lines = ("+ " + rest).strip().split("\n")
        pick = lambda c: [l[2:].strip() for l in lines if l.startswith(c + " ")]; good, bad, why, chk = pick("+"), pick("-"), pick(">"), pick("?")
        assert m and len(good) == len(why) == 1 and len(good) + len(bad) + len(why) + len(chk) == len(lines), q[:120]
        assert len(bad) == (0 if m[2] else 3) and len(set(good + bad)) == len(good + bad), q[:120]
        COUNT["total"] += 1
        for c in chk: check(c, good[0], m[3]); COUNT["checked"] += 1
        assert chk or not m[2], ("a type-in question needs a ? line", m[3])
        out.append({"difficulty": m[1], "num": bool(m[2]), "stem": m[3].strip(), "good": good[0], "bad": bad, "why": why[0]})
    return out
class Spread:  # right answers spread evenly over A to D
    def __init__(self, seed): self.r = random.Random(seed); self.bag = []
    def mcq(self, q):
        if not self.bag: self.bag = [0, 1, 2, 3]; self.r.shuffle(self.bag)
        c = q["bad"][:]; self.r.shuffle(c); i = self.bag.pop(); c.insert(i, q["good"]); return {"choices": c, "correctIndex": i}
def tags(q, mock=False):
    t = (["mock"] if mock else []) + (["graph"] if "![" in q["stem"] else []) + (["table"] if "\n|" in q["stem"] else []); return ", ".join(t)
def bank(q, s, mock):
    base = {"type": "numeric" if q["num"] else "mcq", "difficulty": q["difficulty"], "stem": q["stem"], "explanation": q["why"], "tags": tags(q, mock)}
    return {**base, "answers": [a.strip() for a in q["good"].split("|")]} if q["num"] else {**base, **s.mcq(q)}
SECTIONS = ["**Before you start:**", ":::definition", "## Worked examples", "## Guided practice", "## Independent practice", "## SAT strategy", ":::tip Calculator technique", ":::warning Common mistakes", ":::challenge", "## Summary", "## Practice assignment"]
def lessons(text):
    out = []; s = Spread(2026)
    for part in re.split(r"^=== ", text, flags=re.M)[1:]:
        title, rest = part.split("\n", 1); body, quiz = rest.split("\n--- quiz\n"); title = title.strip(); minutes = 0; obj = []
        while m := re.match(r"(minutes|obj): (.*)\n", body):
            if m[1] == "obj": obj.append(m[2])
            else: minutes = int(m[2])
            body = body[m.end():]
        assert title in WHERE, title; assert obj and minutes
        for h in SECTIONS: assert h in body, (title, h)
        qs = questions(quiz); mc = [q for q in qs if not q["num"]]
        out.append({"minutes": minutes, "topic": {"lesson": title, "position": WHERE[title], "focus": body.strip(), "objectives": "\n".join(obj),
            "questions": [{"difficulty": q["difficulty"], "stem": q["stem"], **s.mcq(q), "explanation": q["why"]} for q in mc], "frqs": [], "bank": [bank(q, s, False) for q in qs if q["num"]]}})
    return out
def tests(text):
    s = Spread(44); by = {}
    for part in re.split(r"^@ ", text, flags=re.M)[1:]:
        no, rest = part.split("\n", 1); by.setdefault(BYNO[no.strip()], []).extend(bank(q, s, True) for q in questions(rest))
    return [{"lesson": t, "position": WHERE[t], "focus": "", "questions": [], "frqs": [], "bank": q} for t, q in sorted(by.items(), key=lambda k: WHERE[k[0]])]
def sql(minutes, objectives):
    q = lambda s: "'" + str(s).replace("'", "''") + "'"; ID = f"(SELECT id FROM courses WHERE title={q(COURSE)})"; first = {}
    for p, u, _, _ in OUT: first.setdefault(u, p)
    n = ",\n"
    return f"""-- {COURSE}: the course, its 13 units, all 127 skills (one lesson and one question-bank skill each) and the 24-week learning plan.
-- Added as a draft that students cannot see. Written by scripts/digital-sat-math/build.py. Not a migration: run by hand on a database.
-- Safe to repeat; it only adds what is missing. Lesson text and questions then load from the course page ("New content is ready to load").
INSERT INTO courses (title,description,grade,published)
SELECT {q(COURSE)},'A 24-week Digital SAT Math program: 13 units and 127 skills in four levels, from foundations to the hardest questions, with calculator techniques and two-module practice tests.','Grades 9–12 · target 700–800',0
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title={q(COURSE)});

INSERT OR IGNORE INTO course_units (course_id,position,title,description)
SELECT {ID},column1,column2,column3 FROM (VALUES
{n.join(f"  ({first[u]},{q(unit(u))},{q(UNITS[u - 1][1])})" for u in range(1, 14))});

INSERT INTO lessons (course_id,position,title,unit_title,estimated_minutes,objectives,published)
SELECT {ID},column1,column2,column3,column4,column5,1 FROM (VALUES
{n.join(f"  ({p},{q(t)},{q(unit(u))},{minutes.get(t, 0)},{q(objectives.get(t, ''))})" for p, u, t, _ in OUT)})
WHERE NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id={ID} AND l.title=column2);

-- subtopic is the SAT domain: practice tests and the progress page count by it.
INSERT OR IGNORE INTO bank_skills (course_id,unit_id,title,subtopic,ap_topic,lesson_id,position)
SELECT l.course_id,u.id,l.title,d.column2,substr(l.title,1,instr(l.title,' ')-1),l.id,l.position
FROM (VALUES
{n.join(f"  ({q(t)},{q(d)})" for _, _, t, d in OUT)}) d
JOIN lessons l ON l.course_id={ID} AND l.title=d.column1 JOIN course_units u ON u.course_id=l.course_id AND u.title=l.unit_title
WHERE NOT EXISTS (SELECT 1 FROM bank_skills s WHERE s.lesson_id=l.id);

INSERT INTO course_plan_templates (course_id,name,units,extras)
SELECT {ID},'Digital SAT Math: 24 weeks, 3 classes a week',
  (SELECT json_group_array(json_object('unitId',id,'weeks',w,'classes',c)) FROM (SELECT u.id,v.column2 AS w,v.column3 AS c FROM (VALUES
{n.join(f"    ({q(unit(u))},{w},{c})" for u, (w, c) in enumerate(WEEKS, 1))}) v JOIN course_units u ON u.course_id={ID} AND u.title=v.column1 ORDER BY u.position)),
  {q(json.dumps([{"title": t, "weeks": 1} for t in LAST]))}
WHERE NOT EXISTS (SELECT 1 FROM course_plan_templates WHERE course_id={ID});
"""
def page():
    f = os.path.join(ROOT, "public/digital-sat-math.html"); s = open(f, encoding="utf8").read(); e = lambda t: t.replace("&", "&amp;").replace("<", "&lt;")
    stage = [("Stage 1 · Foundation", "Weeks 1–6", range(1, 5)), ("Stage 2 · Medium", "Weeks 7–12", range(5, 9)), ("Stage 3 · Advanced", "Weeks 13–18", range(9, 13)), ("Stage 4 · Challenge and test readiness", "Weeks 19–24", [13])]
    html = "\n".join(f'<h3>{a} <span class="muted">{b}</span></h3>\n' + "\n".join(f'<details><summary>{e(unit(u))} <span class="muted">{len(UNITS[u - 1][2])} skills</span></summary><ul>{"".join(f"<li>{e(t)}</li>" for t, _ in UNITS[u - 1][2])}</ul></details>' for u in us) for a, b, us in stage)
    html += "\n<ul>" + "".join(f"<li>{t}</li>" for t in LAST) + "</ul>"
    s, n = re.subn(r"(<!-- curriculum -->)[\s\S]*?(<!-- /curriculum -->)", lambda m: m[1] + "\n" + html + "\n" + m[2], s); assert n == 1; open(f, "w", encoding="utf8").write(s)
def main():
    read = lambda *n: "".join(open(os.path.join(HERE, f), encoding="utf8").read() for f in n); d = os.path.join(ROOT, "content/digital-sat-math"); os.makedirs(d + "/packs", exist_ok=True)
    pictures.build(os.path.join(ROOT, "public" + IMG)); byunit = {u: lessons(read(*f)) for u, f in FILES.items()}; ls = [l for x in byunit.values() for l in x]; ts = tests(read("test-questions.md", "test-questions-2.md"))  # new sets go last: the answer order of the others then stays
    def save(name, pack): open(f"{d}/packs/{name}.json", "w", encoding="utf8").write(json.dumps(pack, ensure_ascii=False, indent=1) + "\n")
    for u, x in byunit.items():
        assert [l["topic"]["lesson"] for l in x] == [t for _, v, t, _ in OUT if v == u], ("a unit needs all its lessons, in order", u)
        save(f"unit-{u}", {"course": COURSE, "name": unit(u), "create": True, "calculator": 1, "topics": [l["topic"] for l in x]})
    save("test-questions", {"course": COURSE, "name": "Practice test questions", "calculator": 1, "topics": ts})
    open(d + "/course.sql", "w", encoding="utf8").write(sql({l["topic"]["lesson"]: l["minutes"] for l in ls}, {l["topic"]["lesson"]: l["topic"]["objectives"] for l in ls}))
    page(); print(len(OUT), "skills;", len(ls), "lessons;", COUNT["total"], "questions,", COUNT["checked"], "checked by sympy;", sum(len(t["bank"]) for t in ts), "for practice tests")
if __name__ == "__main__": main()
