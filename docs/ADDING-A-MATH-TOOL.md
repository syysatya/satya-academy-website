# Adding a new math tool

Every tool is one web page. The Explore menu, the `/tools/` hub, the subject pages and the
"Related tools" box under each tool are all built automatically from one list:
`public/data/math-tools.json`. You never edit the homepage or the hub to add a tool.

## How the pieces fit

```
public/
  data/math-tools.json        the list: subjects, levels, types and every tool
  tools.js                    builds the menu, hub, subject pages and related tools from the list
  tools/
    tools.css                 the shared look: top bar, breadcrumb, cards, "How to use", footer
    index.html                the hub (/tools/): search, filters, featured tools, subjects
    <subject>/index.html      one page per subject, e.g. /tools/calculus/
    <subject>/<tool>.html     the tools themselves, e.g. /tools/calculus/curve-analysis
docs/tool-template.html       start every new tool from this
```

Subjects already set up: `arithmetic`, `algebra`, `functions`, `geometry`, `trigonometry`,
`calculus`, `differential-equations`, `statistics`, `linear-algebra`, `discrete`.

## Separate dropdowns

`"menus"` at the top of `math-tools.json` makes extra dropdowns beside Explore, such as
"Graphing". List a tool's `id` there to show it in that dropdown instead of the Explore
one. The tool keeps its subject, its address and its place on the `/tools/` page.

## Steps

1. **Make the page.** Copy `docs/tool-template.html` to `public/tools/<subject>/<tool-name>.html`,
   for example `public/tools/calculus/riemann-sums.html`. Use lowercase letters and dashes, no spaces.
   Fill in the title, description, breadcrumb, the tool itself, "How to use this tool" and
   "The math behind it". Set `data-tool` on the `sa-related` section to the tool's `id` (step 2).
2. **Add it to the list.** In `public/data/math-tools.json`, find the subject and add (or update) the tool:
   ```json
   {
     "id": "riemann-sums",
     "name": "Riemann Sums",
     "url": "/tools/calculus/riemann-sums",
     "description": "Left, right, midpoint and trapezoid sums approaching the integral.",
     "levels": ["ap", "college"],
     "type": "explorer",
     "courses": ["AP Calculus AB"],
     "topics": ["integrals", "area", "Riemann sum"],
     "icon": "curve"
   }
   ```
   - `url` is the file path without `public` and without `.html`.
   - `levels` can include: `elementary` (Grades 1–5), `middle` (6–8), `high` (9–12), `ap`, `college`.
   - `type` is one of: `visualizer`, `explorer`, `calculator`, `challenge`.
   - `courses` and `topics` help the search box find the tool.
   - `icon` picks the card picture. Leave it out to use the subject's picture.
     Ready-made pictures: `fraction`, `parabola`, `cone`, `circle`, `curve`, `slope`, plus one per subject id.
   - Add `"featured": true` to show it in "Start here" at the top of the hub.
   Careful with commas: every block except the last in a list ends with a comma.
3. **Commit.** Cloudflare publishes within a couple of minutes.

## Study rooms (room codes)

A tool can let students study together: someone starts a room, the others join with a 6-letter code, and everyone
sees the tool of the person in control change live. To add rooms to a tool:

1. Add the tool's address and name to `ROOM_TOOLS` in `cloudflare/room-logic.ts`.
2. On the tool page, load `<script src="/tools/lib/satya-room.js"></script>` **before** the tool's own script, then:
   ```js
   var room = SatyaRoom.attach({
     tool: "/tools/calculus/riemann-sums",          // same address as in ROOM_TOOLS
     mount: document.getElementById("room-slot"),   // the "Study together" bar goes just before this element
     getState: function () { return { /* everything others need to see the same picture, as plain JSON */ }; },
     setState: function (state) { /* show a state from the room */ }
   });
   ```
   and call `room.changed()` every time the student changes something (equation, slider, zoom, …).
   Leave out personal settings (like the equation editor on/off) from the state.
3. See the Graphing Calculator and Slope Fields pages for working examples.

## Scratchpad

Every tool page ends with `<script src="/tools/lib/scratchpad.js" defer></script>` (already in `docs/tool-template.html`).
It adds the "Scratchpad" button for rough work. Nothing is saved.

## Planned tools ("Coming next")

A tool with `"soon": true` and no `url` is listed under "Coming next" on the hub and its subject page,
and stays out of the menu. Many planned tools are already in the list. When one is built, add its
`url`, `topics` and `icon`, and delete the `"soon": true` line.

## Adding a new subject

1. Add a subject block to `math-tools.json` with `id`, `name`, `color` (a hex colour for its cards)
   and a one-sentence `intro`.
2. Copy any `public/tools/<subject>/index.html` into a new folder named after the `id`, and change
   the title, description, breadcrumb, heading, intro and `data-subject` to match.

## Notes
- The order in the menu and on the hub is the order in the list.
- A subject appears in the dropdown menu only once it has at least one ready tool.
- If the JSON has a typo, the menu and hub show nothing. Paste the file into a JSON checker before committing.

## The graphing tools

Graphing, 3D and SA-84 fill the screen instead of using the usual page layout. Their top bar, light/dark
button and Help window come from `tools/lib/graph-shell.css` and `tools/lib/graph-shell.js`.
