# Adding a new math tool (for example "Conic Sections")

A tool is one web page. The menu and the Math Tools page are built automatically from one list, so you never edit the homepage.

## Folder layout
Tools live in subject folders:

```
public/tools/
  arithmetic/     fraction-calculator.html
  algebra/        quadratic-solver.html
  trigonometry/   unit-circle.html
  geometry/       conic-sections.html
  calculus/       curve-analysis.html
  differential-equations/  slope-fields.html
```

## Steps
1. **Make the page.** Copy `docs/tool-template.html`, change the title and content, and save it as
   `public/tools/<subject>/<tool-name>.html`, for example `public/tools/geometry/conic-sections.html`.
   Use lowercase letters and dashes in file names, no spaces.
2. **Add it to the list.** Open `public/data/math-tools.json`.
   - Subject already there? Add a block to that subject's `"tools"` list.
   - New subject? Add a whole new subject block (copy an existing one).
   ```json
   {
     "id": "geometry",
     "name": "Geometry",
      "tools": [
        {
         "name": "Conic Sections",
         "url": "/tools/geometry/conic-sections",
         "description": "Explore circles, ellipses, parabolas and hyperbolas."
       }
     ]
   }
   ```
   Careful with commas: every block except the last one in a list ends with a comma.
   The `url` is the file path without `public` and without `.html`.
3. **Commit.**
  Cloudflare publishes within a couple of minutes. The tool appears in the **Math Tools** dropdown and on `/tools/`.

## Announcing a tool before it is ready
Add `"soon": true` to the tool. It shows as "Coming soon" on `/tools/` and stays out of the dropdown until you remove that line.

## Notes
- The order in the menu is the order in the list.
- Only subjects that have at least one ready tool appear in the dropdown.
- If the JSON has a typo, the dropdown simply won't appear. Paste the file into any JSON checker before committing.
