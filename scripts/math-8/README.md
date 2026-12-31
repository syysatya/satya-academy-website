# Math 8 IM
Follows the free Open Up Resources 6–8 Math curriculum, Grade 8 (authored by Illustrative Mathematics, CC BY 4.0): 9 units, 126 lessons. Keep the credit line on every lesson and worksheet.

- `outline.txt`: units, lessons, short descriptions and goals. `python3 scripts/math-8/build.py` turns it into `content/math-8/packs/unit-N.json`; the course page's **Load content** button loads them.
- `content/math-8/worksheets/unit-1.json`: the interactive worksheets (Class Notes and Practice) of Unit 1, with the original questions and diagrams of the curriculum. **Load content** adds the ones the course does not have yet, and never changes one that is there. Pictures are in `public/course-img/math-8/`.
- `worksheets/pack.py` writes that file from finished work folders; `worksheets/kit.py` has the moves, drawings and answer blanks. For the next unit, add its file to the `math8_N` line in `cloudflare/course-packs.ts`, as for Unit 1.
- `worksheets/u1_a.py`: an earlier set for 1.1 to 1.5 with new questions, no longer used on the site.
