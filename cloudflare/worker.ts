// Satya Academy Worker foundation (not yet wired to production forms)
export interface Env {
  DB: D1Database;
  TURNSTILE_SECRET?: string;
  ADMIN_EMAIL?: string;
}
const ALLOWED_ORIGIN = "https://satyaacademy.org";
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});
function cors(request: Request, response: Response) {
  const origin = request.headers.get("Origin");
  const headers = new Headers(response.headers);
  if (origin === ALLOWED_ORIGIN || origin === "https://www.satyaacademy.org") {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
  }
  headers.set("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  return new Response(response.body, { status: response.status, headers });
}
function clean(value: unknown, max = 2000): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
async function verifyTurnstile(token: string, secret?: string): Promise<boolean> {
  if (!secret || !token) return false;
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST", body: form
  });
  if (!result.ok) return false;
  const data = await result.json() as { success?: boolean };
  return data.success === true;
}
function id() { return crypto.randomUUID(); }
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") return cors(request, new Response(null, { status: 204 }));
    const origin = request.headers.get("Origin");
    if (origin && origin !== ALLOWED_ORIGIN && origin !== "https://www.satyaacademy.org") {
      return cors(request, json({ error: "Origin not allowed." }, 403));
    }
    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/health" && request.method === "GET") {
        return cors(request, json({ status: "ok", service: "Satya Academy API", stage: "foundation" }));
      }
      if (url.pathname === "/api/trials" && request.method === "POST") {
        const body = await request.json() as Record<string, unknown>;
        if (clean(body["bot-field"]) || clean(body.honeypot)) return cors(request, json({ ok: true }));
        const parent = clean(body.parentName, 150), email = clean(body.email, 254),
          phone = clean(body.phone, 50), student = clean(body.studentName, 150),
          grade = clean(body.gradeLevel, 100), subject = clean(body.subject, 150);
        if (!parent || !email || !phone || !student || !grade || !subject ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || body.consent !== true) {
          return cors(request, json({ error: "Please complete the required fields and consent." }, 400));
        }
        if (!await verifyTurnstile(clean(body.turnstileToken, 2000), env.TURNSTILE_SECRET)) {
          return cors(request, json({ error: "Spam verification failed. Please try again." }, 400));
        }
        await env.DB.prepare(`INSERT INTO trial_requests
          (id,parent_name,email,phone,student_name,grade_level,subject,curriculum,preferred_datetime,timezone,goals,notes,consent)
          VALUES(?,?,?,?,?,?,?,?,?,?,?,?,1)`)
          .bind(id(),parent,email,phone,student,grade,subject,clean(body.curriculum,150),
            clean(body.preferredDateTime,200),clean(body.timezone,100),clean(body.goals,2000),
            clean(body.notes,2000)).run();
        return cors(request, json({ ok: true, message: "Trial request received. This is a request, not a confirmed appointment." }, 201));
      }
      if (url.pathname === "/api/feedback" && request.method === "POST") {
        const body = await request.json() as Record<string, unknown>;
        if (clean(body["feedback-bot-field"]) || clean(body.honeypot)) return cors(request, json({ ok: true }));
        const name=clean(body.name,150), course=clean(body.course,150), feedback=clean(body.feedback,4000);
        const role=clean(body.role,150), rating=Number(body.rating);
        if (!name || !course || !feedback || !Number.isInteger(rating) || rating < 1 || rating > 5) {
          return cors(request, json({ error: "Please complete the required fields." }, 400));
        }
        if (!await verifyTurnstile(clean(body.turnstileToken,2000), env.TURNSTILE_SECRET)) {
          return cors(request, json({ error: "Spam verification failed. Please try again." }, 400));
        }
        await env.DB.prepare(`INSERT INTO feedback_submissions
          (id,name,role,course,rating,feedback,publishing_consent)
          VALUES(?,?,?,?,?,?,?)`)
          .bind(id(),name,role,course,rating,feedback,body.publishingConsent===true ? 1 : 0).run();
        return cors(request, json({ ok: true, message: "Feedback received for review." }, 201));
      }
      // Admin endpoints intentionally not exposed until a verified authentication layer is added.
      if (url.pathname.startsWith("/api/admin")) return cors(request, json({ error: "Admin API is not enabled yet." }, 501));
      return cors(request, json({ error: "Not found." }, 404));
    } catch {
      return cors(request, json({ error: "Unexpected server error." }, 500));
    }
  }
};
