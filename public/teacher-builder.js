// Teacher dashboard: courses list, course builder (units, topics, drag and drop), lesson editor, archive/delete.
// Uses globals from teacher.html: render, guarded, openCourse, editLesson, quizLesson, uploadControl, wireUpload.
/* global render guarded openCourse editLesson quizLesson quizReturn uploadControl wireUpload lessonHtml inlineHtml pastedMarkdown mathify */

let courseTab = "content", O = null, unitOpen = new Set(), dirty = false, archivedOpen = false;
window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
function leaveOk() { if (!dirty) return true; if (!confirm("You have unsaved changes. Leave without saving?")) return false; dirty = false; return true; }
function statusChip(c) {
  return c.archivedAt ? '<span class="chip bad">Archived</span>' : c.published ? '<span class="chip ok">Published</span>' : '<span class="chip warn">Draft · hidden from students</span>';
}
function closeMenus(except) { document.querySelectorAll("details.kebab[open]").forEach((d) => { if (d !== except) d.removeAttribute("open"); }); }
document.addEventListener("click", (e) => { if (!e.target.closest("details.kebab")) closeMenus(); });
function kebab(items) {
  return `<details class="kebab"><summary aria-label="More actions" title="More actions">⋮</summary><div class="kmenu">${items.filter(Boolean).map(([attrs, label, danger]) => `<button type="button" ${attrs}${danger ? ' class="danger"' : ""}>${label}</button>`).join("")}</div></details>`;
}

// ================= Courses list =================
// Same look as the student course cards (course-page.js), with the admin's numbers. Also used by Lessons & topics in teacher.html.
function adminCourseCard(c, attr) {
  return `<button class="card ccard cp-card" ${attr}="${c.id}" type="button"><span class="cp-banner">${courseArt(c.title)}</span>
    <span class="body"><strong class="cp-name">${esc(c.title)}</strong><span class="muted">${esc(c.grade || "No grade set")}</span>
    <span class="cp-nums"><span><small>Topics</small><b>${c.lessonCount}</b></span><span><small>Students</small><b>${c.studentCount}</b></span></span>
    <span class="cp-state">${statusChip(c)}</span>${!c.archivedAt && !c.published && c.studentCount ? '<span class="warntext">Enrolled students can\'t see this draft.</span>' : ""}</span></button>`;
}
async function viewCourses() {
  const { courses } = await api("/api/admin/courses");
  const active = courses.filter((c) => !c.archivedAt), archived = courses.filter((c) => c.archivedAt);
  const card = (c) => adminCourseCard(c, "data-open");
  $("#view").innerHTML = `<div class="pagehead"><div><h1>Courses</h1><p class="muted">${active.length} active course${active.length === 1 ? "" : "s"}${archived.length ? ` · ${archived.length} archived` : ""}</p></div>
    <button class="btn" id="newcourse" type="button">+ New course</button></div>
    <div class="card" id="newbox" hidden><h2 style="margin-top:0">New course</h2><form id="addcourse"><div class="row"><div><label for="c-title">Course title</label><input id="c-title" placeholder="e.g. Geometry" required></div>
    <div><label for="c-grade">Grade or level</label><input id="c-grade" placeholder="e.g. Grade 9"></div></div>
    <label for="c-desc">Short description</label><textarea id="c-desc" rows="2"></textarea>
    <p class="hint">New courses start as drafts. Publish when you are ready for enrolled students to see them.</p>
    <div class="actions"><button class="btn" type="submit">Create course</button><button class="btn secondary" type="button" id="cancelnew">Cancel</button></div></form></div>
    ${active.length ? `<div class="cgrid">${active.map(card).join("")}</div>` : '<div class="card empty"><h3>No courses yet</h3><p>Create your first course with the button above.</p></div>'}
    ${archived.length ? `<details class="archivelist" ${archivedOpen ? "open" : ""}><summary>Archived courses (${archived.length})</summary><p class="hint">Archived courses are hidden from students. Open one to restore it or delete it for good.</p><div class="cgrid">${archived.map(card).join("")}</div></details>` : ""}`;
  $("#newcourse").addEventListener("click", () => { $("#newbox").hidden = false; $("#c-title").focus(); });
  $("#cancelnew").addEventListener("click", () => { $("#newbox").hidden = true; });
  const al = $(".archivelist"); if (al) al.addEventListener("toggle", () => { archivedOpen = al.open; });
  $("#addcourse").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    const r = await api("/api/admin/courses", { json: { title: $("#c-title").value, grade: $("#c-grade").value, description: $("#c-desc").value } });
    openCourse = r.id; courseTab = "content"; render();
  }); });
  document.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => { openCourse = Number(b.dataset.open); courseTab = "content"; O = null; render(); }));
}

// ================= One course =================
async function viewCourse(id) {
  const [d, ol] = await Promise.all([api("/api/admin/courses/" + id), api("/api/builder/courses/" + id + "/outline")]);
  const c = d.course; setOutline(ol);
  const draftWarn = !c.archivedAt && !c.published && d.students.length;
  $("#view").innerHTML = `<p><button class="back" id="back" type="button">← All courses</button></p>
  <div class="pagehead"><div><h1>${esc(c.title)}</h1><p class="muted" style="margin:0">${esc(c.grade || "")}${c.grade ? " · " : ""}${d.lessons.length} topics · ${d.students.length} student${d.students.length === 1 ? "" : "s"} ${statusChip(c)}</p></div>
    <div class="actions" style="margin:0"><a class="btn secondary" href="/learn#/c/${id}" target="_blank" rel="noopener">Preview as student ↗</a>${d.courseWork ? `<a class="btn secondary" href="/course-work?c=${id}&staff=1">Grades and labs</a>` : ""}
    ${c.archivedAt ? "" : `<label title="Public: anyone can read this course, no login needed. Private: only students you enrol can see it." style="display:inline-flex;gap:.3rem;align-items:center;margin:0">Who can see it<select id="vis" style="width:auto"><option value="private">Private · enrolled students</option><option value="public" ${c.visibility === "public" ? "selected" : ""}>Public · everyone</option></select></label>`}
    ${c.archivedAt ? "" : `<button class="btn ${c.published ? "secondary" : ""}" id="pubtoggle" type="button">${c.published ? "Unpublish" : "Publish course"}</button>`}</div></div>
  ${c.archivedAt ? `<div class="banner bad"><div><strong>This course is archived.</strong> Students can't see it. Restore it to use it again, or delete it permanently.</div><div class="actions" style="margin:0"><button class="btn secondary small" id="restore" type="button">Restore course</button><button class="btn danger small" id="delforever" type="button">Delete permanently…</button></div></div>` : ""}
  ${draftWarn ? `<div class="banner warn"><div><strong>${d.students.length} enrolled student${d.students.length === 1 ? " can't" : "s can't"} see this course</strong> because it is a draft.</div><button class="btn small" id="pubnow" type="button">Publish now</button></div>` : ""}
  <div class="tabs subtabs" role="tablist">${[["content", "Content"], ["homework", `Course practice (${d.assignments.length})`], ["students", `Students (${d.students.length})`], ["units", "Units & progress"], ["settings", "Settings"], ...(hasStudio(c.title) ? [["studio", "Content status"]] : [])].map(([k, l]) => `<button role="tab" aria-selected="${courseTab === k}" data-ctab="${k}">${l}</button>`).join("")}</div>
  <div id="ctab"></div>`;
  $("#back").addEventListener("click", () => { openCourse = null; O = null; render(); });
  document.querySelectorAll("[data-ctab]").forEach((b) => b.addEventListener("click", () => { if (b.dataset.ctab === "units") { tab = "curriculum"; curriculumCourse = id; render(); return; } courseTab = b.dataset.ctab; render(); }));
  const setPub = (on) => api("/api/admin/courses/" + id + "/update", { json: { title: c.title, grade: c.grade, description: c.description, published: on } });
  const vs = $("#vis"); if (vs) vs.addEventListener("change", () => guarded(vs, async () => { await api("/api/admin/courses/" + id + "/update", { json: { title: c.title, grade: c.grade, description: c.description, published: !!c.published, visibility: vs.value } }); c.visibility = vs.value; toast(vs.value === "public" ? "Course is public: anyone can read it once published" : "Course is private: only enrolled students"); }));
  const pt = $("#pubtoggle"); if (pt) pt.addEventListener("click", () => guarded(pt, async () => { await setPub(!c.published); toast(c.published ? "Course unpublished: students can't see it" : "Course published"); render(); }));
  const pn = $("#pubnow"); if (pn) pn.addEventListener("click", () => guarded(pn, async () => { await setPub(true); toast("Course published"); render(); }));
  const rs = $("#restore"); if (rs) rs.addEventListener("click", () => guarded(rs, async () => { await api("/api/builder/courses/" + id + "/archive", { json: { archived: false } }); toast("Course restored as a draft"); render(); }));
  const df = $("#delforever"); if (df) df.addEventListener("click", () => deleteForever(c));
  if (courseTab === "homework") courseHomework(id, d);
  else if (courseTab === "students") courseStudents(id, d);
  else if (courseTab === "settings") courseSettings(id, c, d);
  else if (courseTab === "studio" && hasStudio(c.title)) courseStudio(id);
  else drawOutline(id);
}
function deleteForever(c) {
  const typed = prompt(`Delete "${c.title}" permanently?\n\nThis removes every topic, quiz, homework, submission, student result and file in this course. It cannot be undone.\n\nType the course name to confirm:`);
  if (typed === null) return;
  if (typed.trim() !== c.title.trim()) { toast("The name didn't match, so nothing was deleted.", true); return; }
  guarded(null, async () => { await api("/api/admin/courses/" + c.id + "/delete", { json: {} }); toast("Course deleted"); openCourse = null; render(); });
}

// ---------- Content tab: units and topics ----------
function setOutline(ol) {
  const byId = new Map(ol.lessons.map((l) => [l.id, l]));
  const units = ol.units.map((u) => ({ id: u.id, title: u.title, description: u.description, lessonIds: ol.lessons.filter((l) => l.unitTitle === u.title).map((l) => l.id) }));
  const inUnit = new Set(units.flatMap((u) => u.lessonIds));
  const firstLoad = !O || O.courseId !== ol.course.id;
  O = { courseId: ol.course.id, course: ol.course, units, loose: ol.lessons.filter((l) => !inUnit.has(l.id)).map((l) => l.id), byId };
  if (firstLoad) { unitOpen = new Set(units.length <= 3 ? units.map((u) => u.id) : units.slice(0, 1).map((u) => u.id)); }
}
async function saveOutline(msg) {
  const r = await api("/api/builder/courses/" + O.courseId + "/outline", { json: { units: O.units.map((u) => ({ id: u.id, title: u.title, description: u.description, lessonIds: u.lessonIds })), loose: O.loose } });
  const prevTitles = new Map(O.units.filter((u) => u.id !== null).map((u) => [u.title, u.id])), wasOpen = new Set([...unitOpen].map((id) => (O.units.find((u) => u.id === id) || {}).title));
  setOutline(r);
  unitOpen = new Set(O.units.filter((u) => wasOpen.has(u.title) || !prevTitles.has(u.title)).map((u) => u.id));
  drawOutline(O.courseId); if (msg) toast(msg);
}
function topicRow(l) {
  const meta = [l.estimatedMinutes ? l.estimatedMinutes + " min" : "", l.hasContent ? "Lesson" : "No lesson text yet", l.hasVideo ? "Video" : "", l.hasFile ? "File" : "", l.questionCount ? l.questionCount + "-question quiz" : "No quiz"].filter(Boolean).join(" · ");
  const icon = l.hasContent ? "📄" : l.hasVideo ? "▶" : "○";
  return `<div class="trow" draggable="true" data-lesson="${l.id}"><span class="grip" title="Drag to move" aria-hidden="true">⠿</span><span class="ticon" aria-hidden="true">${icon}</span>
    <div class="tmain"><button type="button" class="tlink" data-edit="${l.id}">${esc(l.title)}</button><div class="tmeta">${meta}${l.published ? "" : ' · <span class="chip warn">Hidden</span>'}</div></div>
    ${kebab([[`data-edit="${l.id}"`, "Edit lesson"], [`data-quiz="${l.id}"`, `Edit quiz${l.questionCount ? " (" + l.questionCount + ")" : ""}`], [`data-preview="${l.id}"`, "Preview as student ↗"], [`data-vis="${l.id}"`, l.published ? "Hide from students" : "Show to students"], [`data-tup="${l.id}"`, "Move up"], [`data-tdown="${l.id}"`, "Move down"], [`data-del="${l.id}"`, "Delete topic", true]])}</div>`;
}
function drawOutline(courseId) {
  const box = $("#ctab"); if (!box) return;
  const unitCard = (u, i) => {
    const ls = u.lessonIds.map((id) => O.byId.get(id)).filter(Boolean), open = unitOpen.has(u.id), mins = ls.reduce((s, l) => s + (l.estimatedMinutes || 0), 0);
    return `<section class="unit ${open ? "open" : ""}" data-unit="${i}"><div class="uhead" draggable="true" data-unitdrag="${i}"><span class="grip" title="Drag to reorder units" aria-hidden="true">⠿</span>
      <button type="button" class="utoggle" data-toggle="${i}" aria-expanded="${open}"><span class="caret" aria-hidden="true">▸</span><span class="utitle">${esc(u.title)}</span></button>
      <span class="ucount">${ls.length} topic${ls.length === 1 ? "" : "s"}${mins ? ` · ${Math.round(mins / 6) / 10} h` : ""}</span>
      ${kebab([[`data-uedit="${i}"`, "Rename / description"], [`data-uadd="${i}"`, "Add topic"], i > 0 && [`data-uup="${i}"`, "Move unit up"], i < O.units.length - 1 && [`data-udown="${i}"`, "Move unit down"], [`data-udel="${i}"`, "Delete unit", true]])}</div>
      <div class="ubody" data-drop="${i}">${u.description ? `<p class="udesc">${esc(u.description)}</p>` : ""}<div class="uedit" id="uedit-${i}" hidden></div>
      ${ls.map(topicRow).join("") || '<p class="muted droph">No topics yet. Add one below or drag topics here.</p>'}
      <form class="addtopic" data-addto="${i}"><input placeholder="+ Add a topic to this unit (type its title and press Enter)" aria-label="New topic title in ${esc(u.title)}"><button class="btn small" type="submit">Add</button></form></div></section>`;
  };
  const looseLs = O.loose.map((id) => O.byId.get(id)).filter(Boolean);
  box.innerHTML = `<div class="outlinebar"><button class="btn small" id="addunit" type="button">+ Add unit</button><button class="btn secondary small" id="expandall" type="button">Expand all</button><button class="btn secondary small" id="collapseall" type="button">Collapse all</button>
<button class="btn secondary small" id="unitimport" type="button">⇪ Bulk quiz import</button><button class="btn secondary small" id="notesup" type="button">⬆ Add notes (PDFs)</button><button class="btn secondary small" id="coursecopy" type="button">⧉ Copy from another course</button>
    <span class="hint" style="margin:0 0 0 auto">Drag ⠿ to reorder. Click a topic to open it.</span></div><div id="packbox"></div><div id="unitimportbox" hidden></div><div id="notesbox" hidden></div><div id="copybox" hidden></div>
    <form class="card" id="newunit" hidden><label for="nu-title" style="margin-top:0">Unit name</label><input id="nu-title" placeholder="e.g. Unit 2: Fractions and Decimals" required>
      <label for="nu-desc">Description (optional)</label><textarea id="nu-desc" rows="2" placeholder="What students will learn in this unit"></textarea>
      <div class="actions"><button class="btn" type="submit">Add unit</button><button class="btn secondary" type="button" id="nu-cancel">Cancel</button></div></form>
    <div class="outline">${O.units.map(unitCard).join("")}
    ${looseLs.length || !O.units.length ? `<section class="unit open loose"><div class="uhead"><span class="utitle" style="padding-left:.4rem">${O.units.length ? "Topics without a unit" : "Topics"}</span><span class="ucount">${looseLs.length} topic${looseLs.length === 1 ? "" : "s"}</span></div>
      <div class="ubody" data-drop="loose">${looseLs.map(topicRow).join("") || '<p class="muted droph">No topics yet.</p>'}
      <form class="addtopic" data-addto="loose"><input placeholder="+ Add a topic (type its title and press Enter)" aria-label="New topic title"><button class="btn small" type="submit">Add</button></form></div></section>` : ""}</div>`;
  wireOutline(courseId);
}
function findLesson(id) {
  for (const u of O.units) { const i = u.lessonIds.indexOf(id); if (i >= 0) return { list: u.lessonIds, i }; }
  const i = O.loose.indexOf(id); return { list: O.loose, i };
}
// Ready-made content waiting in the site's code for this course (cloudflare/course-packs.ts). Shown only when there is something new.
async function packBanner(courseId) {
  const box = $("#packbox"); if (!box) return;
  let d; try { d = await api("/api/course-packs/" + courseId); } catch (e) { return; }
  const todo = d.packs.filter((p) => p.newQuestions || p.newFrqs || p.newLabs || p.newWork || p.newLessons || p.newSheets);
  if (!todo.length || !box.isConnected) return;
  box.innerHTML = `<div class="banner warn"><div><strong>New content is ready to load.</strong> ${todo.map((p) => p.topics === 0 ? `${esc(p.name)}: ${p.newLessons} lessons in the outline, ${p.newLabs} practice challenges and ${p.newWork} graded assignments` : !p.newQuestions && !p.newFrqs ? `${esc(p.name)}: ${[p.newLessons && `${p.newLessons} lessons`, p.newSheets && `${p.newSheets} interactive worksheets`].filter(Boolean).join(" and ")}` : `${esc(p.name)}: ${p.newQuestions} quiz questions and ${p.newFrqs} free-response questions for ${p.found} topics`).join(". ")}. Your own lesson text, notes, questions and worksheets are kept.</div><button class="btn" type="button" id="loadpack">Load content</button></div>`;
  // Every unit is loaded, not just the ones listed: repeating is safe and fills question-bank copies an earlier load missed.
  $("#loadpack").addEventListener("click", (e) => guarded(e.target, async () => { 
    const all = [...todo, ...d.packs.filter((p) => !todo.includes(p))], b = e.target; // the new units first
    for (const [i, p] of all.entries()) for (let turn = 1; ; turn++) {
      b.textContent = `Loading ${i + 1} of ${all.length}…`;
      try { await api("/api/course-packs/" + courseId, { json: { pack: p.name } }); break; }
      catch (err) { if (turn > 4 || (err.status && err.status < 500)) { b.textContent = "Load content"; throw err; } b.textContent = `Database busy, continuing in a moment (${i + 1} of ${all.length})…`; await new Promise((ok) => setTimeout(ok, 11000)); }
    }
    toast("Content loaded"); O = null; render(); }));
}
function wireOutline(courseId) {
  packBanner(courseId);
  const box = $("#ctab"), save = (msg) => guarded(null, () => saveOutline(msg));
  $("#addunit").addEventListener("click", () => { $("#newunit").hidden = false; $("#nu-title").focus(); });
  $("#nu-cancel").addEventListener("click", () => { $("#newunit").hidden = true; });
  $("#newunit").addEventListener("submit", (e) => { e.preventDefault(); const title = $("#nu-title").value.trim(); if (!title) return;
    O.units.push({ id: null, title, description: $("#nu-desc").value.trim(), lessonIds: [] }); save("Unit added"); });
  $("#unitimport").addEventListener("click", () => { const b = $("#unitimportbox"); if (!b.hidden) { b.hidden = true; return; } openUnitImport(b, O.course, O.units, O.byId, O.loose); });
  $("#notesup").addEventListener("click", () => { const b = $("#notesbox"); if (b.hidden) openNotesUpload(b, courseId); });
  $("#coursecopy").addEventListener("click", () => { const b = $("#copybox"); if (b.hidden) openCourseCopy(b, courseId); });
  $("#expandall").addEventListener("click", () => { unitOpen = new Set(O.units.map((u) => u.id)); drawOutline(courseId); });
  $("#collapseall").addEventListener("click", () => { unitOpen = new Set(); drawOutline(courseId); });
  box.querySelectorAll("details.kebab").forEach((d) => d.addEventListener("toggle", () => { if (d.open) closeMenus(d); }));
  box.querySelectorAll("[data-toggle]").forEach((b) => b.addEventListener("click", () => { const u = O.units[Number(b.dataset.toggle)]; unitOpen.has(u.id) ? unitOpen.delete(u.id) : unitOpen.add(u.id); drawOutline(courseId); }));
  box.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => { editLesson = Number(b.dataset.edit); render(); }));
  box.querySelectorAll("[data-quiz]").forEach((b) => b.addEventListener("click", () => { quizLesson = Number(b.dataset.quiz); quizReturn = "course"; render(); }));
  box.querySelectorAll("[data-preview]").forEach((b) => b.addEventListener("click", () => { closeMenus(); window.open("/learn#/l/" + b.dataset.preview, "_blank", "noopener"); }));
  box.querySelectorAll("[data-vis]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const { lesson } = await api("/api/builder/lessons/" + b.dataset.vis);
    await api("/api/builder/lessons/" + lesson.id, { json: Object.assign({}, lesson, { published: !lesson.published }) });
    await saveOutline(lesson.published ? "Topic hidden from students" : "Topic visible to students");
  })));
  box.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
    const l = O.byId.get(Number(b.dataset.del));
    if (!confirm(`Delete the topic "${l.title}"?\n\nIts lesson text, quiz and student results for it are deleted. This cannot be undone.`)) return;
    guarded(null, async () => { await api("/api/admin/lessons/" + l.id + "/delete", { json: {} }); const f = findLesson(l.id); f.list.splice(f.i, 1); O.byId.delete(l.id); await saveOutline("Topic deleted"); });
  }));
  box.querySelectorAll("[data-tup],[data-tdown]").forEach((b) => b.addEventListener("click", () => {
    const id = Number(b.dataset.tup || b.dataset.tdown), f = findLesson(id), j = f.i + (b.dataset.tup ? -1 : 1);
    if (j < 0 || j >= f.list.length) { closeMenus(); return toast(b.dataset.tup ? "Already first in this unit. Drag it to move it to another unit." : "Already last in this unit. Drag it to move it to another unit."); }
    [f.list[f.i], f.list[j]] = [f.list[j], f.list[f.i]]; save();
  }));
  box.querySelectorAll("[data-uup],[data-udown]").forEach((b) => b.addEventListener("click", () => { const i = Number(b.dataset.uup || b.dataset.udown), j = i + (b.dataset.uup ? -1 : 1); [O.units[i], O.units[j]] = [O.units[j], O.units[i]]; save(); }));
  box.querySelectorAll("[data-udel]").forEach((b) => b.addEventListener("click", () => {
    const i = Number(b.dataset.udel), u = O.units[i];
    if (!confirm(`Delete the unit "${u.title}"?${u.lessonIds.length ? `\n\nIts ${u.lessonIds.length} topic${u.lessonIds.length === 1 ? " is" : "s are"} kept and moved to "Topics without a unit".` : ""}`)) return;
    O.loose = O.loose.concat(u.lessonIds); O.units.splice(i, 1); save("Unit deleted");
  }));
  box.querySelectorAll("[data-uadd]").forEach((b) => b.addEventListener("click", () => { closeMenus(); const i = Number(b.dataset.uadd); unitOpen.add(O.units[i].id); drawOutline(courseId); box.querySelector(`[data-addto="${i}"] input`).focus(); }));
  box.querySelectorAll("[data-uedit]").forEach((b) => b.addEventListener("click", () => {
    closeMenus(); const i = Number(b.dataset.uedit), u = O.units[i], ed = $("#uedit-" + i);
    unitOpen.add(u.id); if (!box.querySelector(`[data-unit="${i}"]`).classList.contains("open")) { drawOutline(courseId); return box.querySelector(`[data-uedit="${i}"]`).click(); }
    ed.hidden = false; ed.innerHTML = `<label style="margin-top:0">Unit name</label><input id="ue-t-${i}" value="${esc(u.title)}"><label>Description</label><textarea id="ue-d-${i}" rows="2">${esc(u.description)}</textarea>
      <div class="actions"><button class="btn small" type="button" id="ue-s-${i}">Save</button><button class="btn secondary small" type="button" id="ue-c-${i}">Cancel</button></div>`;
    $("#ue-t-" + i).focus();
    $("#ue-c-" + i).addEventListener("click", () => { ed.hidden = true; });
    $("#ue-s-" + i).addEventListener("click", () => { const t = $("#ue-t-" + i).value.trim(); if (!t) return toast("Enter a unit name.", true); u.title = t; u.description = $("#ue-d-" + i).value.trim(); save("Unit saved"); });
  }));
  box.querySelectorAll("form.addtopic").forEach((f) => f.addEventListener("submit", (e) => { e.preventDefault();
    const title = f.querySelector("input").value.trim(); if (!title) return;
    const to = f.dataset.addto, unitTitle = to === "loose" ? "" : O.units[Number(to)].title;
    guarded(e.submitter, async () => { const r = await api("/api/builder/courses/" + courseId + "/lessons", { json: { title, unitTitle } }); toast("Topic added: opening the editor"); editLesson = r.id; render(); });
  }));
  // ---- drag and drop ----
  let drag = null;
  box.querySelectorAll(".trow").forEach((row) => {
    row.addEventListener("dragstart", (e) => { drag = { kind: "lesson", id: Number(row.dataset.lesson) }; row.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", "lesson"); e.stopPropagation(); });
    row.addEventListener("dragend", () => { row.classList.remove("dragging"); box.querySelectorAll(".dropbefore,.dropafter,.dropinto").forEach((x) => x.classList.remove("dropbefore", "dropafter", "dropinto")); });
    row.addEventListener("dragover", (e) => { if (!drag || drag.kind !== "lesson") return; e.preventDefault(); e.stopPropagation(); const r = row.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2;
      box.querySelectorAll(".dropbefore,.dropafter,.dropinto").forEach((x) => x.classList.remove("dropbefore", "dropafter", "dropinto")); row.classList.add(after ? "dropafter" : "dropbefore"); });
    row.addEventListener("drop", (e) => { if (!drag || drag.kind !== "lesson") return; e.preventDefault(); e.stopPropagation(); const target = Number(row.dataset.lesson); if (target === drag.id) return;
      const after = row.classList.contains("dropafter"), from = findLesson(drag.id); from.list.splice(from.i, 1);
      const to = findLesson(target); to.list.splice(to.i + (after ? 1 : 0), 0, drag.id); drag = null; save("Topic moved"); });
  });
  box.querySelectorAll("[data-drop]").forEach((body) => {
    body.addEventListener("dragover", (e) => { if (!drag || drag.kind !== "lesson") return; e.preventDefault(); body.classList.add("dropinto"); });
    body.addEventListener("dragleave", (e) => { if (!body.contains(e.relatedTarget)) body.classList.remove("dropinto"); });
    body.addEventListener("drop", (e) => { if (!drag || drag.kind !== "lesson") return; e.preventDefault(); const from = findLesson(drag.id); from.list.splice(from.i, 1);
      (body.dataset.drop === "loose" ? O.loose : O.units[Number(body.dataset.drop)].lessonIds).push(drag.id); drag = null; save("Topic moved"); });
  });
  box.querySelectorAll("[data-unitdrag]").forEach((h) => {
    h.addEventListener("dragstart", (e) => { if (e.target.closest(".trow")) return; drag = { kind: "unit", i: Number(h.dataset.unitdrag) }; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", "unit"); });
    h.addEventListener("dragover", (e) => { if (!drag || drag.kind !== "unit") return; e.preventDefault(); h.classList.add("dropbefore"); });
    h.addEventListener("dragleave", () => h.classList.remove("dropbefore"));
    h.addEventListener("drop", (e) => { if (!drag || drag.kind !== "unit") return; e.preventDefault(); const i = drag.i, j = Number(h.dataset.unitdrag); drag = null; if (i === j) return drawOutline(courseId);
      const [u] = O.units.splice(i, 1); O.units.splice(j, 0, u); save("Unit moved"); });
  });
}

// ---------- Homework, students and settings tabs ----------
let hwDraft2 = null;
function courseHomework(id, d) {
  const hw = hwDraft2 || { title: "", instructions: "", dueDate: "", maxScore: 10, fileKey: "", fileName: "" };
  $("#ctab").innerHTML = `<div class="card">${d.assignments.length ? d.assignments.map((a) => `<div class="lesson"><h3>${esc(a.title)}</h3><p class="muted" style="margin:0">Out of ${a.maxScore}${a.dueDate ? ", due " + esc(a.dueDate) : ""}</p>
    <div class="actions" style="margin-top:.3rem"><button class="btn danger small" data-delhw="${a.id}">Delete</button></div></div>`).join("") : '<p class="muted" style="margin:0">No course practice yet.</p>'}</div>
    <div class="card"><h2 style="margin-top:0">Add course practice</h2><p class="muted" style="margin:0 0 .6rem">Optional practice for everyone in this course. It never shows as homework to do or overdue. To give a student homework, use Glimpse, the student page or Assign.</p><form id="hform"><div class="row"><div><label for="h-title">Title</label><input id="h-title" value="${esc(hw.title)}" required></div>
    <div><label for="h-due">Due date (optional)</label><input id="h-due" type="date" value="${esc(hw.dueDate)}"></div><div><label for="h-max">Maximum score</label><input id="h-max" type="number" min="1" max="1000" value="${hw.maxScore}"></div></div>
    <label for="h-inst">Instructions</label><textarea id="h-inst">${esc(hw.instructions)}</textarea>${uploadControl("h-file", hw)}
    <div class="actions"><button class="btn" type="submit">Add homework</button></div></form></div>`;
  wireUpload("h-file", hw); hwDraft2 = hw;
  $("#hform").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    await api("/api/admin/courses/" + id + "/assignments", { json: { title: $("#h-title").value, instructions: $("#h-inst").value, dueDate: $("#h-due").value, maxScore: Number($("#h-max").value), fileKey: hw.fileKey, fileName: hw.fileName } });
    hwDraft2 = null; toast("Course practice added"); render();
  }); });
  document.querySelectorAll("[data-delhw]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    if (!confirm("Delete this homework and all submissions for it?")) return;
    await api("/api/admin/assignments/" + b.dataset.delhw + "/delete", { json: {} }); render();
  })));
}
async function courseStudents(id, d) {
  const { students } = await api("/api/admin/students"), enrolled = new Set(d.students.map((s) => s.id));
  const free = students.filter((s) => s.active && !enrolled.has(s.id));
  $("#ctab").innerHTML = `<div class="card">${d.students.length ? `<div class="tablewrap"><table><thead><tr><th>Student</th><th>Username</th><th></th></tr></thead><tbody>${d.students.map((s) => `<tr><td>${esc(s.displayName)}</td><td>${esc(s.username)}</td><td style="text-align:right"><button class="btn danger small" data-unenroll="${s.id}">Remove</button></td></tr>`).join("")}</tbody></table></div>` : '<p class="muted" style="margin:0">Nobody is enrolled yet.</p>'}</div>
    <div class="card"><form id="eform" class="row" style="align-items:end"><div><label for="e-stu" style="margin-top:0">Enrol a student</label><select id="e-stu"><option value="">${free.length ? "Choose a student…" : "Every active student is already enrolled"}</option>${free.map((s) => `<option value="${s.id}">${esc(s.displayName)} (${esc(s.username)})</option>`).join("")}</select></div>
    <div><button class="btn" type="submit">Enrol</button></div></form></div>`;
  $("#eform").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    if (!$("#e-stu").value) return toast("Choose a student first.", true);
    const r = await api("/api/admin/courses/" + id + "/enroll", { json: { userId: Number($("#e-stu").value) } });
    toast(r.courseIsDraft ? "Enrolled. This course is still a draft, so publish it for the student to see it." : "Student enrolled", r.courseIsDraft); render();
  }); });
  document.querySelectorAll("[data-unenroll]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    if (!confirm("Remove this student from the course? Their progress is kept if you enrol them again.")) return;
    await api("/api/admin/courses/" + id + "/unenroll", { json: { userId: Number(b.dataset.unenroll) } }); render();
  })));
}
function courseSettings(id, c, d) {
  $("#ctab").innerHTML = `<div class="card"><h2 style="margin-top:0">Course details</h2><form id="cform"><div class="row"><div><label for="e-title">Title</label><input id="e-title" value="${esc(c.title)}" required></div>
    <div><label for="e-grade">Grade or level</label><input id="e-grade" value="${esc(c.grade)}"></div></div>
    <label for="e-desc">Description</label><textarea id="e-desc">${esc(c.description)}</textarea>
    ${c.archivedAt ? '<p class="hint">Restore the course before publishing it.</p>' : `<label><input type="checkbox" id="e-pub" ${c.published ? "checked" : ""}>Visible to enrolled students</label><p class="hint">Keep this off while you are still adding lessons. Students only see published courses.</p>`}
    <div class="actions"><button class="btn" type="submit">Save details</button></div></form></div>
    <div class="card dangerzone"><h2 style="margin-top:0">${c.archivedAt ? "Archived course" : "Archive course"}</h2>
    ${c.archivedAt ? `<p>Archived ${esc(String(c.archivedAt).slice(0, 10))}. Students can't see it; everything inside is kept.</p><div class="actions"><button class="btn secondary" id="s-restore" type="button">Restore course</button><button class="btn danger" id="s-delete" type="button">Delete permanently…</button></div>`
      : `<p>Archiving hides the course from students and moves it to <strong>Archived courses</strong>. All topics, quizzes, homework and student results are kept, and you can restore it at any time. A course must be archived before it can be deleted.</p><div class="actions"><button class="btn danger" id="s-archive" type="button">Archive course</button></div>`}</div>`;
  $("#cform").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    await api("/api/admin/courses/" + id + "/update", { json: { title: $("#e-title").value, grade: $("#e-grade").value, description: $("#e-desc").value, published: $("#e-pub") ? $("#e-pub").checked : false } });
    toast("Saved"); render();
  }); });
  const ar = $("#s-archive"); if (ar) ar.addEventListener("click", () => {
    if (!confirm(`Archive "${c.title}"?\n\n${d.students.length ? `${d.students.length} enrolled student${d.students.length === 1 ? "" : "s"} will no longer see it. ` : ""}Nothing is deleted and you can restore it later.`)) return;
    guarded(ar, async () => { await api("/api/builder/courses/" + id + "/archive", { json: { archived: true } }); toast("Course archived"); openCourse = null; render(); });
  });
  const rs = $("#s-restore"); if (rs) rs.addEventListener("click", () => guarded(rs, async () => { await api("/api/builder/courses/" + id + "/archive", { json: { archived: false } }); toast("Course restored as a draft"); render(); }));
  const dl = $("#s-delete"); if (dl) dl.addEventListener("click", () => deleteForever(c));
}

// ================= Lesson editor =================
const TOOLS = [
  ["h", "H", "Heading", () => linePrefix("## ")], ["b", "<b>B</b>", "Bold (Ctrl+B)", () => wrap("**", "**", "bold text")], ["i", "<i>I</i>", "Italic (Ctrl+I)", () => wrap("*", "*", "italic text")],
  ["ul", "• List", "Bullet list", () => linePrefix("- ")], ["ol", "1. List", "Numbered list", () => linePrefix("1. ")], ["sep"],
  ["m", "x²", "Maths in a sentence", () => wrap("$", "$", "x^2")], ["mm", "∑ Display", "Maths on its own line", () => block("$$\n\\frac{a}{b}\n$$")],
  ["tbl", "▦ Table", "Table", () => block("| Heading | Heading |\n| --- | --- |\n| cell | cell |")], ["img", "🖼 Picture", "Insert a picture", () => $("#ed-imgfile").click()], ["lnk", "🔗 Link", "Link", () => wrap("[", "](https://)", "link text")], ["hr", "―", "Divider", () => block("---")], ["sep"],
  ["key", "Key idea", "Key idea box", () => block(":::key Title\nThe main idea.\n:::")], ["ex", "Example", "Worked example with hidden solution", () => block(":::example Title\nQuestion\n:::solution\nWorked solution\n:::\n:::")],
  ["tip", "Tip", "Tip box", () => block(":::tip\nA helpful tip.\n:::")], ["warn", "Watch out", "Common mistake box", () => block(":::warning\nA common mistake.\n:::")],
];
let edUndo = null;
function ta() { return $("#ed-content"); }
function edChanged() { dirty = true; const s = $("#ed-state"); if (s) { s.textContent = "Unsaved changes"; s.className = "savestate unsaved"; } schedulePreview(); }
function replaceSel(text, selStart, selEnd) {
  const t = ta(); t.focus();
  // execCommand keeps the browser's undo history (Ctrl+Z) working.
  if (!document.execCommand || !document.execCommand("insertText", false, text)) t.setRangeText(text, t.selectionStart, t.selectionEnd, "end");
  if (selStart !== undefined) t.setSelectionRange(selStart, selEnd);
  edChanged();
}
function wrap(a, b, ph) { const t = ta(), s = t.selectionStart, sel = t.value.slice(s, t.selectionEnd) || ph; replaceSel(a + sel + b, s + a.length, s + a.length + sel.length); }
function linePrefix(pre) {
  const t = ta(), v = t.value, s = v.lastIndexOf("\n", t.selectionStart - 1) + 1, e0 = v.indexOf("\n", t.selectionEnd), e = e0 < 0 ? v.length : e0;
  t.setSelectionRange(s, e); const lines = v.slice(s, e).split("\n");
  const n = /^\d/.test(pre); replaceSel(lines.map((l, i) => (n ? `${i + 1}. ` : pre) + l.replace(/^(#{1,6}\s|[-*]\s|\d+\.\s)/, "")).join("\n"));
}
function block(text) { const t = ta(), v = t.value, s = t.selectionStart, before = v.slice(0, s), pre = !before || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n"; replaceSel(pre + text + "\n\n"); }
let previewTimer = null;
function schedulePreview() { clearTimeout(previewTimer); previewTimer = setTimeout(drawPreview, 200); }
function drawPreview() { const p = $("#ed-preview"); if (!p) return; const v = ta().value; p.innerHTML = v.trim() ? lessonHtml(v) : '<p class="muted">The preview appears here as you type.</p>'; mathify(p); const c = $("#ed-count"); if (c) c.textContent = v.length.toLocaleString() + " / 60,000 characters"; }
async function uploadImages(files) {
  for (const f of files) {
    if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type)) { toast("Pictures must be PNG, JPG, WEBP or GIF.", true); continue; }
    const tag = `![Uploading ${f.name || "picture"}…]()`; block(tag);
    try {
      const form = new FormData(); form.append("file", f, f.name || "pasted.png");
      const r = await api("/api/builder/images", { form }), t = ta();
      const alt = (f.name || "picture").replace(/\.[a-z]+$/i, "").replace(/[[\]]/g, "");
      t.value = t.value.replace(tag, `![${alt}](${r.url})`); edChanged(); toast("Picture added");
    } catch (e) { const t = ta(); t.value = t.value.replace(tag + "\n\n", "").replace(tag, ""); edChanged(); toast(e.message, true); }
  }
}

async function viewLessonEditor(id) {
  const { lesson: l, units } = await api("/api/builder/lessons/" + id);
  dirty = false;
  const unitOpts = units.slice(); if (l.unitTitle && !unitOpts.includes(l.unitTitle)) unitOpts.push(l.unitTitle);
  const draft = { fileKey: l.fileKey, fileName: l.fileName };
  $("#view").innerHTML = `<div class="edhead"><button class="back" id="ed-back" type="button">← ${esc(l.courseTitle)}</button>
    <span class="savestate" id="ed-state">All changes saved</span>
    <div class="actions" style="margin:0"><a class="btn secondary small" href="/learn#/l/${l.id}" target="_blank" rel="noopener">Preview as student ↗</a><button class="btn secondary small" id="ed-quiz" type="button">Edit quiz${l.questionCount ? ` (${l.questionCount})` : ""}</button><button class="btn small" id="ed-save" type="button">Save <span class="kbd">Ctrl+S</span></button></div></div>
  <input class="titleinput" id="ed-title" value="${esc(l.title)}" aria-label="Topic title" placeholder="Topic title">
  <div class="card"><div class="row">
    <div><label for="ed-unit" style="margin-top:0">Unit</label><select id="ed-unit"><option value="">No unit</option>${unitOpts.map((u) => `<option ${u === l.unitTitle ? "selected" : ""}>${esc(u)}</option>`).join("")}<option value="__new">+ New unit…</option></select></div>
    <div><label for="ed-min" style="margin-top:0">Estimated minutes</label><input id="ed-min" type="number" min="0" max="600" value="${l.estimatedMinutes || 0}"></div>
    <div><label style="margin-top:0">Visibility</label><label class="switch"><input type="checkbox" id="ed-pub" ${l.published ? "checked" : ""}> Visible to students</label></div></div>
    <label for="ed-obj">Learning objectives <span class="muted" style="font-weight:400">(one per line)</span></label><textarea id="ed-obj" rows="2" placeholder="By the end, students will be able to…">${esc(l.objectives || "")}</textarea></div>
  <div class="card editorcard">
    <div class="toolbar" role="toolbar" aria-label="Formatting">${TOOLS.map((t) => t[0] === "sep" ? '<span class="tsep"></span>' : `<button type="button" data-tool="${t[0]}" title="${t[2]}" aria-label="${t[2]}">${t[1]}</button>`).join("")}
      <span class="tsep"></span><div class="viewseg" role="group" aria-label="View"><button type="button" data-v="write">Write</button><button type="button" data-v="split" aria-pressed="true">Split</button><button type="button" data-v="preview">Preview</button></div>
      <button type="button" id="ed-help" title="Formatting help">?</button></div>
    <div class="edhelp" id="ed-helpbox" hidden><strong>Paste from ChatGPT:</strong> use ChatGPT's copy button, or select the answer and copy. Maths, headings, lists and tables come across automatically.
      <strong>Maths:</strong> <code>$x^2$</code> or <code>\\(x^2\\)</code> in a sentence; <code>$$...$$</code> or <code>\\[...\\]</code> on its own line.
      <strong>Pictures:</strong> 🖼 button, paste a screenshot, or drag a picture file into the box.
      <strong>Boxes:</strong> <code>:::key</code>, <code>:::example Title</code>, <code>:::solution</code> (hidden until clicked), <code>:::tip</code>, <code>:::warning</code>, each closed with <code>:::</code>.</div>
    <div class="edpanes split" id="ed-panes"><textarea id="ed-content" spellcheck="true" placeholder="Write the lesson here, or paste it from ChatGPT…">${esc(l.content || "")}</textarea><div class="edpreview lessonbody" id="ed-preview" aria-live="polite"></div></div>
    <div class="edfoot"><span id="ed-count"></span><span class="hint" style="margin:0">Tip: drop a picture onto the text box to upload it.</span></div>
    <input type="file" id="ed-imgfile" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden></div>
  <div class="card"><h2 style="margin-top:0">Video and file</h2>
    <label for="ed-video" style="margin-top:0">Video link (YouTube or any https:// link)</label><input id="ed-video" value="${esc(l.videoUrl || "")}" placeholder="https://www.youtube.com/watch?v=…"><p class="hint">YouTube videos play inside the lesson page.</p>
    ${uploadControl("ed-file", draft)}${draft.fileKey ? '<button class="linkbtn" id="ed-rmfile" type="button">Remove the attached file</button>' : ""}</div>
  <div class="actions" style="justify-content:space-between"><button class="btn danger" id="ed-del" type="button">Delete topic</button><button class="btn" id="ed-save2" type="button">Save changes</button></div>`;
  drawPreview(); wireUpload("ed-file", draft);
  const fileInput = $("#ed-file"); fileInput.addEventListener("change", () => edChanged());
  const rm = $("#ed-rmfile"); if (rm) rm.addEventListener("click", () => { draft.fileKey = ""; draft.fileName = ""; $("#ed-file-state").textContent = "File will be removed when you save."; rm.remove(); edChanged(); });
  ["#ed-title", "#ed-min", "#ed-obj", "#ed-video"].forEach((s) => $(s).addEventListener("input", edChanged));
  $("#ed-pub").addEventListener("change", edChanged);
  $("#ed-unit").addEventListener("change", (e) => {
    if (e.target.value !== "__new") return edChanged();
    const name = (prompt("Name of the new unit:") || "").trim();
    if (!name) { e.target.value = l.unitTitle || ""; return; }
    const o = document.createElement("option"); o.textContent = name; e.target.insertBefore(o, e.target.lastElementChild); e.target.value = name; edChanged();
  });
  const t = ta();
  t.addEventListener("input", edChanged);
  t.addEventListener("paste", (e) => {
    const cd = e.clipboardData; if (!cd) return;
    const imgs = [...cd.files].filter((f) => f.type.startsWith("image/"));
    if (imgs.length && !cd.getData("text/plain")) { e.preventDefault(); uploadImages(imgs); return; }
    const md = pastedMarkdown(cd.getData("text/html"), cd.getData("text/plain"));
    if (md) {
      e.preventDefault();
      const before = t.value.slice(0, t.selectionStart), after = t.value.slice(t.selectionEnd), isBlock = md.includes("\n");
      const pre = isBlock && before && !before.endsWith("\n\n") ? (before.endsWith("\n") ? "\n" : "\n\n") : "", post = isBlock && after && !after.startsWith("\n") ? "\n\n" : "";
      replaceSel(pre + md + post); toast("Pasted with maths and formatting");
    }
  });
  t.addEventListener("dragover", (e) => { if ([...e.dataTransfer.types].includes("Files")) { e.preventDefault(); t.classList.add("dropinto"); } });
  t.addEventListener("dragleave", () => t.classList.remove("dropinto"));
  t.addEventListener("drop", (e) => { const fs = [...e.dataTransfer.files]; if (!fs.length) return; e.preventDefault(); t.classList.remove("dropinto"); uploadImages(fs); });
  t.addEventListener("scroll", () => { const p = $("#ed-preview"); if (p && $("#ed-panes").classList.contains("split")) p.scrollTop = (t.scrollTop / Math.max(1, t.scrollHeight - t.clientHeight)) * (p.scrollHeight - p.clientHeight); });
  $("#ed-imgfile").addEventListener("change", (e) => { uploadImages([...e.target.files]); e.target.value = ""; });
  document.querySelectorAll("[data-tool]").forEach((b) => b.addEventListener("click", () => TOOLS.find((x) => x[0] === b.dataset.tool)[3]()));
  document.querySelectorAll("[data-v]").forEach((b) => b.addEventListener("click", () => { $("#ed-panes").className = "edpanes " + b.dataset.v; document.querySelectorAll("[data-v]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); drawPreview(); }));
  $("#ed-help").addEventListener("click", () => { $("#ed-helpbox").hidden = !$("#ed-helpbox").hidden; });
  const save = (btn) => guarded(btn, async () => {
    const body = { title: $("#ed-title").value, unitTitle: $("#ed-unit").value === "__new" ? "" : $("#ed-unit").value, estimatedMinutes: Number($("#ed-min").value || 0), objectives: $("#ed-obj").value,
      content: ta().value, videoUrl: $("#ed-video").value.trim(), fileKey: draft.fileKey, fileName: draft.fileName, published: $("#ed-pub").checked };
    await api("/api/builder/lessons/" + id, { json: body });
    dirty = false; const s = $("#ed-state"); s.textContent = "All changes saved"; s.className = "savestate saved"; toast("Lesson saved");
  });
  $("#ed-save").addEventListener("click", (e) => save(e.currentTarget)); $("#ed-save2").addEventListener("click", (e) => save(e.currentTarget));
  edKeys = (e) => {
    if (!(e.ctrlKey || e.metaKey) || !$("#ed-content")) return;
    const k = e.key.toLowerCase();
    if (k === "s") { e.preventDefault(); save($("#ed-save")); }
    else if (document.activeElement === ta() && k === "b") { e.preventDefault(); wrap("**", "**", "bold text"); }
    else if (document.activeElement === ta() && k === "i") { e.preventDefault(); wrap("*", "*", "italic text"); }
  };
  $("#ed-back").addEventListener("click", () => { if (!leaveOk()) return; editLesson = null; render(); });
  $("#ed-quiz").addEventListener("click", () => { if (!leaveOk()) return; editLesson = null; quizLesson = id; quizReturn = "course"; render(); });
  $("#ed-del").addEventListener("click", () => {
    if (!confirm(`Delete the topic "${l.title}"?\n\nIts lesson text, quiz and student results for it are deleted. This cannot be undone.`)) return;
    guarded(null, async () => { await api("/api/admin/lessons/" + id + "/delete", { json: {} }); dirty = false; editLesson = null; toast("Topic deleted"); render(); });
  });
}
let edKeys = null;
document.addEventListener("keydown", (e) => { if (edKeys) edKeys(e); });
