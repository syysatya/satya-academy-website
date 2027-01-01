// Admin search: find any admin tab or a feature inside a tab. Opens from the 🔍 button, Ctrl+K / ⌘K, or "/".
// Tabs come from ADMIN_TABS (teacher.html); features below point at a tab and, where it helps, a heading to scroll to.
(function () {
  const F = [
    // [label, tab, heading text to scroll to (optional), extra keywords]
    ["Offer letters", "teachers", "Offer letters", "offer letter agreement contract hire teacher terms"],
    ["Standard offer terms", "teachers", "Offer letters", "terms template conditions"],
    ["Add a teacher", "teachers", "Add a teacher", "new teacher account login create"],
    ["Who teaches each student", "teachers", "Class calendars", "assign teacher student pay calendar"],
    ["Teaching profiles (approve)", "teachers", "Teaching profiles", "subjects grades curriculum experience languages our teachers approve website public show hide"],
    ["Teacher pay per class", "teachers", "", "pay rate salary payout"],
    ["Enrollment forms", "trials", "Enrollment forms", "enroll enrolment form parent terms link"],
    ["New quote", "payments", "New quote", "quote estimate parent price"],
    ["Class balances (prepaid)", "payments", "Class balances", "credits balance remaining classes prepaid"],
    ["Payments and receipts", "payments", "Payments and receipts", "razorpay receipt paid payment link"],
    ["Share packages with a parent", "packages", "", "send packages offer link whatsapp convert demo"],
    ["Price list", "packages", "", "price rate per hour package pack 24 48 96 144 discount"],
    ["Monthly invoices", "billing", "", "invoice bill monthly hourly rate"],
    ["Parent logins", "parents", "", "parent account password login"],
    ["Student passwords and Manage panel", "students", "", "add student password login manage credits course calendar delete archive"],
    ["Duplicates", "people", "", "duplicate merge archive crm"],
    ["Message templates & call script for parents", "trials", "", "whatsapp text template follow up fee expensive renew review reminder script"],
    ["Demo classes / free trials", "trials", "", "demo trial lead free class intake pre-demo form"],
    ["Link calendars to students", "teachers", "Class calendars", "link calendar student busy blocks ignored google"],
    ["Calendar sync", "classes", "", "google calendar sync attendance no-show absent cancelled"],
    ["Create a session (single or repeated)", "sessions", "", "quick session new class schedule add training teacher meeting repeat weekly"],
    ["Class invite links", "sessions", "", "invite link join classroom board moderator"],
    ["Teacher availability / time zones", "availability", "", "free time slots time zone finder"],
    ["Homework to mark", "marking", "", "homework submissions marks grade"],
    ["Question import (CSV)", "bank", "", "questions csv import flags tags quiz"],
    ["Lessons & topics", "courses", "", "units lessons curriculum objectives course builder"],
    ["Student LPs / lesson plans", "plans", "", "learning plan lesson plan course plan goal roadmap approve delete request"],
    ["Class AI summaries & violations", "classai", "", "recording transcript ai summary talk time violation"],
    ["Class videos & video consent", "classvideos", "", "recording video watch download revision consent parents drive backup"],
    ["Bug reports & after-class feedback", "bugs", "", "bug issue problem feedback"],
    ["Roadmap, releases & development log", "product", "", "product management feature idea plan roadmap release kanban board task pull request development tracking"],
    ["Site speed & usage", "health", "", "cloudflare database storage usage limits performance speed"],
    ["Monthly report & payouts", "reports", "", "analytics attendance monthly teacher payouts report"],
    ["Teacher ratings, comments & photos", "tfeedback", "", "teacher feedback rating stars review praise photo avatar profile picture idea thanks"],
    ["Teacher payroll & payslips", "payroll", "", "salary pay payout payslip no-show fee bonus deduction tds upi"],
    ["KPIs", "kpis", "", "kpi visitors leads conversion demo cac acquisition cost marketing spend mrr recurring retention utilization progress margin profit"],
    ["Revenue analytics", "revenue", "", "income money earnings received unpaid dues monthly finance"],
    ["Announcements", "news", "", "news whats new message broadcast"],
    ["All student–teacher chats", "messages", "", "chat messages whatsapp safety"],
    ["Parent reviews", "reviews", "", "review rating feedback google homepage testimonial"],
    ["View a dashboard as someone", "viewas", "", "view as impersonate student dashboard teacher dashboard"],
  ];
  const tabs = () => (typeof ADMIN_TABS !== "undefined" ? ADMIN_TABS : []).filter((t) => (t.id !== "sheetmaker" && t.id !== "wslib") || (window.SA_FEATURES && window.SA_FEATURES.sheets)); // sheets: see features.js
  const items = () => [
    ...tabs().map((t) => ({ label: t.label, icon: t.icon, sub: t.note, tab: t.id, head: "", kw: `${t.group} ${t.note}` })),
    ...F.map(([label, tab, head, kw]) => { const t = tabs().find((x) => x.id === (tab === "parents" ? "people" : tab)); return { label, icon: t ? t.icon : "•", sub: t ? "in " + t.label : "", tab, head, kw }; }),
  ];
  const score = (it, q) => {
    const L = it.label.toLowerCase(), all = (L + " " + it.kw + " " + it.sub).toLowerCase(), words = q.split(/\s+/).filter(Boolean);
    if (!words.every((w) => all.includes(w))) return 0;
    return (L.startsWith(q) ? 4 : 0) + (L.includes(q) ? 2 : 0) + 1;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  let dlg, input, list, hits = [], sel = 0;
  function build() {
    dlg = document.createElement("dialog");
    dlg.className = "adm-search";
    dlg.setAttribute("aria-label", "Search admin");
    dlg.innerHTML = `<input type="search" placeholder="Search tabs and features… e.g. offer letter, invoice, duplicates" autocomplete="off" aria-label="Search admin"><ul role="listbox"></ul><p class="muted" style="margin:.4rem .2rem 0;font-size:.8rem">↑ ↓ to move · Enter to open · Esc to close</p>`;
    const st = document.createElement("style");
    st.textContent = `.adm-search{width:min(560px,92vw);max-height:70vh;padding:.8rem;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);margin-top:12vh}
.adm-search::backdrop{background:rgba(2,8,23,.6)}
.adm-search input{width:100%;box-sizing:border-box;padding:.7rem .8rem;font-size:1rem;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--ink)}
.adm-search ul{list-style:none;margin:.5rem 0 0;padding:0;max-height:50vh;overflow:auto}
.adm-search li{display:flex;gap:.6rem;align-items:center;padding:.5rem .6rem;border-radius:8px;cursor:pointer}
.adm-search li[aria-selected=true],.adm-search li:hover{background:var(--surface2)}
.adm-search li small{display:block;color:var(--muted)}
.adm-search-flash{outline:2px solid var(--link);outline-offset:4px;border-radius:6px;transition:outline-color 1.5s}`;
    document.head.appendChild(st);
    document.body.appendChild(dlg);
    input = dlg.querySelector("input"); list = dlg.querySelector("ul");
    input.addEventListener("input", draw);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % Math.max(hits.length, 1); paint(); }
      else if (e.key === "Enter") { e.preventDefault(); if (hits[sel]) go(hits[sel]); }
    });
    list.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) go(hits[Number(li.dataset.i)]); });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }
  function draw() {
    const q = input.value.trim().toLowerCase();
    hits = q ? items().map((it) => [score(it, q), it]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).map((x) => x[1]).slice(0, 12) : tabs().map((t) => items().find((i) => i.tab === t.id && !i.head && i.label === t.label));
    sel = 0;
    list.innerHTML = hits.length ? hits.map((h, i) => `<li role="option" data-i="${i}"><span aria-hidden="true">${h.icon}</span><span><strong>${esc(h.label)}</strong><small>${esc(h.sub)}</small></span></li>`).join("") : `<li aria-disabled="true"><span class="muted">Nothing found. Try another word.</span></li>`;
    paint();
  }
  function paint() { list.querySelectorAll("li[data-i]").forEach((li) => { const on = Number(li.dataset.i) === sel; li.setAttribute("aria-selected", on); if (on) li.scrollIntoView({ block: "nearest" }); }); }
  function go(h) {
    dlg.close();
    if (typeof setTab === "function") setTab(h.tab);
    if (!h.head) return;
    const want = h.head.toLowerCase(), t0 = Date.now();
    (function find() { // the tab loads its data first, so wait for the heading to appear
      const el = [...document.querySelectorAll("#view h2, #view h3")].find((x) => x.textContent.toLowerCase().includes(want));
      if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.classList.add("adm-search-flash"); setTimeout(() => el.classList.remove("adm-search-flash"), 1800); }
      else if (Date.now() - t0 < 6000) setTimeout(find, 150);
    })();
  }
  window.openAdminSearch = function () { if (!dlg) build(); input.value = ""; draw(); dlg.showModal(); input.focus(); };
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) { e.preventDefault(); openAdminSearch(); }
  });
})();
