# Calculus II: how to finish the next section (short guide for a session)

Model: **11.5** (`11.5.md`, `11.5-homework.md`, `videos/v11_5.py`). The site already has the tabs, all 36 tools, tracking and the Content status tab: only content is missing.
Textbook titles: `content/calculus-2/course.json`. The first line of a section file must be the exact lesson title **on the site**. Own words, own numbers, own pictures: never copy the book.

1. **Lesson and quiz:** `<no>.md`. Order: introduction, `@objectives`, what you should already know, words and theorems, ideas, 4 or 5 worked examples, common mistakes, guided practice, exercises with answers, summary, then 12 quiz lines (3 easy, 6 medium, 3 hard) with a `%%` check wherever a number can be computed.
2. **Homework:** `<no>-homework.md`, about 7 questions, in the format of the worksheet skill. Build it once with the skill's tool: it must say OK. Class Notes and Practice come from the daily worksheet task, not from here.
3. `python3 scripts/calculus-2/build.py` (must not say DO NOT MATCH). A new chapter: import its `content/calculus-2/packs/chapter-N.json` in `cloudflare/course-packs.ts`.
4. **Video** (3:30 to 4:00): `sh scripts/calculus-2/videos/setup.sh`, copy `videos/*.py` to `/tmp/v`, write `v<no>.py` (10 scenes, about 480 spoken words, formulas as words in the narration), `python3 video.py v<no> stills`, look at the pictures, then `python3 video.py v<no>` in the foreground (about 5 minutes). Copy the `.json` it makes to `content/calculus-2/videos/<no>.json` and add it to `SCRIPTS` in `cloudflare/lesson-activity.ts`. Thumbnail: `thumb.py`. Send the mp4, srt and png to Satya; he uploads them to YouTube and pastes the link into the lesson's video field.
5. `node --test tests/*.test.mjs` (one old failure: "dry run counts new units and topics"). Pull request to `staging`.
