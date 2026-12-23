// Admin → Courses → a course → "⬆ Add notes (PDFs)": many PDFs at once, one topic for each file, placed in its chapter by file name.
//   "C06-02 Exercise 6.1.pdf"  chapter 6, 2nd file    "6.2 Similar Figures.pdf"  chapter 6    "Chapter 6 - Triangles.pdf"  chapter 6
// A topic that already has the same name in that unit gets the PDF; its text, video and quiz stay as they are.
function parseNoteName(file) {
  const s = String(file).replace(/\.pdf$/i, "").replace(/_/g, " ").replace(/\s+/g, " ").trim();
  let m = s.match(/^c(\d{1,2})[-. ](\d{1,3})\s+(.+)$/i); if (m) return { chapter: +m[1], title: m[3].slice(0, 140) };
  m = s.match(/^(?:chapter|unit|ch)\s*(\d{1,2})\b/i) || s.match(/^(\d{1,2})\.\d/) || s.match(/^exercise\s+(\d{1,2})\.\d/i);
  return { chapter: m ? +m[1] : 0, title: s.slice(0, 140) || "Notes" };
}
function unitForChapter(units, n) { // index of the unit called "Chapter 6: …" / "Unit 6 …" / "6. …", or -1
  return n ? units.findIndex((u) => { const m = String(u.title).match(/^\s*(?:(?:chapter|unit)\s*)?(\d{1,2})\b(?!\.\d)/i); return !!m && +m[1] === n; }) : -1;
}
// The topic a file belongs to: the same name, or the same name once signs that a file name can't hold (? : ' ^) are left out,
// as long as the topic number is the same too: "4.2 Straight-Line Motion Connecting…" goes to "4.2 Straight-Line Motion: Connecting…".
function topicFor(topics, title) {
  const same = (t) => String(t).trim().toLowerCase(), plain = (t) => same(t).replace(/[^a-z0-9]+/g, ""), num = (t) => (String(t).match(/^\s*(\d+\.\d+)\s/) || [])[1];
  return topics.find((l) => same(l.title) === same(title)) || topics.find((l) => num(title) && num(l.title) === num(title) && plain(l.title) === plain(title)) || null;
}
const NOTES_MAX = 25 * 1024 * 1024;

function openNotesUpload(box, courseId) {
  box.hidden = false;
  box.innerHTML = `<div class="card"><h3 style="margin-top:0">Add notes (PDFs)</h3>
    <p class="hint">Choose all the PDFs together (up to 25 MB each). Each file becomes a topic with its PDF. The chapter is read from the file name, such as <b>C06-02 Exercise 6.1.pdf</b> or <b>6.2 Similar Figures.pdf</b>.</p>
    <input type="file" id="cn-files" accept="application/pdf" multiple aria-label="Notes PDFs">
    <div id="cn-list"></div><p class="hint" id="cn-msg" aria-live="polite"></p>
    <div class="actions"><button class="btn small" type="button" id="cn-go" disabled>Upload</button><button class="btn secondary small" type="button" id="cn-close">Close</button></div></div>`;
  let rows = [], busy = false;
  const q = (s) => box.querySelector(s), msg = (t) => { q("#cn-msg").textContent = t; };
  const existing = (r) => { const u = O.units[r.unit]; return u ? topicFor(u.lessonIds.map((id) => O.byId.get(id)).filter(Boolean), r.title) : null; };
  const ready = () => rows.filter((r) => r.unit >= 0 && r.title.trim() && !r.bad && !r.done);
  const draw = () => {
    q("#cn-list").innerHTML = rows.length ? `<div class="tablewrap"><table><thead><tr><th>File</th><th>Unit</th><th>Topic name</th><th></th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${esc(r.file.name)}<div class="hint">${(r.file.size / 1048576).toFixed(1)} MB</div></td>
      <td><select data-cnu="${i}" aria-label="Unit for ${esc(r.file.name)}" ${busy || r.done ? "disabled" : ""}><option value="-1">Choose…</option>${O.units.map((u, k) => `<option value="${k}" ${k === r.unit ? "selected" : ""}>${esc(u.title)}</option>`).join("")}</select></td>
      <td><input data-cnt="${i}" value="${esc(r.title)}" maxlength="140" aria-label="Topic name for ${esc(r.file.name)}" ${busy || r.done ? "disabled" : ""}></td>
      <td>${r.done ? '<span class="chip ok">✓ Added</span>' : r.bad ? `<span class="chip bad">${esc(r.bad)}</span>` : r.unit < 0 ? '<span class="chip warn">Choose a unit</span>' : existing(r) ? `<span class="chip warn">${existing(r).hasFile ? "Replaces its PDF" : "Adds to this topic"}</span>` : '<span class="chip">New topic</span>'}</td></tr>`).join("")}</tbody></table></div>
      <label class="check" style="margin-top:.6rem"><input type="checkbox" id="cn-show" checked ${busy ? "disabled" : ""}> Show new topics to enrolled students right away</label>` : "";
    const n = ready().length; q("#cn-go").disabled = busy || !n; q("#cn-go").textContent = n ? `Upload ${n} file${n === 1 ? "" : "s"}` : "Upload";
  };
  q("#cn-files").addEventListener("change", (e) => {
    rows = [...e.target.files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })).map((file) => {
      const p = parseNoteName(file.name);
      return { file, title: p.title, unit: unitForChapter(O.units, p.chapter), done: false, bad: !/\.pdf$/i.test(file.name) ? "Not a PDF" : file.size > NOTES_MAX ? "Over 25 MB" : "" };
    });
    msg(""); draw();
  });
  box.onchange = (e) => {
    const u = e.target.closest("[data-cnu]"), t = e.target.closest("[data-cnt]"); if (busy) return;
    if (u) { rows[+u.dataset.cnu].unit = +u.value; draw(); } else if (t) { rows[+t.dataset.cnt].title = t.value; draw(); }
  };
  q("#cn-close").onclick = () => { if (busy) return; box.hidden = true; box.innerHTML = ""; };
  q("#cn-go").onclick = async () => {
    const list = ready(), show = q("#cn-show").checked, over = list.filter((r) => (existing(r) || {}).hasFile).length;
    if (over && !confirm(`${over} topic${over === 1 ? "" : "s"} already ha${over === 1 ? "s" : "ve"} a file. Replace ${over === 1 ? "it" : "them"}?`)) return;
    busy = true; draw(); let ok = 0; const fails = [];
    for (const [i, r] of list.entries()) {
      msg(`Uploading ${i + 1} of ${list.length}: ${r.file.name}. Keep this page open.`);
      try {
        const fd = new FormData(); fd.append("file", r.file);
        const up = await api("/api/admin/upload", { form: fd });
        const old = existing(r), id = old ? old.id : (await api(`/api/builder/courses/${courseId}/lessons`, { json: { title: r.title, unitTitle: O.units[r.unit].title, published: show } })).id;
        const { lesson } = await api("/api/builder/lessons/" + id);
        await api("/api/builder/lessons/" + id, { json: Object.assign({}, lesson, { published: !!lesson.published, fileKey: up.key, fileName: up.name }) });
        r.done = true; ok++;
      } catch (e) { fails.push(`${r.file.name}: ${e.message}`); if (e.status === 401) break; }
      const ol = await api("/api/builder/courses/" + courseId + "/outline").catch(() => null); if (ol) setOutline(ol); // so a retry finds a topic that was made without its file
    }
    busy = false; draw(); msg(`${ok} of ${list.length} added.${fails.length ? " Not added: " + fails.join("; ") + ". Press Upload to try those again." : ""}`);
    if (!fails.length) { toast(`${ok} notes added`); drawOutline(courseId); }
  };
}
if (typeof module !== "undefined") module.exports = { parseNoteName, unitForChapter, topicFor };
