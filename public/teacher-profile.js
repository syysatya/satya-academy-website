// Teacher photo or avatar, the teacher's own profile card, the photo editor and the parents' feedback form.
// Used by /teach, /teacher, /parent and /our-teachers. Rules on who sees what: cloudflare/teacher-feedback.ts.
const SATeacher = (() => {
  const e = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const month = (k) => { const [y, m] = String(k).split("-").map(Number); return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" }); };
  // The photo if there is one, else the avatar for the chosen gender, else the first letters of the name.
  function avatar(t, size = 72) {
    const st = `width:${size}px;height:${size}px;border-radius:${Math.round(size / 4.5)}px;flex:none;`, src = t.photo || (t.gender === "m" || t.gender === "f" ? `/avatars/teacher-${t.gender}.svg` : "");
    if (src) return `<img src="${e(src)}" alt="" width="${size}" height="${size}" style="${st}object-fit:cover">`;
    const w = String(t.name || "?").trim().split(/\s+/);
    return `<span aria-hidden="true" style="${st}display:inline-grid;place-items:center;background:var(--chip,#e3ecfb);color:var(--chip-ink,#0f47a1);font-weight:700;font-size:${Math.round(size / 2.6)}px">${e((w[0][0] + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase())}</span>`;
  }
  // Country: flag pictures by flag-icons (MIT), names from the browser. The name always shows too, so nothing is lost if a flag can't load.
  const CC = "AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW".split(" ");
  let names = null; try { names = new Intl.DisplayNames(["en"], { type: "region" }); } catch (x) { /* old browser: the code shows */ }
  const countryName = (c) => { try { return (names && names.of(c)) || c; } catch (x) { return c; } };
  const country = (c) => (/^[A-Z]{2}$/.test(c || "") ? `<span style="display:inline-flex;align-items:center;gap:.45rem"><img src="https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/${c.toLowerCase()}.svg" alt="" width="24" height="18" loading="lazy" onerror="this.remove()" style="border-radius:3px;border:1px solid var(--line);object-fit:cover">${e(countryName(c))}</span>` : "");
  const countryOptions = (sel) => `<option value="">— Choose —</option>` + CC.map((c) => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1])).map(([c, n]) => `<option value="${c}" ${c === sel ? "selected" : ""}>${e(n)}</option>`).join("");
  // Intro video: nothing loads from YouTube until someone presses Play.
  const video = (id, name) => (/^[\w-]{11}$/.test(id || "") ? `<div data-yt="${id}" data-name="${e(name)}" style="margin-top:1rem;aspect-ratio:16/9;max-height:300px;border-radius:14px;overflow:hidden;background:var(--surface2);display:grid;place-items:center"><button type="button" class="btn" onclick="SATeacher.play(this)">▶ Meet ${e(String(name).split(" ")[0])}</button></div>` : "");
  function play(b) { const d = b.closest("[data-yt]"); d.style.maxHeight = "none"; d.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${d.dataset.yt}?autoplay=1&rel=0" title="Intro video: ${e(d.dataset.name)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" style="width:100%;height:100%;border:0"></iframe>`; }
  function growth(g) {
    const from = g.reached || 0, pct = g.next ? Math.round((g.classes - from) / (g.next - from) * 100) : 100, left = g.next ? g.next - g.classes : 0, max = Math.max(1, ...g.praise.map((x) => x.n));
    const rate = (r, l) => (r ? `<div><b><span style="color:#f5b301" aria-hidden="true">★</span> ${r.stars}</b><span>${l} rating · ${r.ratings} ratings</span></div>` : `<div><b>🌱</b><span>${l} rating · shows after ${g.starsAfter}</span></div>`);
    const subs = g.subjects || [];
    return `<div class="card"><div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap">${avatar(g, 92)}<div style="flex:1 1 220px"><h2 style="margin:0">${e(g.name)}</h2><div class="muted" style="margin:.15rem 0 .5rem">${country(g.country) || "Satya Academy teacher"}</div>
        <div style="display:flex;gap:.35rem;flex-wrap:wrap">${subs.map((s) => `<span class="chip">${e(s)}</span>`).join("")}</div></div><button class="btn small secondary" type="button" data-editprofile>✏️ Edit profile</button></div>
      <div class="sp-tiles"><div><b>${g.experienceYears ? `${g.experienceYears} year${g.experienceYears === 1 ? "" : "s"}` : "—"}</b><span>Total experience</span></div><div><b>${g.classes.toLocaleString()}</b><span>Classes at Satya Academy</span></div>${rate(g.student, "Student")}${rate(g.parent, "Parent")}</div>${video(g.video, g.name)}</div>
    <div class="card"><p style="margin:0 0 .3rem">${g.reached ? `🏅 <strong>${g.reached.toLocaleString()} class${g.reached === 1 ? "" : "es"} reached.</strong> ` : ""}${g.next ? (g.classes ? `${left} more to reach ${g.next.toLocaleString()}.` : "Your first class is your first milestone.") : "Thank you for everything you do."}</p>
      <div class="bar"><span style="width:${pct}%"></span></div><p class="muted" style="margin:.6rem 0 0">${g.students} active student${g.students === 1 ? "" : "s"}${g.onTime ? ` · joined on time ${g.onTime}%` : ""}</p></div>
    <div class="card"><h2 style="margin-top:0">What students and parents love</h2>${g.praise.length ? g.praise.map((x) => `<div style="margin:.6rem 0"><div style="display:flex;justify-content:space-between;gap:1rem"><span>${e(x.label)}</span><strong>${x.n}</strong></div><div class="bar" style="margin:.25rem 0 0"><span style="width:${Math.round(x.n / max * 100)}%"></span></div></div>`).join("")
      : '<p class="muted" style="margin:0">Students can tap what they liked after each class. It will add up here.</p>'}</div>
    ${g.comments.length ? `<div class="card"><h2 style="margin-top:0">Kind words</h2>${g.comments.map((c) => `<blockquote style="margin:.7rem 0;padding:.7rem 1rem;border-radius:12px;background:var(--surface2)"><div style="white-space:pre-wrap">${e(c.text)}</div><div class="muted" style="margin-top:.3rem">${c.from} · ${month(c.month)}</div></blockquote>`).join("")}</div>` : ""}
    ${g.notes.length ? `<div class="card"><h2 style="margin-top:0">From Satya Academy</h2>${g.notes.map((n) => `<div style="margin:.7rem 0"><strong>${n.kind === "idea" ? "💡 Idea to try" : "🙏 Thank you"}</strong> <span class="muted">· ${month(n.month)}</span><div style="white-space:pre-wrap">${e(n.text)}</div></div>`).join("")}</div>` : ""}`;
  }
  // Any phone photo: cut to a centred square and made small before it is sent.
  async function square(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("This photo can't be opened. Use a JPG or PNG.")); i.src = url; });
      const s = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement("canvas"); c.width = c.height = Math.min(480, s);
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 3, s, s, 0, 0, c.width, c.height); // a little above the middle, where faces are
      return await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("This photo can't be used. Try another one."))), "image/jpeg", 0.88));
    } finally { URL.revokeObjectURL(url); }
  }
  function photoEditor(box, t) { // t: { name, photo, gender, base, done }
    box.innerHTML = `<h2 style="margin-top:0">Profile picture</h2><div style="display:flex;gap:1.2rem;align-items:center;flex-wrap:wrap">${avatar(t, 84)}<div style="flex:1 1 240px">
      <div class="actions" style="margin:0"><button class="btn small" type="button" data-up>${t.photo ? "Change photo" : "Add a photo"}</button>${t.photo ? '<button class="btn small secondary" type="button" data-del>Remove photo</button>' : ""}<input type="file" accept="image/jpeg,image/png,image/webp" hidden></div>
      <label style="margin-top:.7rem">Avatar when there is no photo<select data-g><option value="" ${t.gender ? "" : "selected"}>Initials</option><option value="f" ${t.gender === "f" ? "selected" : ""}>Female teacher</option><option value="m" ${t.gender === "m" ? "selected" : ""}>Male teacher</option></select></label>
      <p class="hint" style="margin:.4rem 0 0">The picture also shows on the website's public Our teachers page.</p></div></div>`;
    const inp = box.querySelector("input"), up = box.querySelector("[data-up]"), del = box.querySelector("[data-del]");
    const run = async (b, fn, msg) => { b.disabled = true; try { await fn(); toast(msg); await t.done(); } catch (err) { toast(err.message, true); b.disabled = false; } };
    up.onclick = () => inp.click();
    inp.onchange = () => { if (inp.files[0]) run(up, async () => { const f = new FormData(); f.append("photo", await square(inp.files[0]), "photo.jpg"); await api(t.base + "/photo", { form: f }); }, "Photo saved."); };
    if (del) del.onclick = () => { if (confirm("Remove this photo?")) run(del, () => api(t.base + "/photo/delete", { json: {} }), "Photo removed."); };
    box.querySelector("[data-g]").onchange = (ev) => run(ev.target, () => api(t.base + "/avatar", { json: { gender: ev.target.value } }), "Avatar saved.");
  }
  // The parent's page: a short form for each teacher who has taught 10 more classes. "Later" hides it for a week.
  function parentForms(box, kid, first, d) {
    const key = (t) => `tfb_later_${kid}_${t.id}`, later = (t) => { try { return Number(localStorage.getItem(key(t))) > Date.now(); } catch (x) { return false; } };
    const stars = (n, l) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap"><span>${l}</span><span role="radiogroup" aria-label="${l}" data-st="${n}">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-v="${i}" aria-label="${i} star${i > 1 ? "s" : ""}" style="font-size:1.6rem;line-height:1;background:none;border:0;color:#f5b301;cursor:pointer;padding:.1rem">☆</button>`).join("")}</span></div>`;
    d.due.filter((t) => !later(t)).forEach((t) => {
      const el = document.createElement("div"); el.className = "card"; box.appendChild(el);
      el.innerHTML = `<h2 style="margin-top:0">How are classes with ${e(t.name)} going?</h2><p class="muted" style="margin-top:0">${e(first)} has taken ${t.classes} classes${t.classes > 10 ? "" : " with this teacher"}. Your stars and comment go to the Satya Academy admin first, not straight to the teacher.</p>
        ${stars("rating", "<strong>Overall</strong>")}<details style="margin:.5rem 0"><summary>Rate more (optional)</summary>${stars("clarity", "Explains clearly")}${stars("preparation", "Comes prepared")}${stars("punctuality", "Starts on time")}${stars("engagement", "Keeps my child interested")}</details>
        <p style="margin:.6rem 0 .3rem"><strong>What do you like?</strong> <span class="muted">(tap any; the teacher sees these, without your name)</span></p><div class="chips" style="margin:.3rem 0 .6rem;flex-wrap:wrap">${Object.entries(d.praise).map(([k, l]) => `<button type="button" data-pr="${k}" aria-pressed="false">${e(l)}</button>`).join("")}</div>
        <label>Anything you would like to tell us? (optional)<textarea rows="3" maxlength="2000" placeholder="What is going well? What could be better?"></textarea></label>
        <label style="display:flex;gap:.5rem;align-items:start;margin-top:.5rem"><input type="checkbox" style="width:auto;margin-top:.3rem"> <span>Satya Academy may show my comment on its website with my first name.</span></label>
        <div class="actions"><button class="btn" type="button" data-send>Send feedback</button><button class="btn secondary" type="button" data-later>Later</button></div>`;
      const v = {};
      el.querySelectorAll("[data-st]").forEach((g) => g.querySelectorAll("button").forEach((b) => b.onclick = () => { const n = v[g.dataset.st] = Number(b.dataset.v); g.querySelectorAll("button").forEach((x) => { x.textContent = Number(x.dataset.v) <= n ? "★" : "☆"; }); }));
      el.querySelectorAll("[data-pr]").forEach((b) => b.onclick = () => b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")));
      el.querySelector("[data-later]").onclick = () => { try { localStorage.setItem(key(t), String(Date.now() + 7 * 86400000)); } catch (x) { /* storage off: it shows again next time */ } el.remove(); };
      el.querySelector("[data-send]").onclick = async (ev) => {
        if (!v.rating) { toast("Tap the stars for an overall rating.", true); return; }
        ev.target.disabled = true; const { rating, ...scores } = v;
        try { await api(`/api/parent/child/${kid}/teacher-feedback`, { json: { teacherId: t.id, rating, scores, praise: [...el.querySelectorAll('[data-pr][aria-pressed="true"]')].map((b) => b.dataset.pr), text: el.querySelector("textarea").value, consent: el.querySelector("[type=checkbox]").checked } });
          el.innerHTML = "<strong>Thank you! 💛</strong> Your feedback helps us and the teacher."; }
        catch (err) { toast(err.message, true); ev.target.disabled = false; }
      };
    });
  }
  // One teacher on the public website: the homepage (short) and Our teachers (everything).
  function publicCard(x, full) {
    const sub = [x.experienceYears && `${x.experienceYears} year${x.experienceYears === 1 ? "" : "s"} of experience`, x.classes && `${Number(x.classes).toLocaleString()}+ classes taught`].filter(Boolean).join(" · "), subs = full ? x.subjects : x.subjects.slice(0, 4), more = x.subjects.length - subs.length;
    const row = (k, v) => (v ? `<p style="margin:.35rem 0"><strong>${k}:</strong> ${e(v)}</p>` : "");
    return `<article class="card tcard"><div style="display:flex;gap:1rem;align-items:center">${avatar(x, full ? 88 : 72)}<div><h${full ? 2 : 3} style="margin:0;font-size:1.2rem">${e(x.name)}</h${full ? 2 : 3}>${sub ? `<div style="color:var(--muted);font-size:.92rem">${sub}</div>` : ""}${x.country ? `<div style="color:var(--muted);font-size:.92rem;margin-top:.2rem">${country(x.country)}</div>` : ""}</div></div>
      ${subs.length ? `<p style="margin:.9rem 0 .4rem;display:flex;flex-wrap:wrap;gap:.35rem">${subs.map((s) => `<span style="background:var(--chip,#e3ecfb);color:var(--chip-ink,#0f47a1);border-radius:99px;padding:.15rem .7rem;font-size:.85rem;font-weight:600">${e(s)}</span>`).join("")}${more ? `<span style="color:var(--muted);font-size:.85rem;padding:.15rem 0">+${more} more</span>` : ""}</p>` : ""}
      ${full ? `${x.bio ? `<p style="white-space:pre-line">${e(x.bio)}</p>` : ""}${row("Grade levels", x.grades)}${row("Curriculum", x.curricula.join(", "))}${row("Qualifications", x.qualifications.split(/\n+/).join(", "))}${row("Languages", x.languages.join(", "))}${video(x.video, x.name)}` : row("Teaches in", x.languages.join(", "))}</article>`;
  }
  return { avatar, growth, photoEditor, parentForms, publicCard, countryOptions, countryName, play };
})();
