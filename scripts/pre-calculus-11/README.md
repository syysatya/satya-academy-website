# Pre-Calculus 11 (BC)
Each `chN.txt` holds one chapter. `build.py` turns them into `content/pre-calculus-11/packs/unit-N.json`, draws the pictures, and stops if any answer check fails.

- `= name` chapter, `# title` lesson, `> text` short description, `>> text` key idea (`¶` is a new paragraph)
- Question, on one line: `L0 stem ;; right answer ;; wrong ;; wrong ;; wrong ;; explanation @@ check`. L/M/H is the level, 1 means calculator.
- Written question: `F1 stem ;; 4 rubric lines ;; solution @@ check`
- `{{name|alt text}}` is a picture from `graphs.py`. The check is Python that must be true (`eq`, `near` and `roots` are in `build.py`).

Run: `python3 scripts/pre-calculus-11/build.py`
