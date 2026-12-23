# Builds the course packs and their graphs. Run: python3 scripts/ap-precalculus/build.py
import json, pathlib, sys
here = pathlib.Path(__file__).parent; root = here.parent.parent; sys.path.insert(0, str(here))
import lib, graphs
UNITS = [(1, "Unit 1: Polynomial and Rational Functions", "unit-1-polynomial-and-rational-functions"),
         (2, "Unit 2: Exponential and Logarithmic Functions", "unit-2-exponential-and-logarithmic-functions"),
         (3, "Unit 3: Trigonometric and Polar Functions", "unit-3-trigonometric-and-polar-functions"),
         (4, "Unit 4: Parameters, Vectors, and Matrices", "unit-4-parameters-vectors-and-matrices")]
for n, name, file in UNITS:
    start = len(lib.TOPICS); __import__(f"unit{n}"); topics = lib.TOPICS[start:]
    base = json.loads((root / f"content/ap-precalculus/{file}.json").read_text())
    old = {l["title"]: [q["stem"] for q in l["questions"]] for l in base}
    assert [t["lesson"] for t in topics] == [l["title"] for l in base]
    for t in topics:
        assert len(t["tags"]) == len(old[t["lesson"]]) and len(t["questions"]) == 10 and len(t["frqs"]) == 1, t["lesson"]
        t["existing"] = [{"stem": s, "difficulty": d, "calculator": c} for s, (d, c) in zip(old[t["lesson"]], t.pop("tags"))]
    (root / f"content/ap-precalculus/packs/unit-{n}.json").write_text(json.dumps({"course": "AP Precalculus", "name": name, "topics": topics}, ensure_ascii=False, indent=1) + "\n")
    qs = [q for t in topics for q in t["questions"]]
    print(name, "|", len(topics), "topics,", len(qs), "questions,", sum(q["calculator"] for q in qs), "calculator")
if lib.BAD: sys.exit("Quoted answers that do not match: " + repr(lib.BAD))
out = root / "public/course-img/ap-precalc"; graphs.build(out); graphs.build23(out); graphs.build4(out)
