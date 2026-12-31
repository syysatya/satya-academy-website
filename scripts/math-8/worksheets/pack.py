"""Puts finished worksheets into the site. Run: python3 scripts/math-8/worksheets/pack.py <unit> <work folder> [<work folder> ...]
Each folder holds sheet.md and graphs.json (see kit.py). Writes content/math-8/worksheets/unit-<unit>.json, and the pictures to public/course-img/math-8/.
Load content adds the worksheets that a course does not have yet; one that is already there is never changed."""
import json, pathlib, re, sys
from PIL import Image
root = pathlib.Path(__file__).parents[3]; unit = sys.argv[1]; img = root / "public/course-img/math-8"; img.mkdir(parents=True, exist_ok=True); out = []
for folder in map(pathlib.Path, sys.argv[2:]):
    pics = {g["n"]: g["file"] for g in json.loads((folder / "graphs.json").read_text())}
    parts = re.split(r"^===\s*(.+?)\s*===\s*$", (folder / "sheet.md").read_text(encoding="utf8"), flags=re.M)
    for head, body in zip(parts[1::2], parts[2::2]):
        title, kind, _, lesson = [x.strip() for x in head.split("|")]; no = lesson.split()[0].replace(".", "-"); k = 0
        def pic(m):
            global k; k += 1; name = f"{no}-{kind}-{k}.webp"; im = Image.open(pics[int(m[1])]).convert("RGB")
            if im.width > 1100: im = im.resize((1100, round(im.height * 1100 / im.width)), Image.LANCZOS)
            im.save(img / name, lossless=True, method=6); return f"![](/course-img/math-8/{name})"
        out.append({"lesson": lesson, "title": title, "kind": kind, "source": re.sub(r"\[graph (\d+)\]", pic, body).strip()})
key = lambda s: ([int(x) for x in s["lesson"].split()[0].split(".")], s["kind"]); out.sort(key=key)
dest = root / f"content/math-8/worksheets/unit-{unit}.json"; dest.parent.mkdir(exist_ok=True)
dest.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf8"); print(len(out), "worksheets,", sum(s["source"].count("![") for s in out), "pictures")
