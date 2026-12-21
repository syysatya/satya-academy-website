// Class board "Web page" tab: some sites (Khan Academy, Google search, banks…) forbid being shown inside another page.
// The browser can't tell us that (it just shows "refused to connect"), so the board asks here first and reads the site's headers.
import type { Env } from "./worker";
import { currentUser, fail, json } from "./platform";

// Sites known to refuse being shown inside other pages. Checked first, because some (e.g. Khan Academy) also block our server's check.
const KNOWN_BLOCKED = /(^|\.)(khanacademy\.org|google\.com|youtube\.com|facebook\.com|instagram\.com|x\.com|twitter\.com|linkedin\.com|github\.com|stackoverflow\.com|chatgpt\.com|openai\.com|claude\.ai|quizlet\.com|chegg\.com|coursera\.org|udemy\.com|ixl\.com|collegeboard\.org|brilliant\.org|byjus\.com|wolframalpha\.com|mathway\.com|symbolab\.com|amazon\.com|reddit\.com|microsoft\.com|live\.com|office\.com)$/i;

export async function handleFrameCheck(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/api/frame-check") return null;
  if (!(await currentUser(request, env))) return fail("Please log in.", 401, "login_required");
  const target = url.searchParams.get("u") || "";
  let t: URL;
  try { t = new URL(target); } catch { return fail("Not a link.", 400); }
  if (t.protocol !== "https:" || /^(localhost|127\.|10\.|192\.168\.|169\.254\.)/i.test(t.hostname)) return fail("Use an https link.", 400);
  if (KNOWN_BLOCKED.test(t.hostname)) return json({ ok: true, blocked: true });
  try {
    const r = await fetch(t.toString(), { method: "GET", redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (SatyaClassroom frame check)" }, signal: AbortSignal.timeout(6000) });
    try { await r.body?.cancel(); } catch {}
    if (!r.ok) return json({ ok: false, blocked: false }); // the site refused our check (bot protection): unknown
    const xfo = (r.headers.get("x-frame-options") || "").toLowerCase();
    const fa = ((r.headers.get("content-security-policy") || "").match(/frame-ancestors([^;]*)/i) || [])[1] || "";
    const faList = fa.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const blocked = /deny|sameorigin/.test(xfo) || (fa !== "" && !faList.includes("*") && !faList.some((s) => s.includes(url.hostname)));
    return json({ ok: true, blocked });
  } catch {
    return json({ ok: false, blocked: false }); // couldn't check: let the browser try
  }
}

// Class board "Doc" tab: a Google Doc / Sheet / Slides file shared "Anyone with the link" is fetched as a PDF here
// (the browser can't, Google blocks cross-site downloads) so the board can lay it out as pages to write on, saved like a PDF upload.
export async function handleGdocPdf(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/api/gdoc-pdf") return null;
  if (!(await currentUser(request, env))) return fail("Please log in.", 401, "login_required");
  const m = (url.searchParams.get("u") || "").match(/^https:\/\/docs\.google\.com\/(?:[a-z]+\/)?(document|spreadsheets|presentation)\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]{20,100})/);
  if (!m) return fail("That is not a Google Docs, Sheets or Slides link.", 400);
  const [, kind, id] = m, base = `https://docs.google.com/${kind}/d/${id}`;
  const src = kind === "document" ? `${base}/export?format=pdf` : kind === "presentation" ? `${base}/export/pdf`
    : `${base}/export?format=pdf&portrait=false&fitw=true&gridlines=true&sheetnames=false&printtitle=false`;
  try {
    const r = await fetch(src, { redirect: "follow", signal: AbortSignal.timeout(25000) });
    if (!r.ok || !(r.headers.get("content-type") || "").includes("pdf")) { try { await r.body?.cancel(); } catch {}
      return fail("Google didn't share this file. In Google Docs press Share → General access → \"Anyone with the link\", then try again.", 403); }
    const len = +(r.headers.get("content-length") || 0);
    if (len > 40 * 1024 * 1024) { try { await r.body?.cancel(); } catch {} return fail("That file is over 40 MB as a PDF.", 413); }
    return new Response(r.body, { headers: { "content-type": "application/pdf", "cache-control": "no-store" } });
  } catch {
    return fail("Google took too long to send the file. Try again.", 504);
  }
}
