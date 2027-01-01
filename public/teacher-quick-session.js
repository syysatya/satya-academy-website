// Admin → Sessions → "Create session": a class or training on the site, once or every week (cloudflare/quick-sessions.ts).
const QuickSession = (() => {
  const ZONES = ["Asia/Kolkata", "America/New_York", "America/Chicago", "America/Denver", "America/Phoenix", "America/Los_Angeles", "America/Toronto", "America/Vancouver", "Europe/London", "Asia/Dubai", "Australia/Sydney"];
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const mine = () => { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; return z === "Asia/Calcutta" ? "Asia/Kolkata" : z; };
  const dialog = (html, width) => {
    const dlg = document.createElement("dialog"); dlg.className = "card"; dlg.style.cssText = `margin:auto;max-width:${width}px;width:calc(100vw - 2rem)`;
    dlg.innerHTML = html; document.body.appendChild(dlg); dlg.addEventListener("close", () => dlg.remove()); dlg.showModal(); return dlg;
  };
  // Class options (cloudflare/class-options.ts), used when a session is made and when a class is edited.
  const usual = { record: true, ask: true, faces: true, hide: false, download: false, layout: "", mic: true, cam: true, draw: true, chat: true, files: true };
  const optionsHtml = (o) => { const c = (k, t) => `<label class="check" style="margin:.25rem 0"><input type="checkbox" data-o="${k}"${o[k] ? " checked" : ""}> <span>${t}</span></label>`, h = (t) => `<b style="display:block;margin:.8rem 0 .2rem">${t}</b>`;
    return `${h("Recording")}<p data-notrain hidden style="margin:.1rem 0;color:#b4561a;font-weight:600">Training / meeting sessions are not recorded. Choose the type Class to record.</p>${c("record", "This class can be recorded")}${c("ask", "Start recording automatically when the teacher joins")}${c("faces", "Show the cameras in the recording")}${c("hide", "Hide the recording from the student and parents")}${c("download", "Let the family download it (one-to-one classes only)")}
      <p class="muted" style="margin:.1rem 0 0;font-size:.85rem">Recording still needs every parent's agreement: Admin → Class videos.</p>
      ${h("Classroom")}<label>Opening layout<select data-o="layout">${[["", "Board + videos"], ["board", "Board only"], ["gallery", "Videos only"]].map(([v, t]) => `<option value="${v}"${o.layout === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      ${h("Students, when they join")}<div style="display:flex;flex-wrap:wrap;gap:0 1.2rem">${c("mic", "Microphone on")}${c("cam", "Camera on")}${c("draw", "Can write on the board")}${c("chat", "Can chat")}${c("files", "Can add pictures and files")}</div>
      <p class="muted" style="margin:.1rem 0 0;font-size:.85rem">The teacher can change these during class. Students can turn their own microphone and camera on.</p>`; };
  const readOptions = (box) => Object.fromEntries([...box.querySelectorAll("[data-o]")].map((x) => [x.dataset.o, x.type === "checkbox" ? x.checked : x.value]));
  const bindOptions = (box, training = () => false) => { const q = (k) => box.querySelector(`[data-o="${k}"]`), sync = () => { const t = training(); box.querySelector("[data-notrain]").hidden = !t; q("record").disabled = t; ["ask", "faces", "hide", "download"].forEach((k) => { q(k).disabled = t || !q("record").checked; }); if (q("hide").checked) { q("download").checked = false; q("download").disabled = true; } if (!q("record").checked) q("ask").checked = false; }; box.onchange = sync; sync(); return sync; };
  async function open() {
    let o; try { o = await api("/api/admin/sessions/options"); } catch (e) { toast(e.message, true); return; }
    markSeen("quick-session");
    const soon = new Date(Math.ceil((Date.now() + 5 * 60000) / 1800000) * 1800000), local = new Date(soon - soon.getTimezoneOffset() * 60000).toISOString();
    const own = o.teachers.find((t) => t.own), zones = [...new Set([mine(), ...ZONES, ...o.students.map((s) => s.tz).filter(Boolean)])];
    const dlg = dialog(`<form id="qs-form"><h2 style="margin-top:0">Create session</h2>
      <div class="row"><label>Type<select name="kind"><option value="class">Class (billed and paid as usual)</option><option value="training">Training / meeting (free)</option></select></label>
        <label>Teacher<select name="teacherId">${own ? "" : '<option value="">Me (admin)</option>'}${o.teachers.map((t) => `<option value="${t.id}">${esc(t.name)}${t.own ? " (me)" : ""}</option>`).join("")}</select></label></div>
      <fieldset style="border:0;padding:0;margin:0 0 .8rem;min-width:0"><legend style="font-weight:600;padding:0">Students <span class="muted" id="qs-n"></span></legend>
        <input type="search" id="qs-find" placeholder="Search students" aria-label="Search students" style="margin:.3rem 0">
        <div class="checkgrid" style="max-height:9.5rem;overflow:auto;padding:.3rem">${o.students.map((s) => `<label class="check"><input type="checkbox" name="stu" value="${s.id}">${esc(s.name)}</label>`).join("") || '<span class="muted">No active students.</span>'}</div></fieldset>
      <label>Title (optional)<input name="title" maxlength="120" placeholder="Left empty: the student's or teacher's name"></label>
      <div class="row"><label>Date<input type="date" name="date" required value="${local.slice(0, 10)}"></label><label>Time<input type="time" name="time" required value="${local.slice(11, 16)}"></label>
        <label>Length<select name="minutes">${[30, 45, 60, 75, 90, 120].map((m) => `<option value="${m}" ${m === 60 ? "selected" : ""}>${m} minutes</option>`).join("")}</select></label></div>
      <div class="row"><label>Time zone<select name="tz">${zones.map((z) => `<option value="${esc(z)}">${esc(z.replace(/_/g, " "))}${z === mine() ? " (yours)" : ""}</option>`).join("")}</select></label>
        <label>Repeat<select name="repeat"><option value="">Single session</option><option value="1">Repeat every week</option></select></label></div>
      <div id="qs-rep" hidden><div style="display:flex;flex-wrap:wrap;gap:.4rem 1rem;margin:0 0 .8rem" role="group" aria-label="Days of the week">${DAYS.map((d, i) => `<label class="check"><input type="checkbox" name="day" value="${i}">${d}</label>`).join("")}</div>
        <div class="row"><label>Ends<select name="ends"><option value="count">After a number of sessions</option><option value="until">On a date</option></select></label>
          <label data-e="count">Number of sessions<input type="number" name="count" min="1" max="100" value="12"></label><label data-e="until" hidden>Last date<input type="date" name="until"></label></div></div>
      <label>Backup Google Meet link (optional)<input type="url" name="meetUrl" placeholder="https://meet.google.com/…"></label>
      <details class="card" style="padding:.6rem 1rem;margin:.6rem 0"><summary style="cursor:pointer;font-weight:600">⚙ Class options: recording, layout, permissions</summary><div id="qs-opt">${optionsHtml(usual)}</div></details>
      <p class="muted" id="qs-sum" aria-live="polite" style="margin:.2rem 0 0"></p>
      <p id="qs-err" role="alert" hidden style="color:#d92d20;font-weight:600;margin:.5rem 0 0"></p>
      <div class="actions"><button class="btn" type="submit">Create session</button><button class="btn secondary" type="button" data-x>Close</button></div></form>`, 720);
    const f = dlg.querySelector("form"), el = f.elements, all = (n) => [...f.querySelectorAll(`[name="${n}"]:checked`)].map((x) => Number(x.value));
    const syncOptions = bindOptions(f.querySelector("#qs-opt"), () => el.kind.value === "training"); el.kind.addEventListener("change", syncOptions);
    let touched = false; // the weekday follows the date until a day is chosen by hand
    const sync = () => {
      const rep = !!el.repeat.value, day = el.date.value ? new Date(el.date.value + "T00:00:00Z").getUTCDay() : -1;
      f.querySelector("#qs-rep").hidden = !rep;
      f.querySelectorAll("[data-e]").forEach((x) => { x.hidden = x.dataset.e !== el.ends.value; });
      if (!touched) f.querySelectorAll('[name="day"]').forEach((x) => { x.checked = Number(x.value) === day; });
      const n = all("stu").length; f.querySelector("#qs-n").textContent = n ? `(${n} chosen)` : el.kind.value === "training" ? "(optional)" : "(choose at least one)";
      f.querySelector("#qs-sum").textContent = rep ? `Every ${all("day").map((d) => DAYS[d]).join(", ") || "…"} at ${el.time.value || "…"}, ${el.tz.value.replace(/_/g, " ")} time. The clock time stays the same when daylight saving changes.` : "";
    };
    f.addEventListener("change", (e) => { if (e.target.name === "day") touched = true; sync(); }); sync();
    f.querySelector("#qs-find").oninput = (e) => { const q = e.target.value.trim().toLowerCase(); f.querySelectorAll('[name="stu"]').forEach((x) => { x.parentElement.style.display = x.parentElement.textContent.toLowerCase().includes(q) ? "" : "none"; }); };
    f.querySelector("#qs-find").onkeydown = (e) => { if (e.key === "Enter") e.preventDefault(); };
    dlg.querySelector("[data-x]").onclick = () => dlg.close();
    f.onsubmit = (e) => { e.preventDefault(); guarded(f.querySelector('[type="submit"]'), async () => {
      const body = { kind: el.kind.value, teacherId: Number(el.teacherId.value) || null, studentIds: all("stu"), title: el.title.value.trim(), date: el.date.value, time: el.time.value, minutes: Number(el.minutes.value), tz: el.tz.value, meetUrl: el.meetUrl.value.trim(), options: readOptions(f.querySelector("#qs-opt")),
        repeat: el.repeat.value ? { days: all("day"), ...(el.ends.value === "until" ? { until: el.until.value } : { count: Number(el.count.value) }) } : null };
      const err = f.querySelector("#qs-err"), send = async (j) => { err.hidden = true; try { return await api("/api/admin/sessions/new", { json: j }); } catch (x) { err.textContent = x.message; err.hidden = false; err.scrollIntoView({ block: "nearest" }); } };
      let r = await send(body); if (!r) return;
      if (r.clashes) {
        const at = (x) => new Date(x).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
        if (!confirm(`This clashes with (your time):\n\n${r.clashes.map((c) => `• ${c.title || "Class"}, ${at(c.startAt)}`).join("\n")}${r.more ? `\n…and ${r.more} more` : ""}\n\nCreate it anyway?`)) return;
        r = await send({ ...body, force: true }); if (!r) return;
      }
      dlg.close();
      const away = (Date.parse(r.firstAt) - Date.now()) / 86400000; SES.days = Math.max(SES.days, [1, 7, 14, 31].find((n) => away < n) || 31);
      toast(`${r.count > 1 ? r.count + " sessions" : "Session"} created.${away >= 31 ? " The list shows it from 31 days before." : ""}`);
      if (r.optionsSaved === false) alert("The session was created, but its class options were not saved. Open Edit on the class to set them again.");
      if (r.noRate) alert("Created. This teacher and student pair has no hourly rate yet. If the student pays by the hour, set the rate in Billing before the next invoice.");
      viewSessions();
    }); };
  }
  function cancel(s) {
    const dlg = dialog(`<h2 style="margin-top:0">Cancel session</h2><p><b>${esc(s.title)}</b><br>${esc(new Date(s.startAt).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }))}</p>
      <p class="muted">Please tell the teacher and student yourself: no message is sent.</p>
      <div class="actions"><button class="btn danger" type="button" data-c="">${s.series ? "Only this session" : "Cancel this session"}</button>${s.series ? '<button class="btn danger" type="button" data-c="1">This and all later ones</button>' : ""}<button class="btn secondary" type="button" data-x>Keep it</button></div>`, 460);
    dlg.querySelector("[data-x]").onclick = () => dlg.close();
    dlg.querySelectorAll("[data-c]").forEach((b) => b.onclick = () => guarded(b, async () => {
      const r = await api(`/api/admin/sessions/${s.id}/cancel`, { json: { following: !!b.dataset.c } });
      dlg.close(); toast(r.count > 1 ? `${r.count} sessions cancelled.` : "Session cancelled."); viewSessions(); }));
  }
  // One upcoming class: a new time, or cancel. Google Calendar classes change on the script's next run (within 15 minutes).
  function edit(s) {
    const len = Math.round((Date.parse(s.endAt) - Date.parse(s.startAt)) / 60000), zones = [...new Set([mine(), ...s.links.students.map((x) => x.tz).filter(Boolean), ...ZONES])];
    const wall = (tz) => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(s.startAt)).map((x) => [x.type, x.value])); return [`${p.year}-${p.month}-${p.day}`, `${p.hour}:${p.minute}`]; };
    const [d0, t0] = wall(mine()), lens = [...new Set([30, 45, 60, 75, 90, 120, len])].sort((a, b) => a - b);
    const dlg = dialog(`<form><h2 style="margin-top:0">Edit class</h2><p style="margin:0 0 .8rem"><b>${esc(s.title)}</b><br><span class="muted">Now: ${esc(sesDay(s.startAt))} · ${esc(sesTime(s.startAt))} – ${esc(sesTime(s.endAt))}</span></p>
      <div class="row"><label>New date<input type="date" name="date" required value="${d0}"></label><label>New time<input type="time" name="time" required value="${t0}"></label>
        <label>Length<select name="minutes">${lens.map((m) => `<option value="${m}" ${m === len ? "selected" : ""}>${m} minutes</option>`).join("")}</select></label></div>
      <label>Time zone<select name="tz">${zones.map((z) => `<option value="${esc(z)}">${esc(z.replace(/_/g, " "))}${z === mine() ? " (yours)" : ""}</option>`).join("")}</select></label>
      <label>Message to the family and teacher (optional)<input name="note" maxlength="300" placeholder="e.g. Teacher is unwell. Sorry for the change."></label>
      <p class="muted" style="margin:.2rem 0 0">Only this class changes${s.series || !s.site ? ", not the other weeks" : ""}. ${s.site ? "It changes at once" : "Google Calendar changes it within 15 minutes"}, and then the teacher, student and parents get an alert.</p>
      <details class="card" style="padding:.6rem 1rem;margin:.8rem 0 0" data-opts><summary style="cursor:pointer;font-weight:600">⚙ Class options: recording, layout, permissions</summary><div data-obox><p class="muted">Loading…</p></div></details>
      <p data-err role="alert" hidden style="color:#d92d20;font-weight:600;margin:.5rem 0 0"></p>
      <div class="actions"><button class="btn" type="submit">Save new time</button><button class="btn danger" type="button" data-c>Cancel this class</button>${s.site && s.series ? '<button class="btn secondary" type="button" data-all>Cancel this and later…</button>' : ""}<button class="btn secondary" type="button" data-x>Close</button></div></form>`, 620);
    const f = dlg.querySelector("form"), el = f.elements, err = dlg.querySelector("[data-err]");
    const send = async (body) => { err.hidden = true; try { return await api(`/api/admin/sessions/${s.id}/change`, { json: body }); } catch (x) { err.textContent = x.message; err.hidden = false; err.scrollIntoView({ block: "nearest" }); } };
    const finish = (r, text) => { dlg.close(); toast(r.waiting ? text + " Google Calendar updates within 15 minutes." : text); viewSessions(); };
    const od = dlg.querySelector("[data-opts]"), ob = dlg.querySelector("[data-obox]");
    od.ontoggle = async () => { if (!od.open || od.dataset.done) return; od.dataset.done = "1";
      try { const r = await api(`/api/admin/sessions/${s.id}/options`);
        ob.innerHTML = `<div data-of>${optionsHtml(r.options)}</div><label style="margin-top:.8rem">Use these for<select data-oall><option value="">This class only</option><option value="1"${r.from === "calendar" ? " selected" : ""}>This and all later classes in this calendar</option></select></label><button class="btn small" type="button" data-osave>Save options</button>`;
        bindOptions(ob.querySelector("[data-of]"), () => /^training:/i.test(s.title));
        ob.querySelector("[data-osave]").onclick = (e) => guarded(e.currentTarget, async () => { await api(`/api/admin/sessions/${s.id}/options`, { json: { options: readOptions(ob.querySelector("[data-of]")), all: !!ob.querySelector("[data-oall]").value } }); toast("Class options saved."); });
      } catch (e) { delete od.dataset.done; ob.innerHTML = `<p>${esc(e.message)}</p>`; } };
    dlg.querySelector("[data-x]").onclick = () => dlg.close();
    if (dlg.querySelector("[data-all]")) dlg.querySelector("[data-all]").onclick = () => { dlg.close(); cancel(s); };
    dlg.querySelector("[data-c]").onclick = (e) => { if (!confirm(`Cancel this class?\n\n${s.title}\n${sesDay(s.startAt)} · ${sesTime(s.startAt)}\n\nThe teacher, student and parents will get an alert.`)) return;
      guarded(e.target, async () => { const r = await send({ kind: "cancel", note: el.note.value.trim() }); if (r) finish(r, "Class cancelled."); }); };
    f.onsubmit = (e) => { e.preventDefault(); guarded(f.querySelector('[type="submit"]'), async () => {
      const body = { kind: "move", date: el.date.value, time: el.time.value, tz: el.tz.value, minutes: Number(el.minutes.value), note: el.note.value.trim() };
      let r = await send(body); if (!r) return;
      if (r.clashes) { if (!confirm(`This clashes with (your time):\n\n${r.clashes.map((c) => `• ${c.title || "Class"}, ${sesDay(c.startAt)} ${sesTime(c.startAt)}`).join("\n")}\n\nMove it anyway?`)) return; r = await send({ ...body, force: true }); if (!r) return; }
      finish(r, "New time saved."); }); };
  }
  return { open, cancel, edit };
})();
