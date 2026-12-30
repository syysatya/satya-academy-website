# Making the lesson videos of one unit (short guide for a session)

**Next unit:** the lowest number from 2 to 16 that has a `../unit-N.md` but no `uN_*.py` here.

1. `sh scripts/power-bi/videos/setup.sh`, then work in `/tmp/v`. Read `common.py` and `l13.py` as the model.
2. Write one file for each lesson: `uN_1.py` … with `NAME` ("2.1 Title"), `OUT` ("2-1-short-name") and `SCENES`. A scene is (dark background?, HTML, [spoken steps]). Parts with `data-s=k` appear with step k. `title("2.1", "Title", unit=2)`. In `cards`, a head that starts with `*` is solid blue.
   - 3:30 to 4:15 minutes, about 560 spoken words, 8 or 9 scenes: title, a question from real life, the idea, an example, "your turn" with 3 seconds to think (`("text", 3)`), common mistakes, Remember.
   - The content comes from the finished lesson in `../unit-N.md`. Simple English, short sentences. No end screen. Do not say "Satya Academy" aloud.
   - Colours: navy, blue and white only, never orange (Satya's choice, also where the task text allows it). Use dark text or `.ok` sparingly; no red.
   - Never imitate the Power BI screen. For a hands-on lesson, show the plan and the steps, and say that students follow along in Power BI.
3. `python3 video.py u2_1 stills` for each: no OVERFLOW may be printed. Look at one contact sheet of the last step of all scenes. New abbreviations: add how they are spoken to `SAY` in `video.py`.
4. `python3 video.py u2_1` renders to `/home/claude/videos/` (1 to 3 minutes each: run two in one command, timeout 600 s). The voice is `am_michael`, speed 1.0: approved, do not change it.
5. `python3 thumb.py 2.1 "First line" "Second line" "Word" "*Word" "Word"` for each.
6. Send the files with SendUserFile: videos, `.srt` files, thumbnails. Give a YouTube title for each and one description. Commit the new `uN_*.py` files (not the videos) on `feature/power-bi-units`.
