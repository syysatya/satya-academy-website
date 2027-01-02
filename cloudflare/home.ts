// GET /api/home: which dashboards the person using this browser is logged in to, the main one first. For the way back from Math Tools, the quiz builder
//   and the main site (public/dash-nav.js) and for the login page. Students and admin, teachers and parents each have their own login cookie.
import type { Env } from "./worker";
import { currentUser, json } from "./platform";
import { currentTeacher } from "./teachers";
import { currentParent } from "./billing";

export async function handleHome(request: Request, env: Env): Promise<Response | null> {
  if (request.method !== "GET" || new URL(request.url).pathname !== "/api/home") return null;
  const cookie = request.headers.get("Cookie") || "", has = (name: string) => new RegExp(`(?:^|;\\s*)${name}=[a-f0-9]{64}`).test(cookie);
  const [user, teacher, parent] = await Promise.all([has("sa_session") ? currentUser(request, env) : null, has("sa_teacher") ? currentTeacher(request, env) : null, has("sa_parent") ? currentParent(request, env) : null]);
  const homes: string[] = [];
  if (user) homes.push(...(user.role === "admin" ? ["/teacher", "/teach"] : user.web === 1 ? ["/learn"] : ["/portal", "/learn"]));
  if (teacher && !homes.includes("/teach")) homes.push("/teach");
  if (parent) homes.push("/parent");
  return json({ homes });
}
