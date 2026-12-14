// Chat screen shared by the student portal and the teaching page. Needs api() and esc() from app.js.
// openChat(el, { all }) shows the chat list and one conversation; it checks for new messages every 15 s while open.
(function () {
  let timer = null;
  const css = `.chatw{display:grid;grid-template-columns:minmax(200px,260px) 1fr;gap:1rem;min-height:60vh}
  .chatl{display:flex;flex-direction:column;gap:.3rem}.chatl button{all:unset;cursor:pointer;padding:.6rem .7rem;border-radius:12px;display:flex;gap:.5rem;align-items:center}
  .chatl button:hover,.chatl button[aria-current]{background:var(--surface-2,rgba(127,140,170,.14))}.chatl small{display:block;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px}
  .chatm{display:flex;flex-direction:column;border-radius:16px;border:1px solid var(--line,rgba(127,140,170,.25));overflow:hidden}
  .chatm .msgs{flex:1;overflow:auto;padding:1rem;display:flex;flex-direction:column;gap:.45rem;max-height:60vh}
  .chatm .b{max-width:75%;padding:.5rem .75rem;border-radius:14px;white-space:pre-wrap;word-break:break-word;background:var(--surface-2,rgba(127,140,170,.14))}
  .chatm .b.me{align-self:flex-end;background:var(--primary,#2f6fe0);color:#fff}.chatm .t{font-size:.7rem;opacity:.6;margin-top:.15rem}
  .chatm form{display:flex;gap:.5rem;padding:.6rem;border-top:1px solid var(--line,rgba(127,140,170,.25))}.chatm textarea{flex:1;resize:none;min-height:2.4rem}
  .chatbadge{background:#e5484d;color:#fff;border-radius:999px;font-size:.7rem;padding:0 .4rem;margin-left:auto}
  @media(max-width:700px){.chatw{grid-template-columns:1fr}}`;
  const when = (a) => { const d = new Date(a); return d.toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); };

  window.openChat = async function (el, opts = {}) {
    clearInterval(timer);
    if (!document.getElementById("chatcss")) { const st = document.createElement("style"); st.id = "chatcss"; st.textContent = css; document.head.appendChild(st); }
    el.innerHTML = '<p class="muted">Loading…</p>';
    let d; try { d = await apiCached("/api/chat/threads" + (opts.all ? "?all=1" : ""), 20000); } catch (e) { el.innerHTML = `<div class="card empty"><p>${esc(e.message)}</p></div>`; return; }
    const other = (x) => (d.me === "student" ? x.teacher : opts.all ? `${x.student} · ${x.teacher}` : x.student);
    const head = `<div class="sectionhead"><h1 style="margin:0">${opts.all ? "All chats" : "Chat"}</h1>${d.isAdmin ? `<a href="${opts.all ? "#/chat" : "#/chat/all"}">${opts.all ? "My chats" : "All chats (view only) →"}</a>` : ""}</div>
      ${opts.all ? '<p class="muted">Every student–teacher chat, for safety. You can read them but not write in them.</p>' : ""}`;
    if (!d.threads.length) { el.innerHTML = head + `<div class="card empty"><h3>No chats yet</h3><p>${d.me === "student" ? "Your teacher appears here once your classes are set up." : "Your students appear here."}</p></div>`; return; }
    el.innerHTML = head + `<div class="chatw"><div class="card chatl" role="list">${d.threads.map((x, i) => `<button type="button" data-i="${i}"><span style="min-width:0"><strong>${esc(other(x))}</strong><small>${x.last ? esc(x.last) : "No messages yet"}</small></span>${x.unread ? `<span class="chatbadge">${x.unread}</span>` : ""}</button>`).join("")}</div><div class="chatm card" id="chatm"></div></div>`;
    const open = async (x, btn) => {
      clearInterval(timer);
      el.querySelectorAll(".chatl button").forEach((b) => b.toggleAttribute("aria-current", b === btn));
      const badge = btn.querySelector(".chatbadge"); if (badge) badge.remove();
      const box = el.querySelector("#chatm"); let last = 0;
      box.innerHTML = `<div class="msgs" aria-live="polite"></div><form ${opts.all ? "hidden" : ""}><textarea rows="1" maxlength="2000" placeholder="Write a message…" aria-label="Message"></textarea><button class="btn" type="submit">Send</button></form>`;
      const msgs = box.querySelector(".msgs"), f = box.querySelector("form"), ta = f.querySelector("textarea");
      const pull = async () => {
        if (!document.body.contains(box)) { clearInterval(timer); return; }
        const r = await api(`/api/chat/messages?s=${x.s}&t=${x.t}&after=${last}`).catch(() => null); if (!r) return;
        if (!r.canSend) f.hidden = true;
        if (!r.messages.length) { if (!last) msgs.innerHTML = '<p class="muted" style="margin:auto">Say hello 👋</p>'; return; }
        if (!last) msgs.innerHTML = "";
        r.messages.forEach((m) => { const mine = !opts.all && m.from === d.me; msgs.insertAdjacentHTML("beforeend", `<div class="b ${mine ? "me" : ""}">${esc(m.body)}<div class="t">${opts.all ? (m.from === "student" ? esc(x.student) : esc(x.teacher)) + " · " : ""}${when(m.at)}</div></div>`); last = m.id; });
        msgs.scrollTop = msgs.scrollHeight;
      };
      f.addEventListener("submit", async (e) => { e.preventDefault(); const body = ta.value.trim(); if (!body) return;
        ta.value = ""; try { await api("/api/chat/messages", { json: { s: x.s, t: x.t, body } }); await pull(); } catch (err) { ta.value = body; alert(err.message); } });
      ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } });
      await pull(); timer = setInterval(pull, 15000);
    };
    el.querySelectorAll(".chatl button").forEach((b) => b.addEventListener("click", () => open(d.threads[Number(b.dataset.i)], b)));
    el.querySelector(".chatl button").click();
  };
  // Unread count for a nav badge.
  window.chatUnread = async function (all) { try { const d = await api("/api/chat/threads"); return d.threads.reduce((a, x) => a + (x.unread || 0), 0); } catch (e) { return 0; } };
})();
