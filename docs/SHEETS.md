# Interactive sheets (class board)

A sheet is a lesson worksheet written as a plain-text `.md` file. In class, the teacher adds it with **＋ → 📝 Sheet**.
The site draws it as A4 pages at the end of the board, in a new 📝 tab. Teacher and student write on it with the usual pen,
and it is saved with the class notes like any board page.

Files: `public/sheet.js` (turns the text into pages), `public/markdown.js` (maths and formatting),
`public/class-board.html` (Sheet menu, My folders insert), sample `public/sheets/sample-ap-precalc-1-1.md`.
Teachers can keep sheets in **My folders** (upload the `.md` file) and press **Insert** in class.

## Format

```
title: 1.1 Change in Tandem
course: AP Precalculus
unit: Unit 1 · Polynomial and Rational Functions

:::objectives
- Describe how the output of a function changes as the input changes.
:::

:::wedo 1a
Teacher-led question. Maths in dollars: $f(x) = x^2$, display maths in $$...$$. Tables, lists and **bold** work.
:::

:::yourturn 2a
Student question.
:::

:::answer
Answers stay in the file for the teacher and are never shown on the sheet.
:::

+++

:::challenge 3
Stretch question.
[space 400]
:::
```

| Rule | What it does |
|---|---|
| `title:` `course:` `unit:` (first lines) | Header on every page |
| `:::objectives` | "By the end of this lesson, I will be able to" box |
| `:::wedo 1a` | Blue teacher-led block with writing space under it |
| `:::yourturn 2a` | Green student block with writing space under it |
| `:::challenge 3` | Orange stretch block with writing space under it |
| `[space 300]` | Writing space of that height (40–1200) instead of the default |
| `+++` | Start a new page (long pages also break by themselves) |
| `:::answer` / `:::solution` / `:::hint` | Kept in the file, never drawn |
| `![picture](/api/images/...)` | A picture uploaded to the site |
| `![graph right](data:image/webp;base64,...)` | A picture kept inside the file ("right" puts it beside the text), so a sheet with graphs is still one private file |

## Turning a worksheet into a sheet with ChatGPT

Paste the worksheet text and ask: *"Convert this worksheet to the Satya Academy sheet format below. Keep my questions word for
word. Put worked examples in :::wedo blocks and practice questions in :::yourturn blocks, numbered 1a, 1b… Put answers in
:::answer blocks. Use $...$ for maths. Start a new page with +++ every 3–4 blocks."* followed by the format above.

## Sheet maker (admin)

`/sheet-maker` (admin dashboard → Academics → 📝 Sheet maker), all in the browser, no database:
1. Open a worksheet PDF. 2. Drag a box round each graph (numbered in the order boxed).
3. Copy the ChatGPT prompt, attach the PDF (and solutions PDF) in ChatGPT and send.
4. Paste the answer back; `[graph N right]` lines become the cropped graphs. Preview the pages.
5. Save to My folders (or download the .md).
