# Builds the AP Calculus AB and BC packs from the notes in u0.md ... u10.md, and re-computes every checked answer.
# Run: python3 scripts/ap-calculus/build.py [--partial]
#   # Title | objectives          a topic; its notes follow
#   ? L|M|H N|C stem ;; right ;; wrong ;; wrong ;; wrong ;; explanation %% a ~ b ; c ~ d     (N = no calculator, C = calculator)
#   u1-more.md holds extra questions for the same topics; in u3-more.md [[chain f]] puts in the picture u3-chain.svg (graphs.py). See README.md
#   ! N|C kind, stem lines, "- marking point" lines, ">" and the solution        a free-response question
import json, pathlib, random, re, sys
import numpy as np, sympy as sp
from sympy import *
import re  # sympy has its own "re"
here = pathlib.Path(__file__).parent; root = here.parent.parent; sys.path.insert(0, str(here))
x, y, t, n, k = symbols("x y t n k", positive=True); th = t; R = Rational
UNITS = {0: "The AP Calculus Exam", 1: "Limits and Continuity", 2: "Differentiation: Definition and Fundamental Properties", 3: "Differentiation: Composite, Implicit, and Inverse Functions", 4: "Contextual Applications of Differentiation", 5: "Analytical Applications of Differentiation",
         6: "Integration and Accumulation of Change", 7: "Differential Equations", 8: "Applications of Integration", 9: "Parametric Equations, Polar Coordinates, and Vector-Valued Functions", 10: "Infinite Sequences and Series"}
BC_ONLY = {"6.11", "6.12", "6.13", "7.5", "7.9", "8.13"}
def d(e, v=x): return diff(e, v)
def D(e, a, v=x): return diff(e, v).subs(v, a)
def I(e, a, b, v=x):
    from scipy.integrate import quad
    return quad(lambdify(v, sympify(e), "numpy"), float(a), float(b) if b != oo else np.inf, limit=300)[0]
def crossings(e, a, b):
    s = np.sign(lambdify(x, e, "numpy")(np.linspace(a, b, 20001)[1:-1])); s = s[s != 0]; return int((np.diff(s) != 0).sum())
ENV = {**{q: getattr(sp, q) for q in dir(sp) if not q.startswith("_")}, **globals()}; BAD = []; CHECKED = 0
def check(expr, where):
    global CHECKED
    for part in expr.split(" ; "):
        a, b = (sympify(eval(s, ENV)) for s in part.split(" ~ "))
        CHECKED += 1
        for v in (0.37, 0.81):
            f = [complex(sp.N(e.subs({s: v for s in e.free_symbols}))) for e in (a, b)]
            if abs(f[0] - f[1]) > 6e-4 * max(1, abs(f[1])): BAD.append((where, part.strip(), f)); break
LV = {"L": "easy", "M": "medium", "H": "hard"}
def cut(s): return s.split(" %% ") if " %% " in s else (s, None)
PIC = lambda s, u: re.sub(r"\[\[(\S+) ([^\]]+)\]\]", lambda m: f"¶¶![Graph of {m[2]}](/course-img/ap-calc/u{u}-{m[1]}.svg)¶¶", s)
def parse(u, more=False):
    topics, cur, frq = [], None, None
    for ln in PIC((here / f"u{u}{'-more' if more else ''}.md").read_text(), u).split("\n"):
        if ln.startswith("# "):
            ti, ob = ln[2:].split(" | "); frq = None; no = ti.split(" ")[0]
            cur = {"lesson": ti, "objectives": ob, "bc": u > 8 or no in BC_ONLY, "notes": [], "questions": [], "frqs": []}; topics.append(cur)
        elif ln.startswith("? "):
            body, ck = cut(ln[6:]); p = [s.strip().replace("¶", "\n") for s in body.split(" ;; ")]; where = f"{cur['lesson'][:5]} Q{len(cur['questions']) + 1}"
            assert len(p) == 6 and len(set(p[1:5])) == 4, (where, len(p)); assert ln[2] in LV and ln[4] in "NC", where
            m = len(cur["questions"]); pos = (m * 3 + len(topics) + u) % 4; w = p[2:5]; random.Random(where).shuffle(w); w.insert(pos, p[1])
            if ck: check(ck, where)
            cur["questions"].append({"difficulty": LV[ln[2]], "calculator": int(ln[4] == "C"), "stem": p[0], "choices": w, "correctIndex": pos, "explanation": p[5]})
        elif ln.startswith("! "): frq = {"kind": ln[4:], "calculator": int(ln[2] == "C"), "difficulty": "hard", "stem": [], "rubric": [], "solution": None}; cur["frqs"].append(frq)
        elif frq is not None:
            if frq["solution"] is not None:
                if ln.startswith("%% "): check(ln[3:], cur["lesson"][:5] + " FRQ")
                else: frq["solution"].append(ln)
            elif ln == ">": frq["solution"] = []
            elif ln.startswith("- "): frq["rubric"].append({"points": 1, "criterion": ln[2:]})
            else: frq["stem"].append(ln)
        else: cur["notes"].append(ln)
    for c in topics:
        c["focus"] = "\n".join(c.pop("notes")).strip()
        for q in c["frqs"]:
            q["stem"], q["solution"] = "\n".join(q["stem"]).strip(), "\n".join(q["solution"]).strip()
            assert len(q["rubric"]) == (4 if more else 9), (c["lesson"], len(q["rubric"]))
            q["stem"] = re.sub(r" \(ii\)", "\n\n(ii)", q["stem"])
    return topics
if __name__ == "__main__":
    out = root / "content/ap-calculus/packs"; out.mkdir(parents=True, exist_ok=True); tot = [0, 0, 0]
    old = json.loads((root / "content/ap-calculus-ab/unit-1-limits-and-continuity.json").read_text())
    for u, name in UNITS.items():
        if not (here / f"u{u}.md").exists(): assert "--partial" in sys.argv; continue
        topics = parse(u)
        if u == 1:  # Unit 1 was written earlier; keep it word for word and add the free-response question
            extra = {c["lesson"]: c for c in topics}
            topics = [{"lesson": l["title"], "objectives": l.get("objectives", ""), "bc": False, "focus": l["content"], "questions": [{"difficulty": "", "calculator": 0, **{f: q[f] for f in ("stem", "choices", "correctIndex", "explanation")}} for q in l["questions"]],
                       "frqs": extra[l["title"]]["frqs"] if l["title"] in extra else []} for l in old]
        else: assert all(len(c["questions"]) == 5 and len(c["focus"]) > 250 for c in topics), [(c["lesson"], len(c["questions"])) for c in topics if len(c["questions"]) != 5]
        if (here / f"u{u}-more.md").exists():  # more questions, so a topic has at least 15: multiple choice with and without calculator, and a short free response
            for m in parse(u, True):
                c = next(q for q in topics if q["lesson"] == m["lesson"])
                # Questions already on the site get a level and "No calculator" label too ("existing" makes the loader label them instead of adding them again).
                old_ones = [q for q in c["questions"] if not q["difficulty"]]
                for i, q in enumerate(old_ones): q["difficulty"] = "easy" if i < 2 else "medium"
                if old_ones: c["existing"] = [{k: q[k] for k in ("stem", "difficulty", "calculator")} for q in old_ones]
                c["questions"] += m["questions"]; c["frqs"] = m["frqs"] + c["frqs"]
                assert len(c["questions"]) >= 15, (c["lesson"], len(c["questions"]))
                assert len({q["stem"] for q in c["questions"]}) == len(c["questions"]), c["lesson"]
        (out / f"unit-{u}.json").write_text(json.dumps({"name": f"Unit {u}: {name}", "topics": topics}, ensure_ascii=False, indent=1) + "\n")
        c = [len(topics), sum(len(q["questions"]) for q in topics), sum(len(q["frqs"]) for q in topics)]; tot = [a + b for a, b in zip(tot, c)]; print(f"Unit {u}", c)
    print("Total topics, questions, free response:", tot, "| answers re-computed:", CHECKED)
    if BAD: sys.exit("DO NOT MATCH:\n" + "\n".join(map(str, BAD)))
