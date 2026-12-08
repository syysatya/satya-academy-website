// "Flag this question" for students: a small button on each question that opens a reason list and a short note.
// Sends to POST /api/flags (cloudflare/flags.ts). Uses api, esc, toast from app.js.
// Usage: put SAFlag.button("lesson" | "practice" | "quiz", questionId) in the question's header, then call SAFlag.wire(card).
window.SAFlag = (() => {
  const REASONS = [
    ["wrong-answer", "The marked answer is wrong"],
    ["mistake", "Mistake in the question or choices"],
    ["unclear", "The question is unclear"],
    ["explanation", "The explanation doesn't help"],
    ["display", "Maths or picture doesn't show properly"],
    ["other", "Something else"],
  ];
  const sent = {}; // context:id -> true, for this visit
  const key = (c, id) => c + ":" + id;

  function button(context, id) {
    const done = sent[key(context, id)];
    return `<button type="button" class="flagbtn${done ? " done" : ""}" data-flag="${esc(context)}:${Number(id)}" aria-expanded="false"
      title="Tell your teacher something is wrong with this question">⚑ ${done ? "Flagged" : "Flag"}</button>`;
  }

  function wire(root) {
    (root || document).querySelectorAll("[data-flag]").forEach((btn) => {
      if (btn.dataset.wired) return; btn.dataset.wired = "1";
      btn.addEventListener("click", () => toggle(btn));
    });
  }

  function toggle(btn) {
    const card = btn.closest(".qcard") || btn.parentElement;
    const open = card.querySelector(".flagpanel");
    if (open) { open.remove(); btn.setAttribute("aria-expanded", "false"); btn.focus(); return; }
    const [context, id] = btn.dataset.flag.split(":");
    const uid = "fl" + Math.random().toString(36).slice(2, 8);
    const panel = document.createElement("form");
    panel.className = "flagpanel";
    panel.innerHTML = `<fieldset><legend>What's wrong with this question?</legend>
      ${REASONS.map(([v, l], i) => `<label><input type="radio" name="${uid}" value="${v}" ${i === 0 ? "" : ""} required> ${l}</label>`).join("")}</fieldset>
      <label for="${uid}-note">A short note for your teacher <span class="muted">(optional)</span></label>
      <textarea id="${uid}-note" maxlength="500" rows="2" placeholder="e.g. I think the answer should be C because…"></textarea>
      <div class="actions"><button class="btn small" type="submit">Send</button><button class="btn secondary small" type="button" data-cancel>Cancel</button></div>`;
    const head = btn.closest(".qhead");
    (head || btn).insertAdjacentElement("afterend", panel);
    btn.setAttribute("aria-expanded", "true");
    panel.querySelector("input").focus();
    panel.querySelector("[data-cancel]").addEventListener("click", () => { panel.remove(); btn.setAttribute("aria-expanded", "false"); btn.focus(); });
    panel.addEventListener("submit", async (e) => {
      e.preventDefault();
      const reason = (panel.querySelector(`[name="${uid}"]:checked`) || {}).value;
      const note = panel.querySelector("textarea").value.trim();
      if (reason === "other" && !note) { toast("Please add a short note saying what is wrong.", true); panel.querySelector("textarea").focus(); return; }
      const send = panel.querySelector("[type=submit]"); send.disabled = true;
      try {
        const r = await api("/api/flags", { json: { context, questionId: Number(id), reason, note } });
        sent[key(context, id)] = true;
        btn.classList.add("done"); btn.innerHTML = "⚑ Flagged"; btn.setAttribute("aria-expanded", "false");
        panel.remove();
        toast(r.updated ? "Your note was updated. Thank you!" : "Thank you! Your teacher will check this question.");
      } catch (err) { toast(err.message, true); send.disabled = false; }
    });
  }

  return { button, wire };
})();
