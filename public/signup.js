// Google button, age questions and security check, shared by /login and /signup (server side: cloudflare/signup.ts).
const SignUp = (() => {
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const TURNSTILE = location.hostname === "satya-academy-staging.syysatya.workers.dev" ? "0x4AAAAAAHDLbvqGRyQOEoj3" : "0x4AAAAAAGeZriXCUv6AKfV8"; // the test site has its own security box
  const next = (() => { const n = new URLSearchParams(location.search).get("next") || ""; return /^\/(learn|quiz|tools)(?![\w-])[\w\-\/#?=&.%]*$/.test(n) ? n : ""; })();
  const done = (user) => { location.href = next || (user && user.web === false ? "/portal" : "/learn"); };
  const load = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.async = true; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const ageFields = () => {
    const y = new Date().getFullYear(), years = Array.from({ length: 90 }, (_, i) => y - i);
    return `<fieldset class="su-age"><legend>Date of birth</legend><div class="su-two">
      <label>Month<select name="birthMonth" required><option value="">Month</option>${MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join("")}</select></label>
      <label>Year<select name="birthYear" required><option value="">Year</option>${years.map((v) => `<option>${v}</option>`).join("")}</select></label></div></fieldset>
      <div data-parent hidden><label>Parent or guardian's email<input name="parentEmail" type="email" autocomplete="off" maxlength="200"></label>
        <p class="hint">You are under 18, so we will email them to approve your account. You can start learning now.</p></div>
      <label class="su-check"><input type="checkbox" name="agree" required><span>I agree to the <a href="/terms" target="_blank" rel="noopener">terms</a> and <a href="/privacy" target="_blank" rel="noopener">privacy policy</a>.</span></label>`;
  };
  // Shows the parent's email box only for someone who is under 18.
  const wireAge = (form) => form.addEventListener("change", () => {
    const y = Number(form.birthYear.value), m = Number(form.birthMonth.value), now = new Date();
    const age = y && m ? now.getFullYear() - y - (m > now.getMonth() ? 1 : 0) - (m === now.getMonth() + 1 ? 1 : 0) : 99;
    const ask = age >= 13 && age < 18; form.querySelector("[data-parent]").hidden = !ask; form.parentEmail.required = ask;
  });
  const ageOf = (f) => ({ birthYear: Number(f.birthYear.value), birthMonth: Number(f.birthMonth.value), parentEmail: f.parentEmail.value.trim(), agree: f.agree.checked });
  // Google's own button. box: where it goes. ask(person, send): shows the age questions to a new person.
  async function google(box, err, ask) {
    let id = ""; try { id = (await api("/api/signup/config")).googleClientId; } catch (e) { /* the email form still works */ }
    if (!id) return false;
    const send = async (credential, extra) => {
      err.textContent = "";
      const r = await api("/api/signup/google", { json: { credential, ...extra } });
      if (r.needDetails) return ask(r, (x) => send(credential, x));
      done(r.user);
    };
    try { await load("https://accounts.google.com/gsi/client"); } catch (e) { return false; }
    google_accounts().initialize({ client_id: id, callback: (r) => send(r.credential).catch((e) => { err.textContent = e.message; }) });
    box.hidden = false;
    google_accounts().renderButton(box, { type: "standard", theme: "outline", size: "large", text: "continue_with", shape: "pill", width: Math.max(200, Math.min(360, box.clientWidth - 20)) });
    return true;
  }
  // A new Google person: the only questions left are age and the terms. Replaces the page's form, on /login and /signup alike.
  function lastStep(main, p, send, filled) { // filled: age answers already given in the email form, kept
    main.innerHTML = `<h1>One last step</h1><div class="card"><p>Hello ${esc((p.name || "").split(" ")[0] || "there")}! You are making a free account with <b>${esc(p.email)}</b>.</p>
      <form id="gform" novalidate>${ageFields()}<button class="btn" type="submit">Start learning</button></form><p class="error" role="alert"></p></div>`;
    const f = main.querySelector("form"), err = main.querySelector(".error"), b = f.querySelector("[type=submit]"); wireAge(f); window.scrollTo(0, 0);
    if (filled) { for (const k of ["birthMonth", "birthYear"]) f[k].value = filled[k] || ""; f.parentEmail.value = filled.parentEmail; f.agree.checked = filled.agree; f.dispatchEvent(new Event("change")); }
    f.addEventListener("submit", async (e) => { e.preventDefault(); b.disabled = true; err.textContent = ""; try { await send(ageOf(f)); } catch (x) { err.textContent = x.message; b.disabled = false; } });
  }
  const google_accounts = () => window.google.accounts.id;
  // Cloudflare's security check. Returns { token(), reset() }.
  async function human(box) {
    try { if (!window.turnstile) await load("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"); } catch (e) { box.textContent = "The security check could not load. Please refresh the page."; return { token: () => "", reset() {} }; }
    let t = ""; const w = window.turnstile.render(box, { sitekey: TURNSTILE, callback: (x) => { t = x; }, "expired-callback": () => { t = ""; } });
    return { token: () => t, reset() { t = ""; window.turnstile.reset(w); } };
  }
  return { ageFields, wireAge, ageOf, google, human, done, next, lastStep };
})();
