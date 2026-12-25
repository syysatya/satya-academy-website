"""Builds content/python-for-beginners/packs/unit-N.json from unitN.py. Run: python3 scripts/python-for-beginners/build.py 1
Each question is (level, text, code, answer, [3 wrong answers], explanation, check).
check "out": the code is run and its output must be the answer ("out:Asha|12" types Asha, then 12, at input()). check "err": running it must stop with the error named in the answer."""
import importlib, json, pathlib, random, subprocess, sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))
LEVEL = {"L": "easy", "M": "medium", "H": "hard"}


def run(code, typed=""):
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, timeout=10, input=typed)
    return r.stdout.rstrip("\n"), r.stderr.strip().split("\n")[-1]


def question(q, slot):
    level, text, code, answer, wrong, why, check = q
    if check:
        check, _, typed = check.partition(":")
        out, err = run(code, typed.replace("|", "\n"))
        want = answer.strip("`")
        if check == "out":
            assert not err and out == want, (text, code, out, err, want)
        else:
            assert err.split(":")[0] == want, (text, code, err, want)
    assert len({answer, *wrong}) == 4, text
    choices = list(wrong)
    choices.insert(slot, answer)
    return {"difficulty": LEVEL[level], "stem": text + (f"\n\n```\n{code}\n```" if code else ""), "choices": choices, "correctIndex": slot, "explanation": why}


def build(n):
    u = importlib.import_module(f"unit{n}")
    topics = []
    for i, t in enumerate(u.TOPICS):
        slots = [0, 1, 2, 3] * 3 + [0, 2, 3]  # answers spread evenly over A-D
        random.Random(f"{n}.{i}").shuffle(slots)
        assert [q[0] for q in t["quiz"]] == ["L"] * 5 + ["M"] * 5 + ["H"] * 5, t["lesson"]
        topics.append({"lesson": t["lesson"], "position": u.FIRST + i, "objectives": "\n".join(t["objectives"]), "focus": t["notes"].strip(),
                       "questions": [question(q, s) for q, s in zip(t["quiz"], slots)], "frqs": []})
    pack = {"course": "Python for Beginners", "name": u.NAME, "create": True, "topics": topics}
    out = HERE.parents[1] / f"content/python-for-beginners/packs/unit-{n}.json"
    out.write_text(json.dumps(pack, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    print(out.name, [(t["lesson"], len(t["questions"])) for t in topics])


if __name__ == "__main__":
    for arg in sys.argv[1:]:
        build(int(arg))
