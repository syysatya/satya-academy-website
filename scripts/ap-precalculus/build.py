# Builds the course packs and their graphs. Run: python3 scripts/ap-precalculus/build.py
import json, pathlib, re, sys
here = pathlib.Path(__file__).parent; root = here.parent.parent; sys.path.insert(0, str(here))
import lib, unit1, graphs
base = json.loads((root / "content/ap-precalculus/unit-1-polynomial-and-rational-functions.json").read_text())
old = {l["title"]: [q["stem"] for q in l["questions"]] for l in base}
for t in lib.TOPICS:
    assert len(t["tags"]) == len(old[t["lesson"]]), t["lesson"]
    t["existing"] = [{"stem": s, "difficulty": d, "calculator": c} for s, (d, c) in zip(old[t["lesson"]], t.pop("tags"))]
out = {"course": "AP Precalculus", "name": "Unit 1: Polynomial and Rational Functions", "topics": lib.TOPICS}
(root / "content/ap-precalculus/packs/unit-1.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
graphs.build(root / "public/course-img/ap-precalc")
qs = [q for t in lib.TOPICS for q in t["questions"]]
print(len(lib.TOPICS), "topics,", len(qs), "questions,", sum(q["calculator"] for q in qs), "calculator,", sum(len(t["frqs"]) for t in lib.TOPICS), "free response")
