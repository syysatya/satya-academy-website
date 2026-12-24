// The message sent to a student or parent for an upcoming class. Used by the teacher dashboard (Copy student link)
// and Admin → Sessions. The day and time are always in the student's time zone:
//   Upcoming class: SA Asha G5 Math
//   Monday, 21 December · 7:00 – 8:00pm
//   Time zone: Central Time - Chicago
//   Please log in and open the class a few minutes before it starts:
//   https://satyaacademy.org/class/123
(function (root) {
  const ABBR = { EST: "America/New_York", EDT: "America/New_York", ET: "America/New_York", CST: "America/Chicago", CDT: "America/Chicago", CT: "America/Chicago",
    MST: "America/Denver", MDT: "America/Denver", MT: "America/Denver", PST: "America/Los_Angeles", PDT: "America/Los_Angeles", PT: "America/Los_Angeles",
    AKST: "America/Anchorage", HST: "Pacific/Honolulu", GMT: "Europe/London", BST: "Europe/London", UK: "Europe/London", AEST: "Australia/Sydney",
    AEDT: "Australia/Sydney", SGT: "Asia/Singapore", GST: "Asia/Dubai", IST: "Asia/Kolkata" };
  const COMMON = ["America/New_York", "America/Chicago", "America/Denver", "America/Phoenix", "America/Los_Angeles", "America/Anchorage", "Pacific/Honolulu",
    "America/Toronto", "Europe/London", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore", "Australia/Sydney"];
  const valid = (tz) => { try { return !!tz && !!new Intl.DateTimeFormat("en-US", { timeZone: tz }); } catch (e) { return false; } };
  const fix = (tz) => (tz === "Asia/Calcutta" ? "Asia/Kolkata" : tz);
  // From the class name first ("… 6 PM CST"), since that is what the student goes by, then the zone the student's portal reported. "" = not known.
  function zoneOf(names, studentTz) {
    const m = /\b(EST|EDT|ET|CST|CDT|CT|MST|MDT|MT|PST|PDT|PT|AKST|HST|GMT|BST|UK|AEST|AEDT|SGT|GST|IST)\b/.exec(names || "");
    return m ? ABBR[m[1]] : valid(studentTz) ? fix(studentTz) : "";
  }
  function zoneLabel(tz, at) {
    const name = (style) => new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: style }).formatToParts(at || new Date()).find((x) => x.type === "timeZoneName").value;
    let n; try { n = name("longGeneric"); } catch (e) { n = name("long"); }
    return `${n} - ${fix(tz).split("/").pop().replace(/_/g, " ")}`;
  }
  const cleanName = (s) => String(s || "Class").replace(/[_-]?\s*satya academy\s*$/i, "").replace(/_/g, " ").trim() || "Class";
  // c: { name, startAt, endAt, url, noLogin }
  function text(c, tz) {
    const part = (iso, o) => Object.fromEntries(new Intl.DateTimeFormat("en-US", Object.assign({ timeZone: tz }, o)).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
    const d = part(c.startAt, { weekday: "long", day: "numeric", month: "long" }), o = { hour: "numeric", minute: "2-digit", hour12: true };
    const a = part(c.startAt, o), b = part(c.endAt, o), ap = (x) => x.dayPeriod.toLowerCase();
    return [`Upcoming class: ${cleanName(c.name)}`,
      `${d.weekday}, ${d.day} ${d.month} · ${a.hour}:${a.minute}${ap(a) === ap(b) ? "" : ap(a)} – ${b.hour}:${b.minute}${ap(b)}`,
      `Time zone: ${zoneLabel(tz, new Date(c.startAt))}`,
      `Please ${c.noLogin ? "" : "log in and "}open the class a few minutes before it starts:`, c.url].join("\n");
  }
  // A small window with the message: check or change the student's time zone, then copy or send. c also has { names, studentTz, key, phone }.
  // c.who = "teacher" makes the same window for the class teacher (studentTz is then the teacher's zone).
  function open(c) {
    const who = c.who || "student";
    const store = "sa-share-tz:" + c.key; let saved = ""; try { saved = localStorage.getItem(store) || ""; } catch (e) { /* storage off */ }
    let tz = valid(saved) ? saved : zoneOf(c.names, c.studentTz);
    let all = []; try { all = Intl.supportedValuesOf("timeZone").map(fix); } catch (e) { /* older browser: common zones only */ }
    const list = [...new Set([tz, ...COMMON].filter(Boolean))], more = all.filter((z) => !list.includes(z)), opt = (z, l) => `<option value="${z}">${l}</option>`;
    const dlg = document.createElement("dialog"); dlg.className = "card"; dlg.style.cssText = "max-width:520px;width:calc(100vw - 2rem);margin:auto"; dlg.setAttribute("aria-label", "Share class with the " + who);
    dlg.innerHTML = `<h2 style="margin-top:0">Share class with the ${who}</h2>
      <label>${who === "teacher" ? "Teacher" : "Student"}'s time zone <select data-z>${tz ? "" : opt("", `Choose the ${who}'s time zone`)}${list.map((z) => opt(z, zoneLabel(z))).join("")}${more.length ? `<optgroup label="More">${more.map((z) => opt(z, z.replace(/_/g, " "))).join("")}</optgroup>` : ""}</select></label>
      <p class="muted" data-w style="margin:.4rem 0;font-size:.88rem"></p>
      <textarea rows="7" style="width:100%" readonly aria-label="Message"></textarea>
      <div class="actions"><button class="btn" type="button" data-c>Copy message</button><a class="btn secondary" data-wa target="_blank" rel="noopener">WhatsApp</a><button class="btn secondary" type="button" data-x>Close</button></div>`;
    const q = (s) => dlg.querySelector(s), z = q("[data-z]"), ta = q("textarea"); z.value = tz;
    const draw = () => {
      ta.value = tz ? text(c, tz) : ""; q("[data-c]").disabled = !tz; q("[data-wa]").hidden = !tz;
      if (tz) q("[data-wa]").href = `https://wa.me/${String(c.phone || "").replace(/[^\d]/g, "")}?text=${encodeURIComponent(ta.value)}`;
      q("[data-w]").textContent = tz ? `Check the time zone. If you change it, this browser remembers it for this ${who}.` : `This ${who}'s time zone is not known yet. Choose it to make the message.`;
    };
    z.onchange = () => { tz = z.value; if (tz) try { localStorage.setItem(store, tz); } catch (e) { /* storage off */ } draw(); };
    q("[data-c]").onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(() => { root.toast("Copied. Paste it in WhatsApp or email."); dlg.close(); }, () => { ta.focus(); ta.select(); });
    q("[data-x]").onclick = () => dlg.close(); dlg.addEventListener("close", () => dlg.remove());
    draw(); document.body.appendChild(dlg); dlg.showModal();
  }
  root.ClassShare = { ABBR, zoneOf, zoneLabel, text, open };
})(typeof window !== "undefined" ? window : globalThis);
