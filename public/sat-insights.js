// Digital SAT Math: progress by domain, and the practice test. API: cloudflare/sat-mock.ts.
//   SatInsights.course(el, course)      student's course page: progress, recommendations, "Start a practice test"
//   SatInsights.panel(data)             the same numbers for the teacher's student page and the parent page (HTML)
//   SatInsights.report(quiz, qs, resp)  results by domain and level after an SAT practice test (HTML)
// Needs app.js (esc, api, toast).
(function () {
  const TITLE = /^digital sat math/i, clock = (s) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60 ? (s % 60) + " s" : ""}`.trim());
  const per = (sec) => (sec ? ` · ${clock(sec)} per question` : "");
  const tone = (p) => (p === null ? "" : p >= 80 ? "ok" : p >= 60 ? "warn" : "bad");
  const css = () => document.getElementById("si-css") || document.head.insertAdjacentHTML("beforeend", `<style id="si-css">.si-grid{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));margin:0 0 1rem}.si-grid>.card{margin:0;min-width:0}.si-grid h2,.si-grid h3{margin:0 0 .7rem;font-size:1.1rem}
    .si-row{margin:0 0 .75rem}.si-row:last-child{margin:0}.si-row>span:first-child{display:flex;justify-content:space-between;gap:.8rem}.si-row small{color:var(--muted)}.si-bar{display:block;height:9px;border-radius:9px;background:var(--surface2);overflow:hidden;margin:.3rem 0 .2rem}.si-bar i{display:block;height:100%;background:var(--btn)}
    .si-levels{list-style:none;margin:0;padding:0;display:grid;gap:.35rem}.si-levels li{display:flex;justify-content:space-between}.si-list{margin:0;padding-left:1.1rem}.si-list li{margin:.35rem 0}.si-start{display:flex;gap:.8rem 1.2rem;align-items:center;justify-content:space-between;flex-wrap:wrap;grid-column:1/-1}.si-start p{margin:.2rem 0 0}</style>`);
  const row = (name, right, n, note) => { const p = n ? Math.round((100 * right) / n) : null; return `<div class="si-row"><span><strong>${esc(name)}</strong><b>${p === null ? "–" : p + "%"}</b></span><span class="si-bar" role="img" aria-label="${esc(name)}: ${p === null ? "no answers yet" : p + "% right"}"><i style="width:${p || 0}%"></i></span><small>${note}</small></div>`; };
  const LEVELS = [["mastered", "Mastered"], ["proficient", "Proficient"], ["familiar", "Familiar"], ["attempted", "Attempted"], ["notStarted", "Not started"]];

  const domains = (d) => `<div class="card"><h2>Accuracy by domain</h2>${d.domains.map((x) => row(x.name, x.right, x.answered, x.answered ? `${x.right} of ${x.answered} right${per(x.avgSeconds)}` : "No quiz builder or test answers yet")).join("")}</div>`;
  const levels = (d) => `<div class="card"><h2>Skill mastery</h2><ul class="si-levels">${LEVELS.map(([k, l]) => `<li><span>${l}</span><b>${d.levels[k]}</b></li>`).join("")}</ul><p class="hint" style="margin-bottom:0">Stage: ${esc(d.stage)} · ${d.unitsDone} of ${d.units} units and ${d.skillsDone} of ${d.skills} skills finished</p></div>`;
  const tests = (d, link) => `<div class="card"><h2>Practice tests</h2>${d.tests.length ? `<ul class="si-list">${d.tests.map((t) => { const s = `${t.status === "submitted" ? `<b>${t.score}/${t.maxScore}</b> · ${t.route === "higher" ? "harder" : "easier"} Module 2` : "not finished"}`; return `<li>${link ? `<a href="/quiz#/q/${t.id}">${esc(t.title)}</a>` : esc(t.title)}: ${s}</li>`; }).join("")}</ul>` : '<p class="muted" style="margin:0">No practice test yet.</p>'}</div>`;
  const weak = (d) => (d.weak.length ? `<div class="card"><h2>Skills to work on</h2><ul class="si-list">${d.weak.map((w) => `<li>${esc(w.title)} <span class="chip ${tone(w.percent)}">${w.percent}%</span></li>`).join("")}</ul></div>` : "");

  async function course(el, c) {
    if (!TITLE.test(c.title)) return;
    let d; try { d = await api("/api/sat/courses/" + c.id); } catch (e) { return; } // a guest: the course page without personal numbers
    const at = el.querySelector(".cp-stats"); if (!at || !el.isConnected) return;
    css(); const box = document.createElement("section"); box.className = "si-grid"; box.setAttribute("aria-label", "SAT progress");
    const openTest = d.tests.find((t) => t.status === "open"), t = d.test;
    box.innerHTML = `<div class="card si-start"><div><h2 style="margin:0">Two-module practice test</h2><p class="muted">${t.ready || openTest ? `${2 * t.perModule} questions, ${2 * t.minutes} minutes. Module 1 decides how hard Module 2 is.${!openTest && t.fresh < 2 * t.perModule ? " You have seen many of these questions before, so some will repeat." : ""}<br><small>A Satya Academy simulation, not an official College Board test.</small>` : "Practice tests open when enough questions are ready."}</p></div>${t.ready || openTest ? `<button class="btn" type="button" data-test>${openTest ? "Continue the test" : "Start a practice test"}</button>` : ""}</div>
      ${d.recommended.length ? `<div class="card"><h2>What to do next</h2><ul class="si-list">${d.recommended.map((r) => `<li><a href="/learn#/l/${r.lessonId}">${esc(r.title)}</a><br><small class="muted">${esc(r.why)}</small></li>`).join("")}</ul></div>` : ""}${domains(d)}${levels(d)}${tests(d, true)}`;
    at.after(box);
    const b = box.querySelector("[data-test]"); if (b) b.addEventListener("click", async () => {
      if (!openTest && !confirm(`The clock starts now: Module 1 has ${t.perModule} questions and ${t.minutes} minutes. Ready?`)) return;
      b.disabled = true; try { const r = await api(`/api/sat/courses/${c.id}/test`, { json: {} }); location.href = "/quiz#/q/" + r.id; } catch (e) { toast(e.message, true); b.disabled = false; }
    });
  }
  function panel(d) { css(); return `<div class="sectionhead"><h2>Digital SAT Math</h2></div><div class="si-grid">${domains(d)}${levels(d)}${tests(d, false)}${weak(d)}</div>`; }
  function report(z, qs, resp) {
    if (!z.sat) return ""; css();
    const group = (key, names) => names.map(([k, label]) => { const l = qs.filter((q) => q[key] === k), sec = l.map((q) => resp[q.id].sec || 0).filter(Boolean); return l.length ? row(label, l.filter((q) => q.right).length, l.length, `${l.filter((q) => q.right).length} of ${l.length} right${per(sec.length ? Math.round(sec.reduce((a, b) => a + b, 0) / sec.length) : null)}`) : ""; }).join("");
    const doms = [...new Set(qs.map((q) => q.domain))].sort().map((d) => [d, d]), n = z.sat.perModule;
    return `<div class="si-grid"><div class="card"><h2>By domain</h2>${group("domain", doms)}</div><div class="card"><h2>By level</h2>${group("difficulty", [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]])}</div>
      <div class="card"><h2>Modules</h2>${row("Module 1", z.sat.m1Right, n, `${z.sat.m1Right} of ${n} right`)}${row(`Module 2 (${z.sat.route === "higher" ? "harder" : "easier"} set)`, z.score - z.sat.m1Right, z.maxScore - n, `${z.score - z.sat.m1Right} of ${z.maxScore - n} right`)}<p class="hint" style="margin-bottom:0">This is a Satya Academy practice simulation. It gives no official SAT score.</p></div></div>`;
  }
  window.SatInsights = { course, panel, report };
})();
