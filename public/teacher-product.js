// Admin → Product & development (cloudflare/product.ts): plan the work, follow it from idea to live, group it into releases.
const PD = { view: "board", q: "", area: "", release: "", done: false, data: null };
const PD_ST = { idea: "Ideas", planned: "Planned", in_progress: "In progress", testing: "Testing", live: "Live", dropped: "Dropped" };
const PD_TYPE = { feature: "Feature", improvement: "Improvement", bug: "Bug fix", content: "Content", task: "Task" };
const PD_PRI = { urgent: "Urgent", high: "High", medium: "Medium", low: "Low" };
const PD_AREAS = ["Class board", "Student portal", "Parent portal", "Teacher dashboard", "Admin", "Courses", "Explore & graphing", "Quiz & question bank", "Payments", "Website", "Speed & stability"];
const pdOpts = (obj, cur) => Object.entries(obj).map(([k, l]) => `<option value="${esc(k)}" ${String(k) === String(cur ?? "") ? "selected" : ""}>${esc(l)}</option>`).join("");
const pdToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const pdDay = (s) => (s ? new Date(s.slice(0, 10) + "T00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: s.slice(0, 4) === pdToday().slice(0, 4) ? undefined : "numeric" }) : "");
const pdOpen = (i) => i.status !== "live" && i.status !== "dropped";
const pdLate = (i) => i.targetDate && pdOpen(i) && i.targetDate < pdToday();

function pdStyles() {
  if (document.getElementById("pd-css")) return;
  const st = document.createElement("style"); st.id = "pd-css";
  st.textContent = `.pd-tools{display:flex;gap:.5rem;flex-wrap:wrap;margin:0 0 1rem}.pd-tools input,.pd-tools select{width:auto;flex:0 1 190px;min-width:0}.pd-tools .check input{flex:none}.pd-tools .check{white-space:nowrap}
.pd-board{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(205px,1fr);gap:.8rem;overflow-x:auto;padding-bottom:.6rem;align-items:start}
.pd-col{background:var(--surface2);border:1px solid var(--line);border-radius:14px;padding:.6rem;min-height:9rem}.pd-col.over{outline:2px dashed var(--btn);outline-offset:-2px}
.pd-col h3{margin:.1rem .2rem .6rem;font-size:1rem;display:flex;justify-content:space-between}
.pd-item{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:.65rem .7rem;margin:0 0 .55rem}
.pd-item button.t{all:unset;cursor:pointer;font-weight:650;display:block;width:100%;overflow-wrap:anywhere}.pd-item button.t:hover{color:var(--link)}.pd-item button.t:focus-visible{outline:2px solid var(--btn);outline-offset:2px;border-radius:4px}
.pd-meta{display:flex;gap:.3rem .45rem;flex-wrap:wrap;align-items:center;font-size:.82rem;color:var(--muted);margin:.4rem 0}.pd-meta .chip{font-size:.76rem;padding:.05rem .5rem}
.pd-item select{padding:.25rem .4rem;font-size:.85rem;border-radius:8px}
.pd-line{display:flex;gap:.6rem 1rem;justify-content:space-between;align-items:center;flex-wrap:wrap;padding:.6rem 0;border-top:1px solid var(--line)}.pd-line:first-of-type{border-top:0}
.pd-dlg{width:min(680px,94vw);max-height:88vh;overflow:auto;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink)}.pd-dlg::backdrop{background:rgba(2,8,23,.55)}
.pd-log{list-style:none;margin:.6rem 0 0;padding:0}.pd-log li{border-top:1px solid var(--line);padding:.5rem 0;overflow-wrap:anywhere}`;
  document.head.appendChild(st);
}

async function viewProduct(quiet) {
  pdStyles();
  const v = $("#view"); if (!quiet) v.innerHTML = '<p class="muted">Loading…</p>';
  try { PD.data = await api("/api/admin/product"); }
  catch (e) { if (quiet) toast(e.message, true); else v.innerHTML = `<h1>Product & development</h1><div class="card empty"><p>${esc(e.message)}</p></div>`; return; }
  if (tab !== "product") return;
  if (PD.release && PD.release !== "none" && !PD.data.releases.some((r) => String(r.id) === PD.release)) PD.release = "";
  pdDraw();
}
function pdDraw() {
  const v = $("#view"), d = PD.data, open = d.items.filter(pdOpen), n = (s) => d.items.filter((i) => i.status === s).length;
  const month = pdToday().slice(0, 7), liveMonth = d.items.filter((i) => i.liveAt && i.liveAt.slice(0, 7) === month).length, late = open.filter(pdLate).length;
  v.innerHTML = `<div class="sectionhead"><h1 style="margin:0">Product & development</h1><button class="btn" type="button" id="pd-add">＋ Add work</button></div>
    <div class="card statstrip"><div><b>${n("in_progress")}</b><span>In progress</span></div><div><b>${n("testing")}</b><span>To check on the test site</span></div>
      <div><b${late ? ' style="color:var(--bad)"' : ""}>${late}</b><span>Past target date</span></div><div><b>${liveMonth}</b><span>Went live this month</span></div></div>
    <div class="chips" role="group" aria-label="Views">${[["board", "Board"], ["releases", `Releases (${d.releases.filter((r) => !r.releasedAt).length})`], ["bugs", `Bugs to plan (${d.bugs.length})`]]
      .map(([k, l]) => `<button type="button" data-pv="${k}" aria-pressed="${PD.view === k}">${l}</button>`).join("")}</div><div id="pd-body"></div>`;
  $("#pd-add").addEventListener("click", () => pdEdit());
  v.querySelectorAll("[data-pv]").forEach((b) => b.addEventListener("click", () => { PD.view = b.dataset.pv; pdDraw(); }));
  ({ board: pdBoard, releases: pdReleases, bugs: pdBugs })[PD.view]();
}

function pdBoard() {
  const d = PD.data, box = $("#pd-body");
  const areas = [...new Set(d.items.map((i) => i.area).filter(Boolean))].sort();
  box.innerHTML = `<div class="pd-tools"><input type="search" id="pd-q" placeholder="Search work…" aria-label="Search work" value="${esc(PD.q)}">
      <select id="pd-area" aria-label="Area"><option value="">All areas</option>${areas.map((a) => `<option ${a === PD.area ? "selected" : ""}>${esc(a)}</option>`).join("")}</select>
      <select id="pd-rel" aria-label="Release"><option value="">All releases</option><option value="none" ${PD.release === "none" ? "selected" : ""}>No release yet</option>${pdOpts(Object.fromEntries(d.releases.map((r) => [r.id, r.name])), PD.release)}</select>
      <label class="check"><input type="checkbox" id="pd-done" ${PD.done ? "checked" : ""}> Show dropped</label></div><div id="pd-cols"></div>`;
  $("#pd-q").addEventListener("input", (e) => { PD.q = e.target.value; pdCols(); });
  $("#pd-area").addEventListener("change", (e) => { PD.area = e.target.value; pdCols(); });
  $("#pd-rel").addEventListener("change", (e) => { PD.release = e.target.value; pdCols(); });
  $("#pd-done").addEventListener("change", (e) => { PD.done = e.target.checked; pdCols(); });
  pdCols();
}
function pdCard(i) {
  const rel = PD.data.releases.find((r) => r.id === i.releaseId);
  return `<div class="pd-item" draggable="true" data-id="${i.id}"><button class="t" type="button" data-open="${i.id}">${esc(i.title)}</button>
    <div class="pd-meta">${i.priority === "urgent" || i.priority === "high" ? `<span class="chip ${i.priority === "urgent" ? "bad" : "warn"}">${PD_PRI[i.priority]}</span>` : ""}<span>${PD_TYPE[i.type]}</span>${i.area ? `<span>${esc(i.area)}</span>` : ""}${rel ? `<span>${esc(rel.name)}</span>` : ""}${i.owner ? `<span>${esc(i.owner)}</span>` : ""}
      ${i.status === "live" ? (i.liveAt ? `<span>live ${esc(pdDay(i.liveAt))}</span>` : "") : i.targetDate ? `<span ${pdLate(i) ? 'style="color:var(--bad);font-weight:600"' : ""}>${pdLate(i) ? "was due" : "due"} ${esc(pdDay(i.targetDate))}</span>` : ""}
      ${i.prUrl ? `<a href="${esc(i.prUrl)}" target="_blank" rel="noopener">PR ↗</a>` : ""}</div>
    <select data-move="${i.id}" aria-label="Status of ${esc(i.title)}">${pdOpts(PD_ST, i.status)}</select></div>`;
}
function pdCols() {
  const box = $("#pd-cols"), q = PD.q.trim().toLowerCase(), all = PD.data.items;
  if (!all.length) { box.innerHTML = '<div class="card empty"><p><b>Nothing planned yet.</b></p><p class="muted">Press “＋ Add work” for your first idea, or bring in reported problems from “Bugs to plan”.</p></div>'; return; }
  const list = all.filter((i) => (!q || `#${i.id} ${i.title} ${i.details} ${i.owner}`.toLowerCase().includes(q)) && (!PD.area || i.area === PD.area) && (!PD.release || (PD.release === "none" ? !i.releaseId : String(i.releaseId) === PD.release)));
  box.innerHTML = `<div class="pd-board">${Object.keys(PD_ST).filter((s) => s !== "dropped" || PD.done).map((s) => {
    let L = list.filter((i) => i.status === s); const total = L.length;
    if (s === "live") L = L.sort((a, b) => String(b.liveAt).localeCompare(String(a.liveAt))).slice(0, q ? 100 : 15); // the newest; search finds the rest
    return `<section class="pd-col" data-col="${s}" aria-label="${PD_ST[s]}"><h3>${PD_ST[s]} <span class="muted">${total}</span></h3>${L.map(pdCard).join("")}${total > L.length ? `<p class="muted" style="font-size:.85rem;margin:.2rem">Newest ${L.length} shown. Search to find older work.</p>` : ""}</section>`; }).join("")}</div>`;
  box.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => pdEdit(PD.data.items.find((i) => i.id === Number(b.dataset.open)))));
  box.querySelectorAll("[data-move]").forEach((s) => s.addEventListener("change", () => pdMove(Number(s.dataset.move), s.value)));
  box.querySelectorAll(".pd-item").forEach((c) => c.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", c.dataset.id); e.dataTransfer.effectAllowed = "move"; }));
  box.querySelectorAll("[data-col]").forEach((c) => {
    c.addEventListener("dragover", (e) => { e.preventDefault(); c.classList.add("over"); });
    c.addEventListener("dragleave", (e) => { if (!c.contains(e.relatedTarget)) c.classList.remove("over"); });
    c.addEventListener("drop", (e) => { e.preventDefault(); c.classList.remove("over"); pdMove(Number(e.dataTransfer.getData("text/plain")), c.dataset.col); });
  });
}
async function pdMove(id, status) {
  const i = PD.data.items.find((x) => x.id === id); if (!i || i.status === status) return;
  try { await api("/api/admin/product/items/" + id, { json: { status } }); toast(`Moved to ${PD_ST[status]}.`); } catch (e) { toast(e.message, true); }
  viewProduct(true);
}

function pdDialog(html) {
  const d = document.createElement("dialog"); d.className = "pd-dlg"; d.innerHTML = html; document.body.appendChild(d);
  d.addEventListener("close", () => d.remove()); d.querySelectorAll("[data-x]").forEach((b) => b.addEventListener("click", () => d.close())); d.showModal(); return d;
}
// Add or change one piece of work; an existing one also shows its development log.
function pdEdit(i, preset) {
  const x = i || { status: "idea", type: "feature", priority: "medium", ...preset }, rel = Object.fromEntries([["", "None yet"], ...PD.data.releases.filter((r) => !r.releasedAt || r.id === x.releaseId).map((r) => [" " + r.id, r.name])]);
  const d = pdDialog(`<form><h2 style="margin-top:0">${i ? "#" + i.id + " " + esc(PD_TYPE[i.type]) : "Add work"}</h2>
    <label>Title<input name="title" maxlength="160" required value="${esc(x.title)}" placeholder="e.g. Parents can download the progress report"></label>
    <label>What and why<textarea name="details" rows="4" maxlength="8000">${esc(x.details)}</textarea></label>
    <div class="row"><label>Status<select name="status">${pdOpts(PD_ST, x.status)}</select></label><label>Priority<select name="priority">${pdOpts(PD_PRI, x.priority)}</select></label><label>Type<select name="type">${pdOpts(PD_TYPE, x.type)}</select></label></div>
    <div class="row"><label>Area<input name="area" maxlength="60" list="pd-areas" value="${esc(x.area)}"></label><label>Who is doing it<input name="owner" maxlength="60" value="${esc(x.owner)}"></label><label>Target date<input type="date" name="targetDate" value="${esc(x.targetDate)}"></label></div>
    <div class="row"><label>Release<select name="releaseId">${pdOpts(rel, x.releaseId ? " " + x.releaseId : "")}</select></label><label>Pull request link<input type="url" name="prUrl" maxlength="300" value="${esc(x.prUrl)}" placeholder="https://github.com/…/pull/355"></label></div>
    <label>How to test it<textarea name="testSteps" rows="3" maxlength="4000" placeholder="1. Open… 2. Press… 3. You should see…">${esc(x.testSteps)}</textarea></label>
    ${x.bugId ? `<p class="muted">From bug report #${x.bugId}. The report is marked fixed when this goes live.</p>` : ""}
    <datalist id="pd-areas">${PD_AREAS.map((a) => `<option value="${esc(a)}">`).join("")}</datalist>
    <div class="actions"><button class="btn" type="submit">${i ? "Save" : "Add"}</button><button class="btn secondary" type="button" data-x>Cancel</button>${i ? '<button class="btn danger" type="button" id="pd-del" style="margin-left:auto">Delete</button>' : ""}</div></form>
    ${i ? `<h3>Development log</h3><form id="pd-note" style="display:flex;gap:.5rem"><input name="text" maxlength="4000" required aria-label="New note" placeholder="Add a note: what was done, what is left"><button class="btn secondary" type="submit">Add</button></form><ul class="pd-log" id="pd-log"><li class="muted">Loading…</li></ul>` : ""}`);
  d.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); f.releaseId = Number(f.releaseId) || null;
    guarded(e.target.querySelector("[type=submit]"), async () => { await api("/api/admin/product/items" + (i ? "/" + i.id : ""), { json: f }); d.close(); toast(i ? "Saved." : "Added."); viewProduct(true); }); });
  if (!i) return;
  d.querySelector("#pd-del").addEventListener("click", (e) => { if (confirm(`Delete “${i.title}” and its log? This cannot be undone. To keep the history, set the status to Dropped instead.`)) guarded(e.target, async () => { await api(`/api/admin/product/items/${i.id}/delete`, { json: {} }); d.close(); toast("Deleted."); viewProduct(true); }); });
  const log = async () => {
    const ul = d.querySelector("#pd-log");
    try { const r = await api("/api/admin/product/items/" + i.id);
      ul.innerHTML = r.log.map((l) => `<li>${l.kind === "status" ? `<span class="chip">${esc(l.text)}</span>` : `<span class="pre">${esc(l.text)}</span>`}<div class="muted" style="font-size:.82rem">${esc(l.author)} · ${esc(new Date(l.createdAt.replace(" ", "T") + "Z").toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }))}</div></li>`).join("");
    } catch (e) { ul.innerHTML = `<li>${esc(e.message)}</li>`; }
  };
  d.querySelector("#pd-note").addEventListener("submit", (e) => { e.preventDefault(); const f = e.target; guarded(f.querySelector("button"), async () => { await api(`/api/admin/product/items/${i.id}/note`, { json: { text: f.text.value } }); f.reset(); await log(); }); });
  log();
}

function pdReleases() {
  const box = $("#pd-body"), R = PD.data.releases;
  box.innerHTML = `<div class="sectionhead" style="margin-top:0"><p class="muted" style="margin:0">A release is a group of work that goes live together.</p><button class="btn secondary small" type="button" id="pd-radd">＋ New release</button></div>
    ${R.length ? R.map((r) => { const late = !r.releasedAt && r.targetDate && r.targetDate < pdToday(), pc = r.total ? Math.round((r.live / r.total) * 100) : 0;
      return `<div class="card"><div style="display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap"><h3 style="margin:0">${esc(r.name)}</h3><span class="chip ${r.releasedAt ? "ok" : late ? "bad" : ""}">${r.releasedAt ? "Released " + esc(pdDay(r.releasedAt)) : r.targetDate ? (late ? "Was due " : "Due ") + esc(pdDay(r.targetDate)) : "No date"}</span></div>
        ${r.goal ? `<p class="pre" style="margin:.4rem 0">${esc(r.goal)}</p>` : ""}<div class="bar" style="margin:.7rem 0 .3rem"><span style="width:${pc}%"></span></div><div class="muted" style="font-size:.88rem">${r.total ? `${r.live} of ${r.total} live` : "No work added yet"}</div>
        <div class="actions"><button class="btn secondary small" type="button" data-rsee="${r.id}">See its work</button><button class="btn secondary small" type="button" data-redit="${r.id}">Edit</button><button class="btn secondary small" type="button" data-rdone="${r.id}">${r.releasedAt ? "Mark not released" : "Mark released"}</button></div></div>`; }).join("")
      : '<div class="card empty"><p class="muted">No releases yet.</p></div>'}`;
  const get = (id) => R.find((r) => r.id === Number(id));
  $("#pd-radd").addEventListener("click", () => pdRelease());
  box.querySelectorAll("[data-rsee]").forEach((b) => b.addEventListener("click", () => { Object.assign(PD, { view: "board", release: b.dataset.rsee, q: "", area: "" }); pdDraw(); }));
  box.querySelectorAll("[data-redit]").forEach((b) => b.addEventListener("click", () => pdRelease(get(b.dataset.redit))));
  box.querySelectorAll("[data-rdone]").forEach((b) => b.addEventListener("click", () => { const r = get(b.dataset.rdone);
    if (!r.releasedAt && r.live < r.total && !confirm(`${r.total - r.live} item(s) in “${r.name}” are not live yet. Mark it released anyway?`)) return;
    guarded(b, async () => { await api("/api/admin/product/releases/" + r.id, { json: { released: !r.releasedAt } }); viewProduct(true); }); }));
}
function pdRelease(r) {
  const d = pdDialog(`<form><h2 style="margin-top:0">${r ? "Edit release" : "New release"}</h2><label>Name<input name="name" maxlength="80" required value="${esc(r && r.name)}" placeholder="e.g. January update"></label>
    <label>Goal<textarea name="goal" rows="3" maxlength="1000">${esc(r && r.goal)}</textarea></label><label>Target date<input type="date" name="targetDate" value="${esc(r && r.targetDate)}"></label>
    <div class="actions"><button class="btn" type="submit">Save</button><button class="btn secondary" type="button" data-x>Cancel</button>${r ? '<button class="btn danger" type="button" id="pd-rdel" style="margin-left:auto">Delete</button>' : ""}</div></form>`);
  d.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.target.querySelector("[type=submit]"), async () => { await api("/api/admin/product/releases" + (r ? "/" + r.id : ""), { json: Object.fromEntries(new FormData(e.target)) }); d.close(); toast("Saved."); viewProduct(true); }); });
  if (r) d.querySelector("#pd-rdel").addEventListener("click", (e) => { if (confirm(`Delete the release “${r.name}”? Its work stays on the board.`)) guarded(e.target, async () => { await api(`/api/admin/product/releases/${r.id}/delete`, { json: {} }); d.close(); toast("Deleted."); viewProduct(true); }); });
}

function pdBugs() {
  const box = $("#pd-body"), B = PD.data.bugs;
  box.innerHTML = `<p class="muted">Open reports from the Bug tracker that are not in the plan yet. Once planned, a report follows its work: in progress, then fixed when it goes live.</p>
    ${B.length ? `<div class="card">${B.map((b) => `<div class="pd-line"><div style="flex:1 1 260px"><b>${esc(b.title)}</b> <span class="chip ${{ critical: "bad", high: "bad", medium: "warn" }[b.severity] || ""}">${esc(b.severity)}</span><div class="muted" style="font-size:.85rem">Report #${b.id}${b.page ? " · " + esc(b.page) : ""}</div></div><button class="btn secondary small" type="button" data-plan="${b.id}">Add to plan</button></div>`).join("")}</div>`
      : '<div class="card empty"><p class="muted">Every open bug is already in the plan.</p></div>'}`;
  box.querySelectorAll("[data-plan]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => { await api("/api/admin/product/items", { json: { bugId: Number(b.dataset.plan) } }); toast("Added to Planned."); viewProduct(true); })));
}
