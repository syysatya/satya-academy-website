"""Math 8 IM: turns outline.txt into content/math-8/packs/unit-N.json. Run: python3 scripts/math-8/build.py
outline.txt: "= unit name", then "lesson | short description | goal; goal" in teaching order. The names follow the free
Open Up Resources 6-8 Math curriculum (Grade 8, CC BY 4.0); the descriptions are ours, and every lesson carries the credit line."""
import json, pathlib
here = pathlib.Path(__file__).parent; out = here.parents[1] / "content/math-8/packs"
SITE = "https://access.openupresources.org/curricula/our6-8math-v1/8/students"
# Names of these topics as they already are in the course on the site; the loader renames them and keeps their ids.
WAS = {"3.8": "Translating to y=mx+b", "3.9": "Slopes Don’t Have to be Positive", "5.22": "Volume As a Function of . . .", "2.3": "Dilations with No Grid", "5.11": "Filling Containers",
       "6.11": "Gone in 30 Seconds", "8.5": "Reasoning about Square Roots"}
units = []
for line in (here / "outline.txt").read_text(encoding="utf8").splitlines():
    if line.startswith("= "): units.append((line[2:], [])); continue
    if line.strip():
        t, d, g = [x.strip() for x in line.split(" | ")]; units[-1][1].append((t, d, g))
pos = 0
for u, (name, lessons) in enumerate(units, 1):
    topics = []
    for n, (t, d, g) in enumerate(lessons, 1):
        no = f"{u}.{n}"
        credit = f"*Adapted from [Open Up Resources 6–8 Math, Grade 8, Unit {u}, Lesson {n}]({SITE}/{u}/{n}.html), authored by Illustrative Mathematics, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Descriptions, worksheets and drawings are our own versions.*"
        topics.append({"lesson": f"{no} {t}", "position": pos, "was": WAS.get(no, t), "objectives": "\n".join(x.strip() for x in g.split(";")),
                       "focus": f"## In this lesson\n{d}\n\n{credit}", "questions": [], "frqs": []}); pos += 1
    (out / f"unit-{u}.json").write_text(json.dumps({"course": "Math 8 IM", "name": name, "create": True, "topics": topics}, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
print(pos, "lessons in", len(units), "units")
