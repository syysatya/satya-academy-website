// Email alerts sent through Cloudflare Email Service (the EMAIL binding in wrangler.jsonc).
// Teacher alerts go to satya@satyaacademy.org, a verified address, so they are free on the Workers Free plan.
// Confirmation emails to parents only work on Workers Paid, so they stay off until PARENT_EMAILS is "on".
// Sending never blocks or breaks a request: a failure is only written to the Worker logs.
import type { Env } from "./worker";

const FROM = { email: "noreply@satyaacademy.org", name: "Satya Academy" };
const TEACHER = "satya@satyaacademy.org";
const SITE = "https://satyaacademy.org";

export function istTime(iso: string): string {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return iso;
  return d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) + " IST";
}

async function send(env: Env, to: string, subject: string, text: string, replyTo?: string): Promise<void> {
  if (!env.EMAIL) return; // binding not configured
  try {
    await env.EMAIL.send({ to, from: FROM, subject, text, ...(replyTo ? { replyTo } : {}) });
  } catch (e) {
    const code = (e as { code?: string }).code || "";
    console.error("Email not sent", code, String(e).slice(0, 300));
  }
}

export function payrollEmail(env: Env, to: string, teacher: string, month: string, total: number, currency: string, payslipUrl: string): Promise<void> {
  const [year, mm] = month.split("-").map(Number);
  const period = new Date(year, mm - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const amount = new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency }).format(total);
  return send(env, to, `Satya Academy payslip – ${period}`, `Hello ${teacher},\n\nYour ${period} teaching payment has been marked as paid.\nAmount: ${amount}\n\nView and print your payslip: ${payslipUrl}\n\nThank you for teaching with Satya Academy.`);
}

export function teacherAlert(env: Env, subject: string, lines: string[], replyTo?: string): Promise<void> {
  return send(env, TEACHER, subject, lines.filter(Boolean).join("\n") + "\n\n— Satya Academy website", replyTo);
}

export function parentEmail(env: Env, to: string, subject: string, text: string): Promise<void> {
  if (env.PARENT_EMAILS !== "on") return Promise.resolve();
  return send(env, to, subject, text, TEACHER);
}

export { SITE };
