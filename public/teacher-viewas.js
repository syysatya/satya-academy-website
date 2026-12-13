// Admin → View dashboards: open a teacher's or a student's dashboard read-only, to guide them or to test.
async function viewViewAs() {
  const [t, s, pa] = await Promise.all([api("/api/admin/teachers"), api("/api/admin/students"), api("/api/admin/viewas?list=parents")]);
  const teachers = t.teachers.filter((x) => !x.isAdmin && x.active), students = s.students.filter((x) => x.active);
  const row = (kind, id, name, sub) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:.4rem 0;border-bottom:1px solid var(--line)" data-vrow="${esc(name.toLowerCase())}">
    <span><b>${esc(name)}</b> <span class="muted">${esc(sub || "")}</span></span><button class="btn small secondary" type="button" data-vk="${kind}" data-vid="${id}">View dashboard</button></div>`;
  $("#view").innerHTML = `<h1>View dashboards</h1>
    <p class="hint">See exactly what a teacher, parent or student sees, to guide them or to test. It is view only: nothing can be changed, sent or joined while viewing. A purple bar at the top has Exit view.</p>
    <input id="vq" type="search" placeholder="Search by name" style="max-width:320px">
    <div class="card"><h3 style="margin-top:0">Teachers</h3>${teachers.map((x) => row("teacher", x.id, x.name, x.username)).join("") || '<p class="muted">No teacher accounts.</p>'}</div>
    <div class="card"><h3 style="margin-top:0">Parents</h3>${pa.parents.map((x) => row("parent", x.id, x.name || x.username, (x.children ? "parent of " + x.children : x.username))).join("") || '<p class="muted">No parent accounts.</p>'}</div>
    <div class="card"><h3 style="margin-top:0">Students</h3>${students.map((x) => row("student", x.id, x.displayName, x.username)).join("") || '<p class="muted">No students.</p>'}</div>`;
  $("#vq").addEventListener("input", (e) => { const q = e.target.value.toLowerCase(); document.querySelectorAll("[data-vrow]").forEach((r) => { r.hidden = !r.dataset.vrow.includes(q); }); });
  document.querySelectorAll("[data-vk]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const r = await api("/api/admin/viewas", { json: { kind: b.dataset.vk, id: Number(b.dataset.vid) } });
    location.href = r.open;
  })));
}
