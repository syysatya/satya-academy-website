# AP Calculus quizzes: how to add the next unit

Goal (asked by Satya, December 2026): every topic in Units 1 to 10 has at least 15 AP-style multiple-choice questions and a free response.
`u1-more.md` (Unit 1) is the approved model for style, level and length. A unit is finished when `u<N>-more.md` exists.
The next unit is the lowest N from 2 to 10 without that file.

## Write `scripts/ap-calculus/u<N>-more.md`
One `# <exact topic title> | more` block for every topic in `u<N>.md`, BC-only topics too. The format is explained at the top of `build.py`. For each topic:
- **10 new multiple-choice questions** (the topic already has 5). Read those 5 first and do not repeat them.
- About 2 easy, 5 medium, 3 hard. **2 or 3 calculator questions** (`C`) that really need a calculator; the rest `N`. The 2027 exam is 29 no-calculator and 13 calculator questions.
- Mix formulas, graphs, tables, words in context, "which must be true" and "what is wrong with this work". Use tables and graphs where the topic needs them: about 6 to 10 new graphs in a unit.
- Wrong choices come from real student mistakes. One clearly correct answer. Explanations are short and in plain English, for students whose first language may not be English.
- **One free response with 4 marking points** and Parts A, B, C, as in Unit 1. Skip it for a topic that already has a 9-point one in `u<N>.md`.
- Add `%% computed ~ claimed` to every question with a number or formula to check. It must recompute the answer from the problem, not repeat the answer.
- Original questions only. Never copy released AP questions, textbooks or websites. Use the College Board Course and Exam Description for scope.

## Graphs
Draw them at the end of `graphs.py` with `pic`, `seg` and `fn`, named `u<N>-<name>.svg`, and use `[[<name> <label>]]` in a question
(in a free response write the full picture link). Look at every new picture before using it, and read the answers off the picture again.

## Check (all must pass)
1. `python3 scripts/ap-calculus/graphs.py` then `python3 scripts/ap-calculus/build.py` (it recomputes the answers; needs numpy, scipy, sympy, matplotlib)
2. `check-tex.mjs` (its first lines say how to run it)
3. `node --test tests/ap-calculus.test.mjs tests/course-packs.test.mjs`
4. Solve again, without looking at the key, every question that has no `%%` check.

The tests count questions by themselves; no numbers to change. Only the new unit's pack and new pictures should differ in `git diff --stat`.
