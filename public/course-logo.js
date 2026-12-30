// Course logos: one drawing for each kind of course, in the site's navy and blue, with a short badge (10, AB, SAT…) read from the title.
//   courseLogo("AP Calculus AB")  -> an <svg>; it fills the box it is put in
//   courseArt("AP Calculus AB")   -> a wide banner for course cards; courseArt(title, true) -> line art only, in the text colour
(function () {
  const PICS = [
    [/calculus/i, '<path d="M16 72H80M22 78V18"/><path class="f" d="M34 72V50Q46 24 66 34V72Z"/><path class="a" d="M24 66Q38 14 78 38"/>', /pre-?calculus/i],
    [/pre-?calculus|trig/i, '<path d="M14 48H82M20 80V16"/><path class="a" d="M20 48C28 18 38 18 46 48S64 78 74 48"/>'],
    [/\bexcel\b|power ?bi|\bsql\b|data (anal|scien)/i, '<rect class="f" x="14" y="18" width="68" height="16" rx="5"/><rect x="14" y="18" width="68" height="60" rx="7"/><path d="M14 34H82M14 49H82M14 64H82M36 18V78"/><path class="a" d="M44 71V56M56 71V45M68 71V38"/>'],
    [/\bstatistic|\bstats\b|probab/i, '<path d="M16 76H80"/><path class="f" d="M22 76V60H32V76ZM36 76V44H46V76ZM50 76V36H60V76ZM64 76V54H74V76Z"/><path class="a" d="M18 66C36 62 38 22 52 22S66 60 80 64"/>'],
    [/geometry/i, '<circle cx="46" cy="46" r="29"/><path class="f" d="M46 17L71 60.500H21Z"/><path class="a" d="M46 17L71 60.500H21Z"/><circle class="d" cx="46" cy="46" r="3"/>'],
    [/reading|writing|english/i, '<path class="f" d="M46 30Q32 20 16 25V69Q32 64 46 74Q60 64 76 69V25Q60 20 46 30Z"/><path d="M46 30Q32 20 16 25V69Q32 64 46 74Q60 64 76 69V25Q60 20 46 30Z"/><path class="a" d="M46 30V74"/>'],
    [/\b(sat|act|psat)\b/i, '<circle cx="26" cy="28" r="8"/><circle class="b" cx="26" cy="48" r="8"/><circle cx="26" cy="68" r="8"/><path d="M44 28H76"/><path class="a" d="M44 47L52 55L68 39"/>'],
    [/python|coding|scratch|computer|web dev/i, '<rect class="f" x="14" y="20" width="68" height="54" rx="7"/><rect x="14" y="20" width="68" height="54" rx="7"/><path d="M14 34H82"/><path class="a" d="M36 45L27 54L36 63M60 45L69 54L60 63M52 43L44 65"/>'],
    [/algebra/i, '<path d="M14 62H80M40 80V16"/><path class="a" d="M20 20Q40 104 60 20"/><path d="M18 74L72 24"/>'],
    [/class\s*(9|10)|10th|cbse|ssc/i, '<path class="f" d="M18 72V24L70 72Z"/><path d="M18 72V24L70 72Z"/><path d="M18 62H28V72"/><path class="a" d="M54 72A16 16 0 0 1 58.300 61.200"/><circle class="k" cx="62" cy="30" r="13"/><path class="k" d="M62 30L73 23"/>'],
    [/^/, '<path d="M18 30H50M34 14V46"/><path d="M56 30H78"/><path class="a" d="M22 58L42 78M42 58L22 78"/><path d="M56 62H78M56 74H78"/>'],
  ];
  function badge(t) {
    let m = t.match(/\bcalculus\s+(ab|bc|iii|ii|i)\b/i); if (m) return m[1].toUpperCase();
    if ((m = t.match(/\b(sat|act)\b/i))) return m[1].toUpperCase();
    m = t.match(/\b(?:class|grade|math|algebra|pre-?calculus)\s*(\d{1,2})\b/i); return m ? m[1] : /^ap\b/i.test(t) ? "AP" : "";
  }
  if (!document.getElementById("cl-css")) document.head.insertAdjacentHTML("beforeend", `<style id="cl-css">.clogo{display:block;width:100%;height:100%}
    .clogo g{fill:none;stroke:#fff;stroke-width:3.200;stroke-linecap:round;stroke-linejoin:round}.clogo .a{stroke:#8fc4ff;stroke-width:4}.clogo .k{stroke:#8fc4ff}
    .clogo .f{fill:rgba(143,196,255,.28);stroke:none}.clogo .d{fill:#fff;stroke:none}.clogo .b{fill:#8fc4ff;stroke:#8fc4ff}.clogo text{font:800 17px "Bricolage Grotesque",Figtree,system-ui,sans-serif;fill:#0b2a55}
    .clogo.cart .w g{stroke-width:2.1}.clogo .w .a,.clogo .w .k{stroke:#fff;stroke-width:2.8}.clogo .w .b{fill:#fff;stroke:#fff}.clogo .w .f{fill:rgba(255,255,255,.16)}.clogo .w .o{stroke-width:1.5;stroke-opacity:.6}.clogo .tag{fill:rgba(255,255,255,.16);stroke:#fff;stroke-width:1.3}.clogo .tagt{fill:#fff;font-size:15px}.clogo.plain g,.clogo.plain .a,.clogo.plain .k,.clogo.plain .b{stroke:currentColor;stroke-width:1.200}.clogo.plain .b,.clogo.plain .d{fill:none}.clogo.plain .f{fill:currentColor;fill-opacity:.12}</style>`);
  let n = 0;
  // Banner colours by subject: [test, colour]. White lines on each of them are easy to see in light and dark mode.
  const TONES = [[/\bexcel\b|power ?bi|\bsql\b|data (anal|scien)/i, "#12305c"], [/pre-?calculus|trig/i, "#0f766e"], [/calculus/i, "#2456b8"], [/geometry/i, "#2c7a4b"], [/statistic|stats\b|probab/i, "#6540b5"], [/reading|writing|english/i, "#8a2a5b"],
    [/\b(sat|act|psat)\b/i, "#d1521b"], [/algebra/i, "#0b6aa8"], [/python|coding|scratch|computer|web dev/i, "#33475f"], [/class\s*(9|10)|10th|cbse|ssc/i, "#96690b"], [/^/, "#3f5f8a"]];
  const pick = (t) => PICS.find(([re, , not]) => re.test(t) && !(not && not.test(t)))[1];
  window.courseArt = function (title, plain) {
    const t = String(title || ""), pic = pick(t);
    if (plain) return `<svg class="clogo cart plain" viewBox="0 0 96 96" preserveAspectRatio="xMaxYMid meet"><g>${pic}</g></svg>`;
    const tone = TONES.find(([re]) => re.test(t))[1], b = badge(t), w = 22 + b.length * 11;
    return `<svg class="clogo cart" aria-hidden="true"><rect width="100%" height="100%" fill="${tone}"/><svg width="100%" height="100%" viewBox="0 0 320 128" preserveAspectRatio="xMidYMid meet"><g class="w"><circle class="o" cx="160" cy="64" r="52"/><g transform="translate(118.5 23.5) scale(.86)">${pic}</g></g></svg>
      ${b ? `<rect class="tag" x="14" y="14" width="${w}" height="26" rx="13"/><text class="tagt" x="${14 + w / 2}" y="33" text-anchor="middle">${b}</text>` : ""}</svg>`;
  };
  window.courseLogo = function (title) {
    const t = String(title || ""), pic = pick(t), b = badge(t), id = "clg" + ++n, w = 14 + b.length * 10;
    return `<svg class="clogo" viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f6fd6"/><stop offset="1" stop-color="#0b2a55"/></linearGradient></defs>
      <rect width="96" height="96" rx="22" fill="url(#${id})"/><g>${pic}</g>${b ? `<rect x="${90 - w}" y="66" width="${w}" height="24" rx="12" fill="#fff"/><text x="${90 - w / 2}" y="84" text-anchor="middle">${b}</text>` : ""}</svg>`;
  };
})();
