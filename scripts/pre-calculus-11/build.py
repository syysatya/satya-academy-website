# Builds the Pre-Calculus 11 course packs and pictures from chN.txt (format: README.md). Run: python3 scripts/pre-calculus-11/build.py
import json, pathlib, random, re, sys
import sympy as sp
here = pathlib.Path(__file__).parent; root = here.parent.parent; sys.path.insert(0, str(here))
import graphs
D = {"L": "easy", "M": "medium", "H": "hard"}
ENV = {k: getattr(sp, k) for k in dir(sp) if not k.startswith("_")}
ENV.update({c: sp.Symbol(c, positive=True) for c in "abcdhkmnpqrstvwyz"}); x = ENV["x"] = sp.Symbol("x", real=True)
def near(p, q, tol=.006): return abs(complex(sp.N(p)) - complex(sp.N(q))) <= tol
def eq(p, q):  # equal as expressions: compared at several points
    d = sp.sympify(p) - sp.sympify(q); fr = sorted(d.free_symbols, key=str); rnd = random.Random(7)
    return all(abs(complex(sp.N(d.subs({f: sp.Rational(rnd.randint(11, 60), 7) for f in fr}), 30))) < 1e-9 for _ in range(4))
def roots(e): return sorted(sp.solveset(e, x, sp.S.Reals), key=lambda r: float(r))
rad = sp.pi / 180
sind, cosd, tand = (lambda d: sp.sin(d * rad)), (lambda d: sp.cos(d * rad)), (lambda d: sp.tan(d * rad))
asind, acosd, atand = (lambda v: sp.N(sp.asin(v) / rad)), (lambda v: sp.N(sp.acos(v) / rad)), (lambda v: sp.N(sp.atan(v) / rad))
def pmt(pv, i, n): return pv * i / (1 - (1 + i)**-n)
def fv(p, i, n): return p * ((1 + i)**n - 1) / i
ENV.update(near=near, eq=eq, roots=roots, sind=sind, cosd=cosd, tand=tand, asind=asind, acosd=acosd, atand=atand, pmt=pmt, fv=fv)
bad, used, stats, pos, checked = [], set(), [], 0, 0
def pic(m): used.add(m[1]); return f"![{m[2]}](/course-img/pre-calculus-11/{m[1]}.svg)"
def md(s): return re.sub(r"\{\{([a-z0-9-]+)\|([^}]+)\}\}", pic, s).replace("¶", "\n\n").replace("⏎", "\n").strip()
for n in range(1, 10):
    name, topics = "", []
    for line in (here / f"ch{n}.txt").read_text().splitlines():
        if not line.strip(): continue
        if line[0] == "=": name = f"Chapter {n}: {line[2:]}"; continue
        if line[0] == "#": topics.append({"lesson": f"{n}.{len(topics) + 1} {line[2:]}", "position": pos, "focus": "", "questions": [], "frqs": []}); pos += 1; continue
        t = topics[-1]
        if line.startswith(">>"): t["focus"] += f"\n\n:::key\n{md(line[3:])}\n:::"; continue
        if line[0] == ">": t["focus"] = "## In this lesson\n" + md(line[2:]); continue
        line, _, check = line.partition(" @@ "); d, calc, rest = line[0], int(line[1]), line[3:]; f = [md(s) for s in rest.split(" ;; ")]
        if check:
            checked += 1
            try: ok = eval(check, dict(ENV))
            except Exception as e: ok = repr(e)
            if ok is not True and ok is not sp.true: bad.append((t["lesson"], f[0][:70], check, ok))
        if d == "F":
            assert len(f) == 6, line; t["frqs"].append({"kind": "Written response", "calculator": calc, "difficulty": "hard", "stem": f[0], "rubric": [{"points": 1, "criterion": r} for r in f[1:5]], "solution": f[5]}); continue
        assert len(f) == 6 and len(set(f[1:5])) == 4, line
        k = len(t["questions"]); at = (k * 3 + pos) % 4; w = f[2:5]; random.Random(t["lesson"] + str(k)).shuffle(w); w.insert(at, f[1])
        t["questions"].append({"difficulty": D[d], "calculator": calc, "stem": f[0], "choices": w, "correctIndex": at, "explanation": f[5]})
    for t in topics:
        test = t["lesson"].endswith("Practice Test")
        if (len(t["questions"]), len(t["frqs"])) != ((15, 2) if test else (8, 0)): bad.append((t["lesson"], "count", len(t["questions"]), len(t["frqs"])))
        if not t["focus"]: bad.append((t["lesson"], "no description"))
    (root / f"content/pre-calculus-11/packs/unit-{n}.json").write_text(json.dumps({"course": "Pre-Calculus 11", "name": name, "create": True, "topics": topics}, ensure_ascii=False, indent=1) + "\n")
    stats.append((name, len(topics), sum(len(t["questions"]) for t in topics)))
drawn = graphs.build(root / "public/course-img/pre-calculus-11")
if used - drawn: bad.append(("pictures missing", used - drawn))
if drawn - used: bad.append(("pictures not used", drawn - used))
print(*stats, sep="\n"); print(sum(s[1] for s in stats), "lessons,", sum(s[2] for s in stats), "questions,", checked, "checked,", len(drawn), "pictures")
if bad: print(*bad, sep="\n"); sys.exit(1)
