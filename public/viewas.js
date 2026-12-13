// Admin "view as" banner on the teacher (/teach) and student (/portal) dashboards: shows whose dashboard this is, read-only, with Exit.
(async () => {
  let d; try { const r = await fetch("/api/admin/viewas", { credentials: "same-origin" }); if (!r.ok) return; d = await r.json(); } catch (e) { return; }
  const page = { teacher: "/teach", parent: "/parent", student: "/portal" }[d.kind];
  if (!d.active || !page || location.pathname.replace(/\.html$/, "") !== page) return;
  const bar = document.createElement("div");
  bar.setAttribute("role", "status");
  bar.style.cssText = "position:sticky;top:0;z-index:9999;display:flex;gap:.8rem;align-items:center;justify-content:center;flex-wrap:wrap;padding:.45rem 1rem;background:#7c3aed;color:#fff;font:600 .9rem Inter,system-ui,sans-serif";
  bar.innerHTML = `<span>👁 Viewing ${d.kind} dashboard: ${String(d.name).replace(/[<>&"]/g, "")} · view only, changes are blocked</span>`;
  const b = document.createElement("button");
  b.textContent = "Exit view"; b.style.cssText = "border:0;border-radius:999px;padding:.25rem .8rem;font:inherit;cursor:pointer;background:#fff;color:#5b21b6";
  b.onclick = async () => { await fetch("/api/admin/viewas", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: '{"exit":true}' }); location.href = "/teacher"; };
  bar.appendChild(b); document.body.prepend(bar);
})();
