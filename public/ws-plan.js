// The worksheets of one student as a learning path: numbered chapter tiles, then the lessons of a chapter with Learn, Practice and Homework cards.
// The student (portal.html, Worksheets) and the teacher (teach.html, a student's page) get the same picture from the same code.
//   WsPlan.html(items, { key, teacher, studentId, note })  items: what sheetStates sends (cloudflare/sheet-state.ts), in learning-plan order
//   WsPlan.bind(box, redraw)                               chapter tiles, the back arrow, the reason a card is locked, closing menus
// The teacher's cards have a ⋮ menu. Its buttons carry data-ws-acc, data-ws-give, data-ws-take and data-ws-form; teach.html acts on them.
window.WsPlan = (function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const KIND = { notes: ["Learn", "💡"], practice: ["Practice", "✏️"], homework: ["Homework", "📝"] };
  const OPEN = {}; // chapter on screen, per list; also kept for the tab, so coming back from a worksheet lands in the same chapter
  const getOpen = (k) => { if (!(k in OPEN)) try { OPEN[k] = sessionStorage.getItem("wsPlan:" + k) || ""; } catch (e) { OPEN[k] = ""; } return OPEN[k]; };
  const setOpen = (k, v) => { OPEN[k] = v; try { sessionStorage.setItem("wsPlan:" + k, v); } catch (e) { /* private window */ } };

  const css = `
.wp-head{display:flex;gap:1rem;align-items:center;padding:1.1rem 1.3rem;background:#0b2a55;color:#fff;border-radius:16px 16px 0 0}.wp-head h2{margin:0;color:#fff;font-size:1.3rem}.wp-head p{margin:.1rem 0 0;color:#c9dcf7;font-size:.9rem}.wp-head .eb{margin:0;font-size:.72rem;font-weight:700;letter-spacing:.08em;color:#9fd3ff}
.wp-plan{margin:0 0 1.4rem;border-radius:16px;box-shadow:var(--shadow);background:var(--surface)}
.wp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));border:1px solid var(--line);border-radius:0 0 16px 16px;overflow:hidden}
.wp-tile{position:relative;display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:1.5rem .7rem 1rem;border:0;box-shadow:1px 1px 0 var(--line);background:var(--surface);color:var(--ink);font:inherit;text-align:center;cursor:pointer}.wp-tile:hover{background:var(--surface2)}.wp-tile:focus-visible{outline:3px solid var(--focus);outline-offset:-3px}
.wp-no{position:absolute;left:0;top:0;min-width:28px;padding:.1rem .45rem;background:var(--surface2);font-size:.85rem;font-weight:600}.wp-tile b{font-weight:600;line-height:1.3}.wp-tile small{color:var(--muted)}
.wp-ic{width:88px;height:88px;border-radius:50%;padding:5px;background:conic-gradient(var(--ok) var(--p,0%),var(--track) 0);flex:none}.wp-ic svg{display:block;width:100%;height:100%;border-radius:50%;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.wp-ban{display:flex;gap:1rem;align-items:center;padding:1.2rem 1.3rem;border-radius:16px 16px 0 0;color:#fff}.wp-ban h2{margin:0;color:#fff;font-size:1.35rem}.wp-ban p{margin:.2rem 0 0;font-weight:600}.wp-ban .wp-ic{background:#ffffff55}
.wp-back{flex:none;width:40px;height:40px;border:0;border-radius:50%;background:#fff;color:#0b2a55;font-size:1.15rem;cursor:pointer}.wp-back:focus-visible{outline:3px solid #f5a524}
.wp-les{padding:1.1rem 1.3rem;border-top:1px solid var(--line)}.wp-les .no{margin:0;font-size:.74rem;font-weight:600;letter-spacing:.08em;color:var(--muted)}.wp-les h3{margin:.05rem 0 .7rem;font-size:1.05rem}
.wp-row{display:flex;flex-wrap:wrap;gap:.9rem}.wp-strip{display:flex;gap:.9rem;overflow-x:auto;padding:.6rem .2rem .8rem}.wp-strip .wp-card{flex:0 0 215px}
.wp-card{position:relative;flex:0 1 215px;min-width:185px;border-radius:12px;border:1px solid #0b2a5526;background:var(--k);color:#14213d}.wp-card.notes{--k:#cfe8ff}.wp-card.practice{--k:#c9f0d7}.wp-card.homework{--k:#ffe0c2}
.wp-go{display:flex;gap:.65rem;align-items:center;width:100%;min-height:64px;padding:.6rem .8rem;border:0;border-radius:12px;background:none;color:inherit;font:inherit;text-align:left;text-decoration:none;cursor:pointer}.teach .wp-go{padding-right:2.6rem}.wp-go:hover{background:#ffffff59}.wp-go:focus-visible{outline:3px solid #1d4ed8}
.wp-go i{flex:none;width:36px;height:36px;border-radius:50%;background:#fff;display:grid;place-items:center;font-style:normal}.wp-go span{min-width:0}.wp-go b{display:block;font-size:.84rem;letter-spacing:.05em;text-transform:uppercase}.wp-go small{display:block;font-size:.82rem;line-height:1.3;color:#3c4a63}
.wp-card.shut{--k:#e9eef6}.wp-card.shut b,.wp-card.shut small{color:#56647c}.wp-tag{position:absolute;right:-6px;top:-10px;padding:.05rem .55rem;border-radius:99px;background:#1f7a4d;color:#fff;font-size:.74rem;font-weight:700;line-height:1.55}.wp-tag.lock{background:#fff;border:1px solid #9aa8bd}.wp-tag.late{background:#b3261e}
.wp-why{margin:.6rem 0 0;color:var(--muted);font-size:.9rem}
.wp-menu{position:absolute;right:4px;top:14px}.wp-menu summary{list-style:none;width:34px;height:36px;display:grid;place-items:center;border-radius:8px;cursor:pointer;font-weight:700;font-size:1.2rem}.wp-menu summary::-webkit-details-marker{display:none}.wp-menu summary:hover{background:#ffffff8c}
.wp-pop{position:absolute;right:0;top:38px;z-index:8;width:215px;padding:.4rem;border:1px solid var(--line);border-radius:12px;background:var(--surface);box-shadow:0 10px 30px rgba(0,0,0,.25);color:var(--ink)}
.wp-pop>a,.wp-pop>button{display:block;width:100%;padding:.5rem .7rem;border:0;border-radius:8px;background:none;color:var(--ink);font:inherit;font-size:.92rem;text-align:left;text-decoration:none;cursor:pointer}.wp-pop>a:hover,.wp-pop>button:hover{background:var(--surface2)}
.wp-pop form{padding:.4rem .7rem}.wp-pop form[hidden]{display:none}.wp-pop form label{margin:0 0 .5rem;font-size:.85rem}.wp-pop form input{width:100%}
@media(max-width:560px){.wp-grid{grid-template-columns:1fr 1fr}.wp-ic{width:72px;height:72px}.wp-ban .wp-ic{display:none}.wp-row .wp-card{flex:1 1 100%}.wp-les{padding:1rem}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // ---------- chapter pictures: a simple drawing chosen by the chapter's name ----------
  const COLORS = ["#1d4ed8", "#0f7a6c", "#b4530a", "#6d3fc0", "#0b5c8a", "#a8326b"], AX = '<path opacity=".45" d="M14 50h72M50 14v72"/>';
  const ART = [
    [/trig|sine|cosine|polar|periodic/i, '<path opacity=".45" d="M12 50h76"/><path d="M12 50c10-34 28-34 38 0s28 34 38 0"/>'],
    [/exponent|logarithm|growth|decay/i, '<path opacity=".45" d="M20 16v64h64"/><path d="M22 74c30-2 46-14 54-52"/>'],
    [/rational|asymptote/i, AX + '<path d="M56 18c2 18 10 24 28 26M44 82c-2-18-10-24-28-26"/>'],
    [/polynomial|cubic|derivative|curve/i, AX + '<path d="M20 80c12-80 24-56 30-30s18 50 30-30"/>'],
    [/quadratic|parabola/i, AX + '<path d="M26 20c8 60 40 60 48 0"/>'],
    [/integral|area|volume|accumulat/i, '<path opacity=".45" d="M18 16v64h66"/><path d="M20 66c18-46 38-40 62-26M34 42v38M50 34v46M66 34v46"/>'],
    [/limit|sequence|series/i, '<path opacity=".45" d="M16 30h70"/><path d="M18 78c10-30 30-42 66-44"/><circle cx="34" cy="52" r="4" fill="#fff"/>'],
    [/rigid|transform|congruen|reflect|rotat|translat/i, '<path d="M20 70l16-34 16 34z"/><path opacity=".6" stroke-dasharray="5 6" d="M50 62l16-34 16 34z"/>'],
    [/dilat|similar|scale/i, '<path d="M24 74h22V52H24z"/><path opacity=".6" d="M24 74h52V22H24z"/>'],
    [/circle|arc\b|conic/i, '<circle cx="50" cy="50" r="28"/><path d="M50 50l20-20M50 50h28"/>'],
    [/triangle|pythag|angle|geometr|polygon|shape/i, '<path d="M24 74h52L24 26z"/><path d="M24 64h10v10"/>'],
    [/statist|data|probab|sampl|distribut/i, '<path opacity=".45" d="M18 80h64"/><path d="M28 80V56h10v24M45 80V34h10v46M62 80V46h10v34"/>'],
    [/vector|matri/i, '<path d="M30 22H20v56h10M70 22h10v56H70"/><path d="M36 64l26-28M50 36h12v12"/>'],
    [/linear|slope|equation|system|proportion|rate/i, AX + '<path d="M18 74l64-48"/><path opacity=".7" d="M22 30l56 44"/>'],
    [/function/i, AX + '<path d="M20 68c20 0 22-36 60-40"/><circle cx="50" cy="48" r="4" fill="#fff"/>'],
    [/number|integer|fraction|decimal/i, '<path d="M14 52h72M26 44v16M42 44v16M58 44v16M74 44v16"/><circle cx="58" cy="52" r="5" fill="#fff"/>'],
  ];
  const art = (name, n) => `<svg viewBox="0 0 100 100" aria-hidden="true" style="background:${COLORS[n % COLORS.length]}">${(ART.find(([re]) => re.test(name)) || [0, '<path d="M26 30h48v40H26zM50 30v40"/>'])[1]}</svg>`;

  // ---------- data ----------
  function plansOf(items) { // course > chapter > lesson > worksheets, in the order the server sent them
    const plans = new Map();
    items.forEach((x) => { const c = x.course || "Other worksheets", u = x.unit || "Lessons", l = x.lesson || x.title;
      if (!plans.has(c)) plans.set(c, new Map()); const us = plans.get(c); if (!us.has(u)) us.set(u, new Map()); const ls = us.get(u); if (!ls.has(l)) ls.set(l, []); ls.get(l).push(x); });
    return plans;
  }
  const main = (xs) => xs.filter((x) => x.kind !== "homework"), count = (xs) => xs.filter((x) => x.done).length, flat = (ls) => [...ls.values()].flat();
  const short = (d) => { const t = new Date(d + "T00:00:00"); return isNaN(t) ? d : t.toLocaleDateString("en-GB", { day: "numeric", month: "short" }); };
  function why(x) {
    if (x.access === "not_given") return "This homework has not been given yet.";
    if (x.access !== "locked") return "";
    return x.choice === 0 ? "Locked by the teacher." : x.after ? `Opens after “${x.after}” is finished, or when the teacher unlocks it.` : "The teacher will unlock this.";
  }

  // ---------- drawing ----------
  function card(x, o, withLesson) {
    const [name, icon] = KIND[x.kind] || ["Worksheet", "📄"], open = x.access === "open", m = x.title.match(/[:·|–-]\s*(class notes|notes|practice|homework)\s*(\d*)\s*$/i), own = m ? x.title.slice(0, m.index).trim() : x.title;
    const state = x.done ? "Finished" : x.access === "not_given" ? "Not given yet" : !open ? "Locked" : x.solved ? `${x.solved} of ${x.total} answered` : x.saved ? "Rough work saved" : x.total ? `${x.total} question${x.total === 1 ? "" : "s"}` : "Open";
    const line = [x.kind === "homework" && x.due && !x.done ? (x.late ? "was due " : "due ") + short(x.due) : "", state].filter(Boolean).join(" · ");
    const sub = withLesson ? x.lesson || own : own && own !== x.lesson ? own : ""; // split lessons (2.5A, 2.5B) say which part they are
    const inner = `<i aria-hidden="true">${icon}</i><span><b>${name}${m && m[2] ? " " + m[2] : ""}</b>${sub ? `<small>${esc(sub)}</small>` : ""}<small>${esc(line)}</small></span>`;
    const href = x.token && (o.teacher || open || x.saved) ? `/learn-sheet?t=${esc(x.token)}${o.teacher ? "&s=" + o.studentId : ""}` : "";
    const tag = x.done ? '<span class="wp-tag">✓</span>' : x.late && open ? '<span class="wp-tag late">Late</span>' : x.access === "locked" ? '<span class="wp-tag lock" aria-hidden="true">🔒</span>' : "";
    return `<div class="wp-card ${esc(x.kind)}${open || x.done ? "" : " shut"}">${href ? `<a class="wp-go" href="${href}"${o.teacher ? ' target="_blank" rel="noopener"' : ""}>${inner}</a>` : `<button type="button" class="wp-go" data-why="${esc(why(x))}">${inner}</button>`}${tag}${o.teacher ? menu(x, o) : ""}</div>`;
  }
  function menu(x, o) {
    const hw = x.kind === "homework", given = hw && x.access === "open" && x.choice === null, b = (attr, txt) => `<button type="button" ${attr}>${txt}</button>`;
    return `<details class="wp-menu"><summary aria-label="Options for ${esc(x.title)}">⋮</summary><div class="wp-pop"><a href="/learn-sheet?t=${esc(x.token)}&s=${o.studentId}" target="_blank" rel="noopener">Open their copy</a>
      ${hw ? (x.done ? "" : b(`data-ws-give="${x.id}"`, given ? "Change due date" : "Give homework") + `<form data-ws-form="${x.id}" hidden><label>Due date (optional)<input type="date" name="due" value="${esc(x.due)}"></label><button class="btn small" type="submit">Give</button></form>` + (given ? b(`data-ws-take="${x.id}"`, "Take back") : ""))
        : (x.done ? "" : b(`data-ws-acc="${x.id}" data-v="${x.access === "open" ? 0 : 1}"`, x.access === "open" ? "🔒 Lock" : "🔓 Unlock")) + (x.choice !== null ? b(`data-ws-acc="${x.id}" data-v=""`, "Back to plan order") : "")}
      ${why(x) ? `<p class="wp-why" style="padding:0 .7rem .3rem;margin:.2rem 0 0">${esc(why(x))}</p>` : ""}</div></details>`;
  }
  function chapter(course, unit, ls, n, o) {
    const all = flat(ls), core = main(all), hw = all.filter((x) => x.kind === "homework");
    return `<section class="wp-plan"><div class="wp-ban" style="background:${COLORS[n % COLORS.length]}"><button type="button" class="wp-back" data-wp-open="" aria-label="Back to all chapters">←</button><span class="wp-ic">${art(unit, n)}</span>
      <div><p style="margin:0;font-size:.85rem;font-weight:500">${esc(course)}</p><h2 tabindex="-1">${esc(unit)}</h2><p>Learn and practice ${count(core)}/${core.length}${hw.length ? ` &nbsp;·&nbsp; Homework ${count(hw)}/${hw.length}` : ""}</p></div></div>
      ${[...ls].map(([l, xs], i) => `<div class="wp-les"><p class="no">LESSON ${i + 1}</p><h3>${esc(l)}</h3><div class="wp-row">${xs.map((x) => card(x, o)).join("")}</div><p class="wp-why" role="status" hidden></p></div>`).join("")}</section>`;
  }
  function html(items, o) {
    o = { key: "me", teacher: false, note: "", ...o }; const plans = plansOf(items), at = getOpen(o.key), wrap = (h) => `<div class="wp${o.teacher ? " teach" : ""}" data-wp="${esc(o.key)}">${h}</div>`;
    for (const [c, us] of plans) { let n = 0; for (const [u, ls] of us) { if (c + "|" + u === at) return wrap(chapter(c, u, ls, n, o)); n++; } }
    const todo = items.filter((x) => x.kind === "homework" && x.access === "open" && !x.done).sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
    return wrap(`${todo.length ? `<p class="eyebrow" style="margin:.4rem 0 0">ASSIGNED HOMEWORK (${todo.length})</p><div class="wp-strip">${todo.map((x) => card(x, o, true)).join("")}</div>` : ""}
      ${[...plans].map(([c, us]) => { const core = main([...us.values()].flatMap(flat)), d = count(core);
        return `<section class="wp-plan"><div class="wp-head"><div><p class="eb">LEARNING PLAN</p><h2>${esc(c)}</h2><p>${core.length ? Math.round(d / core.length * 100) : 0}% complete · ${d} of ${core.length} worksheets finished${o.note ? " · " + esc(o.note) : ""}</p></div></div>
        <div class="wp-grid">${[...us].map(([u, ls], n) => { const all = flat(ls), k = main(all).length ? main(all) : all, f = count(k); return `<button type="button" class="wp-tile" data-wp-open="${esc(c + "|" + u)}"><span class="wp-no">${n + 1}</span><span class="wp-ic" style="--p:${Math.round(f / k.length * 100)}%">${art(u, n)}</span><b>${esc(u)}</b><small>${f === k.length ? "✓ Finished" : `${f} of ${k.length} finished`}</small></button>`; }).join("")}</div></section>`; }).join("")}`);
  }
  function bind(box, redraw) {
    const key = box.querySelector("[data-wp]")?.dataset.wp; if (key == null) return;
    box.querySelectorAll("[data-wp-open]").forEach((b) => { b.onclick = () => { const was = getOpen(key); setOpen(key, b.dataset.wpOpen); redraw();
      const el = b.dataset.wpOpen ? box.querySelector(".wp-ban h2") : [...box.querySelectorAll("[data-wp-open]")].find((e) => e.dataset.wpOpen === was); if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: "center" }); } }; });
    box.querySelectorAll("[data-why]").forEach((b) => { b.onclick = () => { const p = b.closest(".wp-les")?.querySelector(":scope>.wp-why"); if (p) { p.hidden = false; p.textContent = b.dataset.why; } }; });
  }
  document.addEventListener("click", (e) => document.querySelectorAll(".wp-menu[open]").forEach((d) => { if (!d.contains(e.target)) d.open = false; }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".wp-menu[open]").forEach((d) => { d.open = false; d.querySelector("summary").focus(); }); });
  return { html, bind };
})();
