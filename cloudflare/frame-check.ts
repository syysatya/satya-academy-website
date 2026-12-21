// Class board "Web page" tab: some sites (Khan Academy, Google search, banks…) forbid being shown inside another page.
// The browser can't tell us that (it just shows "refused to connect"), so the board asks here first and reads the site's headers.
import type { Env } from "./worker";
import { currentUser, fail, json } from "./platform";

export async function handleFrameCheck(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/api/frame-check") return null;
  if (!(await currentUser(request, env))) return fail("Please log in.", 401, "login_required");
  const target = url.searchParams.get("u") || "";
  let t: URL;
  try { t = new URL(target); } catch { return fail("Not a link.", 400); }
  if (t.protocol !== "https:" || /^(localhost|127\.|10\.|192\.168\.|169\.254\.)/i.test(t.hostname)) return fail("Use an https link.", 400);
  try {
    const r = await fetch(t.toString(), { method: "GET", redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (SatyaClassroom frame check)" }, signal: AbortSignal.timeout(6000) });
    try { await r.body?.cancel(); } catch {}
    const xfo = (r.headers.get("x-frame-options") || "").toLowerCase();
    const fa = ((r.headers.get("content-security-policy") || "").match(/frame-ancestors([^;]*)/i) || [])[1] || "";
    const faList = fa.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const blocked = /deny|sameorigin/.test(xfo) || (fa !== "" && !faList.includes("*") && !faList.some((s) => s.includes(url.hostname)));
    return json({ ok: true, blocked });
  } catch {
    return json({ ok: false, blocked: false }); // couldn't check: let the browser try
  }
}
