# Builds content/calculus-2/packs/*.json from the notes here. Run: python3 scripts/calculus-2/build.py
# One file per section, "11.5.md". First line: "# exact lesson title | objective.|objective". Notes follow, then quiz lines:
# A line "@objectives" (after the introduction) becomes the box with the objectives.
#   ? L|M|H N|C stem ;; right ;; wrong ;; wrong ;; wrong ;; explanation %% computed ~ claimed     (same as scripts/ap-calculus/build.py)
# "11.5-homework.md" (optional) is an interactive worksheet in the format of the worksheet skill; its first line is the === header ===;
# lines "%% computed ~ answer" in it are checked and left out.
import json, pathlib, random, re, sys
here = pathlib.Path(__file__).parent; root = here.parent.parent
sys.path.insert(0, str(here.parent / "ap-calculus")); import build as ap  # the answer checker of the AP Calculus course
LV = {"L": "easy", "M": "medium", "H": "hard"}; chapters = json.loads((root / "content/calculus-2/course.json").read_text())["chapters"]; packs = {}
for f in sorted(here.glob("[0-9]*.md"), key=lambda f: [int(x) for x in re.findall(r"\d+", f.name)[:2]]):
    if f.stem.endswith("-homework"): continue
    head, *rest = f.read_text().split("\n"); title, goals = head[2:].split(" | ", 1); notes, qs = [], []
    for ln in rest:
        if not ln.startswith("? "): notes.append(ln); continue
        body, ck = ap.cut(ln[6:]); p = [s.strip() for s in body.split(" ;; ")]; where = f"{f.stem} Q{len(qs) + 1}"
        assert len(p) == 6 and len(set(p[1:5])) == 4, where
        if ck: ap.check(ck, where)
        w = p[2:5]; random.Random(where).shuffle(w); at = random.Random(f"{f.stem} block {len(qs) // 4}").sample(range(4), 4)[len(qs) % 4]; w.insert(at, p[1])
        qs.append({"difficulty": LV[ln[2]], "calculator": int(ln[4] == "C"), "stem": p[0], "choices": w, "correctIndex": at, "explanation": p[5]})
    assert len(qs) >= 10, (f.stem, len(qs)); no = f.stem.split(".")[0]
    pack = packs.setdefault(no, {"course": "Calculus II", "name": f"Chapter {no}: {chapters[no]}", "topics": [], "sheets": []})
    pack["topics"].append({"lesson": title, "focus": "\n".join(notes).strip().replace("@objectives", ":::objectives\n" + "\n".join("- " + g for g in goals.split("|")) + "\n:::\n"), "objectives": "\n".join(goals.split("|")), "questions": qs, "frqs": []})
    hw = here / f"{f.stem}-homework.md"
    if hw.exists():
        h, src = hw.read_text().split("\n", 1); name, kind, course, lesson = [x.strip() for x in h.strip("= ").split("|")]; assert (kind, course, lesson) == ("homework", "Calculus II", title), h
        pack["sheets"].append({"lesson": title, "title": name, "kind": kind, "source": "\n".join(l for l in src.split("\n") if not l.startswith("%% ")).strip()})
        for l in src.split("\n"):
            if l.startswith("%% "): ap.check(l[3:], f"{f.stem} homework")
for no, pack in packs.items():
    (root / f"content/calculus-2/packs/chapter-{no}.json").write_text(json.dumps(pack, ensure_ascii=False, indent=1) + "\n"); print(pack["name"], len(pack["topics"]), "lessons,", sum(len(t["questions"]) for t in pack["topics"]), "questions,", len(pack["sheets"]), "homework")
# All video scripts in one file, for the Content status page (cloudflare/lesson-activity.ts).
V = root / "content/calculus-2/videos"; scripts = {f.stem: json.loads(f.read_text()) for f in sorted(V.glob("[0-9]*.json"))}
(V / "index.json").write_text(json.dumps(scripts, ensure_ascii=False, indent=1) + "\n"); print("video scripts:", ", ".join(scripts))
if ap.BAD: sys.exit("DO NOT MATCH:\n" + "\n".join(map(str, ap.BAD)))
print("answers checked by computer:", ap.CHECKED)
