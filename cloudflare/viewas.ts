// Admin "view as": the admin opens a teacher's or a student's dashboard to guide them or test, read-only.
//   POST /api/admin/viewas {kind:"teacher"|"student", id} | {exit:true}   GET /api/admin/viewas → {active, kind, id, name}
// A cookie (sa_viewas=t<id> | s<id>) marks it. It only takes effect for an admin session, and only on the viewed pages:
// teacher view on /teach, student view on every page except the admin dashboard (/teacher). There, all changes are refused.
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson } from "./platform";

type ViewAs = { kind: "t" | "s" | "p"; id: number };
const COOKIE = "sa_viewas";
export function viewAsCookie(request: Request): ViewAs | null {
  const m = (request.headers.get("Cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([tsp])(\\d{1,9})`));
  return m ? { kind: m[1] as "t" | "s" | "p", id: Number(m[2]) } : null;
}
const refPath = (request: Request) => { try { return new URL(request.headers.get("Referer") || "").pathname; } catch { return ""; } };
const onAdminPage = (request: Request) => /^\/teacher(\.html)?$/.test(refPath(request));
export const onTeachPage = (request: Request) => /^\/teach(\.html)?$/.test(refPath(request));
const onParentPage = (request: Request) => /^\/parent(\.html)?$/.test(refPath(request));
// Applies to this request? (never to admin routes or the admin dashboard page)
export function viewAsFor(request: Request, kind: "t" | "s" | "p"): number | null {
  const v = viewAsCookie(request);
  if (!v || v.kind !== kind) return null;
  const p = new URL(request.url).pathname;
  if (p.startsWith("/api/admin/") || (p.startsWith("/api/auth/") && p !== "/api/auth/me") || onAdminPage(request)) return null;
  if (kind === "t" && !onTeachPage(request)) return null;
  if (kind === "s" && onTeachPage(request)) return null; // the teacher dashboard (and its login) is always the admin's own
  if (kind === "p" && !onParentPage(request)) return null;
  return v.id;
}
// Read-only guard for the worker: refuse changes and live connections while viewing.
export function viewAsBlocked(request: Request): Response | null {
  const v = viewAsCookie(request);
  if (!v) return null;
  const p = new URL(request.url).pathname, write = !["GET", "HEAD", "OPTIONS"].includes(request.method);
  const live = (request.headers.get("Upgrade") || "").toLowerCase() === "websocket";
  if (!(write || live) || !p.startsWith("/api/") || p.startsWith("/api/admin/") || p.startsWith("/api/auth/") || onAdminPage(request)) return null;
  if (v.kind === "t" && !onTeachPage(request)) return null;
  if (v.kind === "p" && !onParentPage(request)) return null;
  return fail("View only: you are viewing someone else's dashboard. Exit view mode to make changes.", 403, "view_only");
}

export async function handleViewAs(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/api/admin/viewas") return null;
  const user = await currentUser(request, env);
  if (!user || user.role !== "admin") return fail("Admins only.", 403);
  if (request.method === "GET" && url.searchParams.get("list") === "parents") {
    const { results } = await env.DB.prepare(`SELECT p.id, p.username, p.display_name AS name,
        (SELECT GROUP_CONCAT(u.display_name, ', ') FROM parent_students ps JOIN users u ON u.id = ps.user_id WHERE ps.parent_id = p.id) AS children
      FROM parents p WHERE p.active = 1 ORDER BY p.display_name COLLATE NOCASE`).all();
    return json({ parents: results });
  }
  if (request.method === "GET") {
    const v = viewAsCookie(request);
    if (!v) return json({ active: false });
    const r = v.kind === "t" ? await env.DB.prepare("SELECT display_name AS name FROM teachers WHERE id = ?").bind(v.id).first<{ name: string }>()
      : v.kind === "p" ? await env.DB.prepare("SELECT display_name AS name FROM parents WHERE id = ?").bind(v.id).first<{ name: string }>()
      : await env.DB.prepare("SELECT display_name AS name FROM users WHERE id = ? AND role = 'student'").bind(v.id).first<{ name: string }>();
    return json({ active: !!r, kind: v.kind === "t" ? "teacher" : v.kind === "p" ? "parent" : "student", id: v.id, name: r?.name || "" });
  }
  if (request.method !== "POST") return fail("Not found.", 404);
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  const b = await readJson(request), clear = `${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
  if (b.exit === true) return json({ ok: true }, 200, { "Set-Cookie": clear });
  const id = int(b.id), kind = b.kind === "teacher" ? "t" : b.kind === "student" ? "s" : b.kind === "parent" ? "p" : "";
  if (!id || !kind) return fail("Choose a teacher or a student.");
  const ok = kind === "t" ? await env.DB.prepare("SELECT 1 AS ok FROM teachers WHERE id = ? AND user_id IS NULL").bind(id).first()
    : kind === "p" ? await env.DB.prepare("SELECT 1 AS ok FROM parents WHERE id = ?").bind(id).first()
    : await env.DB.prepare("SELECT 1 AS ok FROM users WHERE id = ? AND role = 'student'").bind(id).first();
  if (!ok) return fail("Not found.", 404);
  return json({ ok: true, open: kind === "t" ? "/teach" : kind === "p" ? "/parent" : "/portal" }, 200, { "Set-Cookie": `${COOKIE}=${kind}${id}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=7200` });
}
