// Admin → Trial requests: ready messages for parents, and a short call script. Text only: nothing is saved or sent by the site.
// Words in [brackets] are filled in from the demo when they are known; the rest is for the admin to complete before sending.
const DemoMessages = (() => {
  const SIGN = "\n\nSatya\nSatya Academy";
  const NEW = [
    ["Follow up after a demo", `Hello [parent], thank you for letting us meet [student] in the [subject] demo class.

From the demo, I think the most useful place to start is [one topic to work on]. Regular classes now would give [student] steady time to work on it before [exam or end of term].

Would you like to start this month? If so, tell me which days and times suit you, and I will send the class options and fees. If you are still deciding, or the time isn't right, that is completely fine. I'm happy to answer any questions.`],
    ["Fees and trial pack", `Hello [parent], here are the details for [student]'s [subject] classes.

The fee is [fee] per one-hour class. This includes one-to-one teaching, homework, and a progress report every 10 classes.

Many families begin with a trial pack of 5 classes and then decide. Would [day 1] or [day 2] suit [student] better for the first class?`],
    ["Parent says: it's expensive", `Hello [parent], I understand, and thank you for telling me.

Is it the fee per class or the monthly total that is difficult? If it is the monthly total, we can start with one class a week and keep the focus on [one topic to work on]. That would be [fee] a week.

Would that work better for you?`],
    ["Parent says: others charge less", `Hello [parent], that is a fair question. Some tutors do charge less.

With us, [student] gets one-to-one teaching, homework that is checked, and a progress report every 10 classes, so you can see what is improving.

You are welcome to try a pack of 5 classes first and judge for yourself. Shall I send the details?`],
    ["Parent wants to discuss at home", `Hello [parent], of course, please take your time. Here is a short summary you can share at home.

Student: [student]
Subject: [subject]
Where to start: [one topic to work on]
Plan: [number] one-hour classes a week
Fee: [fee] per class

May I message you on [day] to hear what you decided?`],
    ["One last reminder", `Hello [parent], I am checking in once about [student]'s [subject] classes. If you would like to start, tell me a day and time that suits you and I will arrange it.

If now is not the right time, that is no problem, and I won't keep messaging. You are welcome to contact me whenever you need help.`]];
  const OLD = [
    ["Progress update", `Hello [parent], a quick update on [student].

[He/She/They] can now [one thing that improved]. Next we will work on [next topic].

To help at home, [one small thing to practise] for 10 minutes a day is enough. Is there anything from school you would like us to cover?`],
    ["Renew a package", `Hello [parent], [student] has [number] classes left in the current package.

[He/She/They] improved in [one thing that improved], and next we will work on [next topic]. To keep the same class times, shall I send the link to renew the same package?`],
    ["Payment reminder", `Hello [parent], a small reminder that the [month] invoice of [amount] is still open.

If you have already paid, please ignore this message or send me the reference number. If there is any difficulty, tell me and we can work it out.`],
    ["Ask for a Google review", `Hello [parent], it has been a pleasure teaching [student].

Many parents look at Google reviews before they choose a tutor, and we are just starting to collect ours. If you have two minutes, would you share your honest experience with Satya Academy here?

[Google review link]

A line or two is plenty, and there is no need to mention [student]'s name. If there is anything we could do better, please tell me here as well.`],
    ["Fee change", `Hello [parent], I want to tell you early about a change, so that you have time to plan.

From [date], the fee for [student]'s classes will be [new fee] per class instead of [old fee], because [reason]. Classes you have already paid for stay at the old fee.

If this is difficult for you, please tell me and we can talk about it.`]];
  const SCRIPT = `<ol style="margin:.4rem 0;padding-left:1.3rem">
      <li><b>Ask first, then listen.</b> “What worries you most about [subject] right now?”</li>
      <li><b>Say what you saw in the demo.</b> “She understands the ideas but loses marks in the algebra steps.”</li>
      <li><b>Give a simple plan.</b> “Two classes a week. We fix algebra first, then move with her school topics.”</li>
      <li><b>Say the fee, then stop talking.</b> “The fee is [fee] per one-hour class. That includes one-to-one teaching, homework, and a progress report every 10 classes.” No “only”, no “sorry”, no discount before they ask.</li>
      <li><b>Ask for a decision.</b> “Shall we start on Tuesday or Thursday?”</li></ol>
      <p style="margin:.4rem 0 0"><b>“Can you guarantee an A?”</b> “No honest teacher can. I can promise a clear plan and regular updates.”</p>`;
  const values = (t) => { const f = t.feedback || {}; return { parent: t.parentName, student: t.studentName && t.studentName !== "New student" ? t.studentName : "", subject: t.subject, "one topic to work on": String(f.weakAreas || "").trim().replace(/[.\s]+$/, "") }; };
  const fill = (text, t) => { const v = t ? values(t) : {}; return (text + SIGN).replace(/\[([^\]]+)\]/g, (all, k) => v[k] || all); };
  const left = (s) => [...new Set(s.match(/\[[^\]\n]+\]/g) || [])];
  // The chooser, message box and buttons. t: a demo request, or null for the general set (which also has current parents).
  function panel(el, t) {
    const opts = (a, from) => a.map(([n], i) => `<option value="${from + i}">${esc(n)}</option>`).join(""), all = [...NEW, ...OLD], phone = t ? String(t.phone || "").replace(/\D/g, "") : "";
    el.innerHTML = `<label>Message<select data-dm-pick>${t ? opts(NEW, 0) : `<optgroup label="New parents (after a demo)">${opts(NEW, 0)}</optgroup><optgroup label="Current parents">${opts(OLD, NEW.length)}</optgroup>`}</select></label>
      <label style="display:block;margin-top:.5rem">Text (you can change it)<textarea data-dm-text rows="12" style="width:100%"></textarea></label><p class="hint" data-dm-left role="status"></p>
      <div class="actions"><button class="btn small" type="button" data-dm-copy>Copy message</button>${t ? '<button class="btn small secondary" type="button" data-dm-wa>Open in WhatsApp</button>' : ""}</div>`;
    const q = (s) => el.querySelector(s), box = q("[data-dm-text]");
    const check = () => { const l = left(box.value); q("[data-dm-left]").textContent = l.length ? "Still to fill in: " + l.join(", ") : "Ready to send."; };
    const show = () => { box.value = fill(all[Number(q("[data-dm-pick]").value)][1], t); check(); };
    q("[data-dm-pick]").onchange = show; box.oninput = check; show();
    q("[data-dm-copy]").onclick = async () => { const n = left(box.value).length; try { await navigator.clipboard.writeText(box.value); toast(n ? "Copied. Fill in the [brackets] before you send it." : "Message copied."); } catch (e) { box.select(); toast("Press Ctrl + C to copy.", true); } };
    const wa = q("[data-dm-wa]"); if (wa) wa.onclick = () => { const l = left(box.value); if (l.length) { toast("Fill in first: " + l.join(", "), true); box.focus(); return; } window.open("https://wa.me/" + phone + "?text=" + encodeURIComponent(box.value), "_blank", "noopener"); };
  }
  // Drawn only when opened, so a long list of requests stays fast.
  function wire(root, find) {
    root.querySelectorAll("[data-dm]").forEach((d) => d.addEventListener("toggle", () => { const el = d.querySelector("[data-dm-body]"); if (d.open && !el.firstChild) panel(el, d.dataset.dm ? find(d.dataset.dm) : null); }));
  }
  const block = (id) => `<details data-dm="${id}" style="margin:.6rem 0 0"><summary style="cursor:pointer;font-weight:600">💬 Messages for this parent</summary><div data-dm-body style="margin-top:.5rem"></div></details>`;
  const top = () => `<div class="card"><details data-dm=""><summary style="cursor:pointer;font-weight:600">💬 Message templates for parents</summary><div data-dm-body style="margin-top:.5rem"></div></details>
    <details style="margin-top:.6rem"><summary style="cursor:pointer;font-weight:600">📞 Call script after a demo</summary>${SCRIPT}</details></div>`;
  return { wire, block, top, fill, left, NEW, OLD };
})();
