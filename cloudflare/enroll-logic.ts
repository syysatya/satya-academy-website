// Student enrollment form: checks the parent's answers (no database here, so it is easy to test).
import { validPassword, validUsername } from "./platform";

export const ENROLL_TERMS_VERSION = "2026-12-17";
export const RELATIONS = ["Mother", "Father", "Guardian", "Self (adult student)"];

type Row = Record<string, unknown>;
const t = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const email = (v: unknown) => { const s = t(v, 200).toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : ""; };
const phone = (v: unknown) => { const s = t(v, 40); return s.replace(/\D/g, "").length >= 7 ? s : ""; };
const zone = (v: unknown) => { const s = t(v, 60); try { new Intl.DateTimeFormat("en", { timeZone: s }); return s; } catch { return ""; } };

export type EnrollAnswers = {
  course: string; packageId: number;
  student: { name: string; grade: string; school: string; curriculum: string; country: string; goal: string; currentScore: string; targetScore: string; testDate: string; email: string; phone: string; username: string };
  parent: { name: string; relation: string; email: string; phone: string; username: string };
  timeZone: string; preferredTimes: string; notes: string; heard: string;
  agreeTerms: boolean; recordingConsent: boolean; termsVersion: string;
};

// Returns the cleaned answers and the two passwords, or the first problem in plain words.
export function checkEnrollment(b: Row, offered: number[], course: string):
  { ok: true; answers: EnrollAnswers; studentPassword: string; parentPassword: string } | { ok: false; error: string } {
  const s = (b.student || {}) as Row, p = (b.parent || {}) as Row;
  const packageId = Number(b.packageId);
  const a: EnrollAnswers = {
    course, packageId,
    student: { name: t(s.name, 80), grade: t(s.grade, 40), school: t(s.school, 120), curriculum: t(s.curriculum, 80), country: t(s.country, 60), goal: t(s.goal, 500),
      currentScore: t(s.currentScore, 40), targetScore: t(s.targetScore, 40), testDate: t(s.testDate, 40), email: email(s.email), phone: t(s.phone, 40), username: t(s.username, 30).toLowerCase() },
    parent: { name: t(p.name, 80), relation: RELATIONS.includes(String(p.relation)) ? String(p.relation) : "", email: email(p.email), phone: phone(p.phone), username: t(p.username, 30).toLowerCase() },
    timeZone: zone(b.timeZone), preferredTimes: t(b.preferredTimes, 500), notes: t(b.notes, 1000), heard: t(b.heard, 120),
    agreeTerms: b.agreeTerms === true, recordingConsent: b.recordingConsent === true, termsVersion: ENROLL_TERMS_VERSION,
  };
  const sp = typeof s.password === "string" ? s.password : "", pp = typeof p.password === "string" ? p.password : "";
  if (!offered.includes(packageId)) return { ok: false, error: "Please choose a package." };
  if (!a.student.name) return { ok: false, error: "Please enter the student's name." };
  if (!a.student.grade) return { ok: false, error: "Please enter the student's grade or year." };
  if (!a.parent.name) return { ok: false, error: "Please enter the parent's or guardian's name." };
  if (!a.parent.relation) return { ok: false, error: "Please choose your relationship to the student." };
  if (!a.parent.email) return { ok: false, error: "Please enter a valid parent email address." };
  if (!a.parent.phone) return { ok: false, error: "Please enter a parent phone / WhatsApp number." };
  if (s.email && !a.student.email) return { ok: false, error: "The student's email address doesn't look right." };
  if (!a.timeZone) return { ok: false, error: "Please choose your time zone." };
  if (!a.preferredTimes) return { ok: false, error: "Please tell us the days and times that suit you." };
  if (!validUsername(a.student.username)) return { ok: false, error: "Student username: 3–30 characters, lowercase letters, numbers, dot, dash or underscore." };
  if (!validPassword(sp)) return { ok: false, error: "Student password: at least 8 characters." };
  if (!validUsername(a.parent.username)) return { ok: false, error: "Parent username: 3–30 characters, lowercase letters, numbers, dot, dash or underscore." };
  if (!validPassword(pp)) return { ok: false, error: "Parent password: at least 8 characters." };
  if (a.student.username === a.parent.username) return { ok: false, error: "The student and the parent need different usernames." };
  if (!a.agreeTerms) return { ok: false, error: "Please read and accept the enrollment terms." };
  if (!a.recordingConsent) return { ok: false, error: "Please give consent for class recording (needed for class notes and progress reports)." };
  return { ok: true, answers: a, studentPassword: sp, parentPassword: pp };
}

// A free username close to the one chosen (used only if someone took it between the form and the payment).
export function nextFreeName(base: string, taken: (u: string) => boolean): string {
  if (!taken(base)) return base;
  for (let i = 2; i < 1000; i++) { const u = `${base.slice(0, 26)}${i}`; if (!taken(u)) return u; }
  return `${base.slice(0, 20)}${Date.now().toString(36)}`;
}
