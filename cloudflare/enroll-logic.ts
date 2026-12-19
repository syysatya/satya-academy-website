// Student enrollment form: checks the parent's answers (no database here, so it is easy to test).
export const ENROLL_TERMS_VERSION = "2026-12-19";
export const RELATIONS = ["Mother", "Father", "Guardian", "Self (adult student)"];

type Row = Record<string, unknown>;
const t = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const email = (v: unknown) => { const s = t(v, 200).toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : ""; };
const phone = (v: unknown) => { const s = t(v, 40); return s.replace(/\D/g, "").length >= 7 ? s : ""; };
const zone = (v: unknown) => { const s = t(v, 60); try { new Intl.DateTimeFormat("en", { timeZone: s }); return s; } catch { return ""; } };

export type EnrollAnswers = {
  course: string;
  student: { name: string; grade: string; school: string; curriculum: string; country: string; email: string; currentScore: string; targetScore: string; testDate: string; goal: string };
  parent: { name: string; relation: string; email: string; phone: string };
  timeZone: string; preferredTimes: string; notes: string; heard: string;
  agreeTerms: boolean; recordingConsent: boolean; termsVersion: string;
};

// Returns the cleaned answers, or the first problem in plain words.
export function checkEnrollment(b: Row, course: string): { ok: true; answers: EnrollAnswers } | { ok: false; error: string } {
  const s = (b.student || {}) as Row, p = (b.parent || {}) as Row;
  const a: EnrollAnswers = {
    course,
    student: { name: t(s.name, 80), grade: t(s.grade, 40), school: t(s.school, 120), curriculum: t(s.curriculum, 80), country: t(s.country, 60), email: email(s.email),
      currentScore: t(s.currentScore, 40), targetScore: t(s.targetScore, 40), testDate: t(s.testDate, 40), goal: t(s.goal, 500) },
    parent: { name: t(p.name, 80), relation: RELATIONS.includes(String(p.relation)) ? String(p.relation) : "", email: email(p.email), phone: phone(p.phone) },
    timeZone: zone(b.timeZone), preferredTimes: t(b.preferredTimes, 500), notes: t(b.notes, 1000), heard: t(b.heard, 120),
    agreeTerms: b.agreeTerms === true, recordingConsent: b.recordingConsent === true, termsVersion: ENROLL_TERMS_VERSION,
  };
  if (!a.student.name) return { ok: false, error: "Please enter the student's name." };
  if (!a.student.grade) return { ok: false, error: "Please enter the student's grade or year." };
  if (s.email && !a.student.email) return { ok: false, error: "The student's email address doesn't look right." };
  if (!a.parent.name) return { ok: false, error: "Please enter the parent's or guardian's name." };
  if (!a.parent.relation) return { ok: false, error: "Please choose your relationship to the student." };
  if (!a.parent.email) return { ok: false, error: "Please enter a valid parent email address." };
  if (!a.parent.phone) return { ok: false, error: "Please enter a parent phone / WhatsApp number." };
  if (!a.timeZone) return { ok: false, error: "Please choose your time zone." };
  if (!a.preferredTimes) return { ok: false, error: "Please tell us the days and times that suit you." };
  if (!a.agreeTerms) return { ok: false, error: "Please read and accept the enrollment terms." };
  if (!a.recordingConsent) return { ok: false, error: "Please give consent for class recording (needed for class notes and progress reports)." };
  return { ok: true, answers: a };
}
