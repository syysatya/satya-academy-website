# Satya Graph: the graphing engine for every math tool

Satya Graph draws the graphs in Satya Academy's math tools. Build every new tool on it,
so students learn one way of typing math and see the same graph everywhere.

- Engine: `public/tools/lib/satya-graph.js` (no dependencies)
- Look: `public/tools/lib/satya-graph.css`
- Full example: `public/tools/functions/graphing-calculator.html`
- Tests: `node --test tests/*.test.mjs`

## What students can type

| Kind | Examples |
| --- | --- |
| Function | `y = x^2 - 3x`, `2x + 1`, `y = sin x`, `y = |x - 2|`, `y = √x`, `x² = y` |
| x in terms of y | `x = y^2 - 4` |
| Any equation (implicit) | `x^2 + y^2 = 25`, `y^2 = x^3 - x`, `sin(xy) = 0.5` |
| Parametric | `(cos t, sin t)` with a t range under the line (default 0 to 2π) |
| Polar | `r = 1 + cos θ`, `r = 3 sin(4theta)` (θ range under the line) |
| Point | `(2, 3)`, `(a, f(a))` |
| Inequality | `y > x^2 - 4`, `x <= 3`, `x^2 + y^2 < 9`, `0 < y < x` |
| Slider | `a = 2`, then `y = a sin x`. A line using an undefined letter offers "Add slider". |
| Your own function | `f(x) = x^3 - 3x`, then `y = f'(x)`, `y = f''(x)`, `y = f(x - 2)` |
| Piecewise | `y = {x < 1: x + 1, (x - 3)^2}`, `y = {x < 0: -x, 0 <= x <= 2: x^2, 4}` |
| Restriction | `f(x) = x^2, {x > 0}` (the comma is optional), `y = x^2 {0 <= x <= 2}`, `y = x^2 {y < 4}`. A restriction on `f(x) = …` stays with f wherever f is used. |
| Table | **+ Table**, or **Make a table** under a function. The second column takes values or a formula in x. |
| Number | `sin(π/6) + 2` shows `= 2.5` |

Implied multiplication works (`2x`, `xy`, `2(x+1)`, `(x+1)(x-1)`, `pix`), functions work without
brackets (`sin x`, `sin 2x`, `sin^2 x`, `sin^-1 x`), and `²`, `³`, `π`, `θ`, `√`, `≤`, `≥`, `−` can be typed directly.
With the equation editor on, students type real math: `/` makes a fraction, `^` a power, `sqrt` a √, `pi` π and `theta` θ,
and phones and tablets show a math keyboard. The engine reads what the editor gives back through `SatyaGraph.fromEditor`.
`asin` means a·sin (as in Desmos); use `arcsin` or `sin^-1` for the inverse.

Functions: sin, cos, tan, sec, csc, cot, arcsin, arccos, arctan arcsec, arccsc, arccot,
sinh, cosh, tanh, exp, ln, log, log(b, x), sqrt, cbrt, nthroot(x, n), abs, floor, ceil, round, sign,
min, max, mod. Constants: pi, e, tau.

## Using it in a tool

```html
<link rel="stylesheet" href="/tools/lib/satya-graph.css">
<div id="graph" style="height:520px"></div>
<script src="/tools/lib/satya-graph.js"></script>
<script>
  const g = SatyaGraph.create(document.getElementById("graph"), {
    panel: false,                       // true shows the expression list beside the graph
    expressions: ["y = (x^2 - 4)/(x - 2)", { text: "a = 2", hidden: true }],
    view: { xmin: -2, xmax: 6, ymin: -1, ymax: 7 },
  });
</script>
```

### Options for `SatyaGraph.create(element, options)`

| Option | Default | Meaning |
| --- | --- | --- |
| `expressions` | `[]` | Strings, `{ text, color, hidden, range: {min, max}, sliderMin, sliderMax }`, or a table `{ table: { x: ["1","2"], y: ["3","5"], formula: "", lines: false } }` (`formula` such as `"x^2"` fills the second column) |
| `settings` | Cartesian, radians | `{ grid: "cartesian"/"polar"/"none", angle: "rad"/"deg", xstep, ystep, labels, square, editor }` |
| `mathInput` | `false` | Use the equation editor in the list. Load `/tools/lib/vendor/mathlive/mathlive.min.js` first and set `MathfieldElement.fontsDirectory = "/tools/lib/vendor/mathlive/fonts"` |
| `view` | x from −10 to 10 | `{ xmin, xmax, ymin, ymax }`; ⌂ returns here |
| `panel` | `true` | Show the expression list |
| `square` | `true` | Same scale on both axes; `false` fits both ranges exactly |
| `pan`, `zoom`, `trace`, `pois`, `zoomButtons`, `labels` | `true` | Turn features off |
| `examples` | none | `[{ name, expressions, view }]` for the Examples menu |
| `toolbar` | none | Extra buttons: `[{ label, title, onClick(graph, button) }]` |
| `onChange` | none | Called with the state after every edit |

### What the returned graph can do

| Call | Does |
| --- | --- |
| `addExpression(text, opts)` → id | Add a line |
| `updateExpression(id, text)`, `removeExpression(id)`, `getExpression(id)` | Change, remove or read a line (`.kind`, `.error`, `.value`, `.evalFns`) |
| `setExpressions(list)` | Replace all lines |
| `setVariable("a", 3)`, `getVariable("a")` | Move a slider, read its value |
| `setView(v)`, `getView()` | Move the window |
| `setSettings({ grid, angle, xstep, ystep, labels, square })`, `getSettings()`, `openSettings()` | Grid, degrees or radians, grid steps; open the ⚙ box |
| `toPx(x, y)`, `toWorld(X, Y)` | Convert between graph and screen coordinates |
| `addLayer((ctx, graph) => { … })` → remove function | Draw your own things on top, such as Riemann rectangles or a moving point |
| `on("click" | "pointer" | "view" | "change" | "draw", fn)` | Listen for the student |
| `getState()`, `setState(state)` | Save and restore everything (used by Share link) |
| `toPNG()` | A picture of the graph |
| `redraw()`, `destroy()` | Draw again, remove |

### Without a graph

`SatyaGraph.parse(text)`, `SatyaGraph.classify(tree)`, `SatyaGraph.evaluate("2pi")`,
`SatyaGraph.format(3.14159)`, `SatyaGraph.toText(text)`, `SatyaGraph.toLatex(text)`, `SatyaGraph.fromEditor(ascii)`
and `new SatyaGraph.Model()` (set `model.angle = "deg"` for degrees) work on their own (also in Node),
for tools that only need to read or work out math.

## Example: a draggable point that a tool controls

```js
let x = 1;
g.addLayer((ctx, graph) => {
  const [X, Y] = graph.toPx(x, x * x);
  ctx.fillStyle = "#e8531d";
  ctx.beginPath(); ctx.arc(X, Y, 7, 0, 2 * Math.PI); ctx.fill();
});
slider.oninput = () => { x = +slider.value; g.redraw(); };
```

## The equation editor (MathLive)

`public/tools/lib/vendor/mathlive/` holds MathLive 0.111.4 (MIT licence, see `LICENSE.txt` there): the script and its fonts.
It is kept on the site rather than loaded from another server, so the calculator never depends on one.
To update it, replace `mathlive.min.js` and `fonts/` with the same files from a newer version of the `mathlive` npm package,
then run the tests and try the calculator.
