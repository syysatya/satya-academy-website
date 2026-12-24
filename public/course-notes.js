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
  return topics.find((l) => same(l.title) === same(title)) || topics.find((l) => num(l.title) === num(title) && plain(title) && plain(l.title) === plain(title)) || null;
}
// The unit for a file. groups: [{ title, topics: [{ title }] }]. Units are often plain names ("Basics of Geometry"), so after
// the chapter number in the unit's name we look for the topic itself, then for a unit whose topics are numbered 2.1, 2.2…,
// and last take chapter 2 as the 2nd unit when no unit has a number.
function unitForFile(groups, p) {
  const byNo = unitForChapter(groups, p.chapter); if (byNo >= 0) return byNo;
  const pos = p.chapter && p.chapter <= groups.length && groups.every((g, i) => unitNo(groups, i) === i + 1) ? p.chapter - 1 : -1;
  if (pos >= 0 && topicFor(groups[pos].topics, p.title)) return pos;
  const byTopic = groups.findIndex((g) => topicFor(g.topics, p.title)); if (byTopic >= 0) return byTopic;
  const byTopicNo = p.chapter ? groups.findIndex((g) => g.topics.some((t) => String(t.title).trim().startsWith(p.chapter + "."))) : -1;
  return byTopicNo >= 0 ? byTopicNo : pos;
}
// The number a file name uses for a unit: the one in its name, or its place in the course when no unit has a number (0 = none).
function unitNo(units, i) {
  const own = (u) => { for (let n = 1; n < 100; n++) if (unitForChapter([u], n) === 0) return n; return 0; };
  return units.some(own) ? own(units[i]) : i + 1;
}
const two = (n) => String(n).padStart(2, "0");
// The exact file name to ask for, for every topic: signs a file name can't hold are left out; a name used twice gets "C02-05 " in front.
function noteFileNames(groups) {
  const clean = (t) => String(t).replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 140).replace(/[. ]+$/, "");
  const seen = {}; groups.forEach((g) => g.topics.forEach((t) => { const k = clean(t.title).toLowerCase(); seen[k] = (seen[k] || 0) + 1; }));
  return groups.map((g, i) => g.topics.map((t, k) => { const n = clean(t.title), no = unitNo(groups, i); return (seen[n.toLowerCase()] > 1 && no ? `C${two(no)}-${two(k + 1)} ` : "") + n + ".pdf"; }));
}
// The prompt for ChatGPT: split the notes into one PDF for each topic of THIS course, named so that the upload finds the topic.
function notesPrompt(course, groups) {
  const names = noteFileNames(groups);
  const list = groups.map((g, i) => `Unit ${unitNo(groups, i) || "(no number)"}: ${g.title}\n${names[i].length ? names[i].map((n) => "  " + n).join("\n") : "  (no topics yet)"}`).join("\n");
  return `I am attaching PDF notes for my course "${course}". Use Python to split them into one PDF for each topic, make the files small WITHOUT losing quality, and give me ZIP files to download. Do the work on the real files; do not only describe it.

STEP 1 - FIND THE TOPICS
- Look at every page (text, and the page image if it is handwritten or scanned) and find where each topic starts and ends.
- Match each part to a topic in the FILE NAMES list at the end.
- If a topic starts in the middle of a page, put that page in both files, so nothing is cut off.
- Exercises, examples and answers stay with their topic. Leave out only blank pages.
- If a PDF already holds one topic, do not split it; just rename and optimise it.
- Show me a table: file name, source PDF, pages from-to. If you are unsure about any part, stop and ask me before you split. If not, go on.

STEP 2 - SPLIT
- Copy the original pages (PyMuPDF insert_pdf). Never retype, redraw, crop or take pictures of the pages.
- Keep the page order, colours, handwriting, diagrams and selectable text exactly as they are.
- Turn a page only if it is clearly sideways or upside down.

STEP 3 - MAKE EACH FILE SMALLER, KEEP THE QUALITY
- First use lossless saving only: doc.subset_fonts(), then doc.save(name, garbage=4, deflate=True, deflate_images=True, deflate_fonts=True, clean=True, use_objstms=1).
- Only if a file is still over 10 MB: reduce pictures that are above 250 dpi to 200 dpi, JPEG quality 88 (doc.rewrite_images(dpi_threshold=250, dpi_target=200, quality=88)). Do not touch other pictures.
- If the "optimised" file is not smaller than the plain split file, keep the plain one.
- Every file must be under 25 MB. If one is still bigger, tell me; do not lower the quality more.

STEP 4 - FILE NAMES (very important)
- Use the names in the list EXACTLY, letter for letter, including the number and ".pdf".
- One file for each topic. If a topic has notes in two places, join them into one file.
- For a part that is not in the list, use "C<unit number, 2 digits>-<order, 2 digits> <short title>.pdf", for example "C02-07 Extra Practice.pdf".
- No folders inside the ZIP, and nothing in it except the PDFs.

STEP 5 - CHECK, THEN GIVE ME THE FILES
- Open every new file: the page count is right, no page is blank or missing, and the first and last page look as sharp as the original.
- Give one ZIP for each unit. If there is too much for one go, finish one unit, give me its ZIP, then go on with the next.
- End with a table: file name, pages, size before, size after. Then list the topics that had no notes, and any pages you left out.

FILE NAMES
${list}
`;
}
const NOTES_MAX = 25 * 1024 * 1024;

function openNotesUpload(box, courseId) {
  box.hidden = false;
  box.innerHTML = `<div class="card"><h3 style="margin-top:0">Add notes (PDFs)</h3>
    <p class="hint">Choose all the PDFs together (up to 25 MB each). Each file becomes a topic with its PDF. The unit and topic are read from the file name, such as <b>6.2 Similar Figures.pdf</b> or <b>C06-02 Exercise 6.1.pdf</b>.</p>
    <details class="card" style="padding:.6rem .9rem;margin:.4rem 0 .8rem;background:var(--surface2)" open><summary style="cursor:pointer;font-weight:700">✂️ Notes not split yet? Let ChatGPT do it</summary>
      <ol class="hint" style="margin:.5rem 0 .6rem 1.2rem;padding:0"><li>Copy the prompt. It already has this course's units and topic names.</li><li>Paste it into ChatGPT and attach your notes PDF. For a big book, do one or two chapters at a time.</li><li>Download the ZIP, right-click it and choose <b>Extract All</b>.</li><li>Choose the PDFs below. Each one finds its own unit and topic.</li></ol>
      <button class="btn small" type="button" id="cn-copy">📋 Copy ChatGPT prompt</button>
      <details style="margin-top:.6rem"><summary class="hint" style="cursor:pointer">See the prompt</summary><textarea id="cn-prompt" rows="12" readonly aria-label="ChatGPT prompt" style="width:100%;font-size:.85rem"></textarea></details></details>
    <input type="file" id="cn-files" accept="application/pdf" multiple aria-label="Notes PDFs">
    <div id="cn-list"></div><p class="hint" id="cn-msg" aria-live="polite"></p>
    <div class="actions"><button class="btn small" type="button" id="cn-go" disabled>Upload</button><button class="btn secondary small" type="button" id="cn-close">Close</button></div></div>`;
  let rows = [], busy = false;
  const q = (s) => box.querySelector(s), msg = (t) => { q("#cn-msg").textContent = t; };
  const groups = () => O.units.map((u) => ({ title: u.title, topics: u.lessonIds.map((id) => O.byId.get(id)).filter(Boolean) }));
  q("#cn-prompt").value = notesPrompt(O.course.title, groups());
  q("#cn-copy").onclick = async () => {
    const ta = q("#cn-prompt"), b = q("#cn-copy"); ta.value = notesPrompt(O.course.title, groups()); // topics may have changed since the box opened
    try { await navigator.clipboard.writeText(ta.value); b.textContent = "✓ Copied. Paste it into ChatGPT"; setTimeout(() => { b.textContent = "📋 Copy ChatGPT prompt"; }, 4000); }
    catch (e) { ta.closest("details").open = true; ta.focus(); ta.select(); toast("Press Ctrl+C to copy the prompt."); }
  };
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
      return { file, title: p.title, unit: unitForFile(groups(), p), done: false, bad: !/\.pdf$/i.test(file.name) ? "Not a PDF" : file.size > NOTES_MAX ? "Over 25 MB" : "" };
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
if (typeof module !== "undefined") module.exports = { parseNoteName, unitForChapter, topicFor, unitForFile, noteFileNames, notesPrompt };
