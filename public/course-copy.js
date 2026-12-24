// Admin → Courses → a course → "⧉ Copy from another course": pick a course, match its units to this course's units, copy (cloudflare/course-copy.ts).
async function openCourseCopy(box, courseId) {
  box.hidden = false; box.innerHTML = '<div class="card"><p class="muted">Loading…</p></div>';
  let courses; try { courses = (await api("/api/course-copy/" + courseId)).courses; } catch (e) { box.hidden = true; return toast(e.message, true); }
  box.innerHTML = `<div class="card"><h3 style="margin-top:0">Copy from another course</h3>
    <p class="hint">Copies topics with their lesson text, notes PDFs and quizzes. It only adds what is missing, so you can run it again after adding more to the other course. Changes you make later in one course do not change the other.</p>
    <label for="cc-from">Copy from</label><select id="cc-from"><option value="">Choose a course…</option>${courses.map((c) => `<option value="${c.id}">${esc(c.title)} (${c.topics} topics)</option>`).join("")}</select>
    <div id="cc-units"></div><p class="hint" id="cc-msg" aria-live="polite"></p>
    <div class="actions"><button class="btn small" type="button" id="cc-go" disabled>Copy</button><button class="btn secondary small" type="button" id="cc-close">Close</button></div></div>`;
  const q = (s) => box.querySelector(s), go = q("#cc-go"), msg = (t) => { q("#cc-msg").textContent = t; };
  let units = [], from = "";
  const chosen = () => units.map((u, i) => ({ unit: u.title, to: q(`[data-ccu="${i}"]`).value })).filter((x) => x.to).map((x) => ({ unit: x.unit, to: x.to === "+" ? x.unit : x.to.slice(1) }));
  const ready = () => { const n = chosen().length; go.disabled = !n; go.textContent = n ? `Copy ${n} unit${n === 1 ? "" : "s"}` : "Copy"; };
  q("#cc-close").onclick = () => { box.hidden = true; box.innerHTML = ""; };
  q("#cc-from").onchange = async (e) => {
    from = e.target.value; units = []; q("#cc-units").innerHTML = ""; msg(""); go.disabled = true; if (!from) return;
    const asked = from; let d; try { d = await api(`/api/course-copy/${courseId}?from=${from}`); } catch (err) { return msg(err.message); }
    if (asked !== from) return; // another course was chosen meanwhile
    units = d.units;
    q("#cc-units").innerHTML = `<div class="tablewrap"><table><thead><tr><th>Unit</th><th>Has</th><th>Copy into</th></tr></thead><tbody>${units.map((u, i) => `<tr><td>${esc(u.title)}</td><td>${u.topics} topics · ${u.notes} PDFs · ${u.questions} quiz questions</td>
      <td><select data-ccu="${i}" aria-label="Copy ${esc(u.title)} into"><option value="">Don't copy</option><option value="+" ${!u.to && !d.mine.length ? "selected" : ""}>＋ New unit with this name</option>${d.mine.map((t) => `<option value="=${esc(t)}" ${t === u.to ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table></div>`;
    box.querySelectorAll("[data-ccu]").forEach((s) => { s.onchange = ready; }); ready();
  };
  go.onclick = async () => {
    const list = chosen(), sum = { topics: 0, notes: 0, questions: 0 };
    box.querySelectorAll("select,button").forEach((x) => { x.disabled = true; });
    try {
      for (const [i, x] of list.entries()) {
        msg(`Copying ${i + 1} of ${list.length}: ${x.unit}…`);
        const r = await api("/api/course-copy/" + courseId, { json: { from: Number(from), unit: x.unit, to: x.to } });
        Object.keys(sum).forEach((k) => { sum[k] += r[k]; });
      }
      toast(`Copied ${sum.topics} topics, ${sum.notes} PDFs and ${sum.questions} quiz questions`); O = null; render();
    } catch (e) { box.querySelectorAll("select,button").forEach((x) => { x.disabled = false; }); msg(`${e.message} Copied so far: ${sum.topics} topics. Press Copy again to finish; nothing is copied twice.`); }
  };
}
