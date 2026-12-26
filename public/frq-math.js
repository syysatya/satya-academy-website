// Written answers: maths buttons above the box and a live picture of the answer below it. Needs tools/lib/math-text.js and KaTeX.
//   FrqMath.attach(textarea)   the text saved and marked stays exactly what the student typed
(function () {
  const KEYS = [["x²", "^2", "Squared"], ["xⁿ", "^(|)", "Power"], ["a⁄b", "(|)/()", "Fraction"], ["√", "sqrt(|)", "Square root"], ["∛", "cbrt(|)", "Cube root"], ["|x|", "abs(|)", "Absolute value"], ["xₙ", "_(|)", "Subscript"],
    ["π", "pi", "Pi"], ["θ", "theta", "Theta"], ["∞", "inf", "Infinity"], ["≤", " <= ", "Less than or equal"], ["≥", " >= ", "Greater than or equal"], ["≠", " != ", "Not equal"], ["±", "+-", "Plus or minus"], ["→", " -> ", "Goes to"],
    ["∫", "int_(|)^() ", "Integral with limits"], ["lim", "lim_(x -> |) ", "Limit"], ["Σ", "sum_(n=|)^() ", "Sum"], ["d⁄dx", "dy/dx", "Derivative"], ["[ ]", "[[|, ], [, ]]", "Matrix"]];
  const css = document.createElement("style");
  css.textContent = `.fm-keys{display:flex;flex-wrap:wrap;gap:.3rem;margin:.3rem 0}.fm-keys button{min-width:42px;min-height:38px;padding:.2rem .55rem;border:1px solid var(--line);border-radius:10px;background:var(--surface2);color:var(--ink);font:600 1rem inherit;font-family:inherit;cursor:pointer}.fm-keys button:hover{border-color:var(--btn)}
.fm-show{margin:.4rem 0 .2rem;padding:.6rem .8rem;border:1px dashed var(--line);border-radius:12px;min-height:2.6rem;overflow-x:auto;line-height:1.9}.fm-show:empty::before{content:"Your maths appears here as you type";color:var(--muted)}`;
  document.head.append(css);
  function attach(ta) {
    if (ta.dataset.fm) return; ta.dataset.fm = "1";
    const show = document.createElement("div"); show.className = "fm-show"; show.setAttribute("aria-label", "How your answer looks");
    let t = 0; const draw = () => { show.innerHTML = ta.value.trim() ? MathText.html(ta.value) : ""; };
    ta.after(show); ta.addEventListener("input", () => { clearTimeout(t); t = setTimeout(draw, 120); });
    if (window.katex) draw(); else { draw(); window.addEventListener("load", draw, { once: true }); }
    if (ta.readOnly) return;
    const bar = document.createElement("div"); bar.className = "fm-keys"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Maths symbols");
    bar.innerHTML = KEYS.map(([l, , n], i) => `<button type="button" data-i="${i}" title="${n}" aria-label="${n}">${l}</button>`).join("");
    bar.addEventListener("mousedown", (e) => e.preventDefault()); // keep the cursor in the box
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("[data-i]"); if (!b) return;
      const ins = KEYS[+b.dataset.i][1], s = ta.selectionStart, en = ta.selectionEnd, sel = ta.value.slice(s, en), at = ins.indexOf("|"), put = at < 0 ? sel + ins : ins.replace("|", () => sel);
      if (ta.maxLength > 0 && ta.value.length - sel.length + put.length > ta.maxLength) return;
      ta.setRangeText(put, s, en, "end"); const c = at < 0 ? s + put.length : s + at + sel.length; ta.focus(); ta.setSelectionRange(c, c);
      ta.dispatchEvent(new Event("input", { bubbles: true }));
    });
    ta.before(bar);
  }
  window.FrqMath = { attach };
})();
