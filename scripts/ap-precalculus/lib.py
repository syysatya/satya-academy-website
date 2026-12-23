# Helpers for writing a course pack (see unit1.py).
import random
TOPICS = []
D = {"L": "easy", "M": "medium", "H": "hard"}
import re
def _t(s): return re.sub(r"^\*\*\((Use a graphing calculator|Graphing calculator required|No calculator)\.\)\*\*\s*", "", s).replace("¶", "\n\n").strip()
def T(a, xs, b, ys):
    # Function names stay in maths, plain numbers too, so tables read like the exam's.
    return "\n".join(["| $%s$ | %s |" % (a, " | ".join("$%s$" % x for x in xs)), "|---" * (len(xs) + 1) + "|", "| $%s$ | %s |" % (b, " | ".join("$%s$" % y for y in ys))])
def topic(title, tags, focus):
    TOPICS.append({"lesson": title, "tags": [[D[t[0]], int(t[1])] for t in tags.split()], "focus": focus.strip(), "questions": [], "frqs": []})
def Q(d, calc, stem, correct, wrong, expl):
    tp = TOPICS[-1]; assert len(wrong) == 3 and len({correct, *wrong}) == 4, stem
    n = len(tp["questions"]); pos = (n * 3 + len(TOPICS)) % 4  # spreads the right answer evenly over A-D
    rnd = random.Random(tp["lesson"] + str(n)); w = wrong[:]; rnd.shuffle(w)
    w.insert(pos, correct)
    tp["questions"].append({"difficulty": D[d], "calculator": calc, "stem": _t(stem), "choices": w, "correctIndex": pos, "explanation": _t(expl)})
def F(kind, calc, d, stem, rubric, solution):
    assert len(rubric) == 6
    TOPICS[-1]["frqs"].append({"kind": kind, "calculator": calc, "difficulty": D[d], "stem": _t(stem).replace("\n(i", "\n\n(i").replace("\n\n\n", "\n\n"), "rubric": [{"points": 1, "criterion": r} for r in rubric], "solution": _t(solution)})
BAD = []
def ck(*pairs, tol=6e-4):
    # Checks the numbers quoted in the question just above: ck((computed, quoted), ...)
    for a, b in pairs:
        if abs(complex(a) - complex(b)) > tol: BAD.append((TOPICS[-1]["lesson"], len(TOPICS[-1]["questions"]), a, b))
