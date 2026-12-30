// Question bank rules shared by the teacher form and the spreadsheet import.
// Pure functions only (no database), so they are tested directly in tests/bank-rules.test.mjs.
// Spec: "Satya Academy Question Bank Specification" (Dec 2026).

export type Row = Record<string, unknown>;
import { parseAnswers } from "./numeric-answer";

export const TYPES = ["mcq", "frq", "numeric"] as const;            // numeric: the student types a number; choices holds the accepted answers
export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export const SOURCES = ["original", "claude-draft", "adapted"] as const;
export const STATUSES = ["draft", "reviewed", "live", "retired"] as const;
export const TAGS = ["graph", "table", "word-problem", "proof", "real-world", "multi-step", "mock"] as const;
export const MAX_IMPORT_ROWS = 500;

export interface RubricItem { points: number; criterion: string }
export interface BankQuestionInput {
  type: "mcq" | "frq" | "numeric"; difficulty: string; calculator: 0 | 1;
  stem: string; choices: string[]; correctIndex: number | null; explanation: string;
  rubric: RubricItem[]; maxPoints: number; estimatedMinutes: number;
  graph: string; tags: string; source: string; status: string; author: string; teacherNotes: string;
}
export interface SkillRef { course: string; unit: string; subtopic: string; skill: string; apTopic: string; learningObjective: string }

const str = (v: unknown, max: number): string =>
  (typeof v === "string" ? v : typeof v === "number" ? String(v) : "").trim().slice(0, max);
const lower = (v: unknown, max = 40) => str(v, max).toLowerCase();

// "1 | correct derivative" one per line (or separated by ";"), or the older "2: finds the limit | 1: justifies".
export function parseRubric(value: unknown): RubricItem[] | string {
  let items: RubricItem[] = [];
  if (Array.isArray(value)) {
    items = value.map((r) => ({ points: Number((r as Row)?.points), criterion: str((r as Row)?.criterion, 500) }));
  } else if (typeof value === "string" && value.trim()) {
    const s = value.trim();
    const parts = /[\n;]/.test(s) ? s.split(/\r?\n|;/) : /^\s*\d+\s*\|/.test(s) ? [s] : s.split("|");
    items = parts.map((part) => part.trim()).filter(Boolean).map((part) => {
      const m = part.match(/^(\d+)\s*[|:.)-]\s*([\s\S]+)$/);
      return m ? { points: Number(m[1]), criterion: m[2].trim().slice(0, 500) } : { points: 1, criterion: part.slice(0, 500) };
    });
  }
  if (!items.length) return "Free-response questions need at least one rubric line, such as “1 | correct derivative”.";
  if (items.length > 12) return "Use at most 12 rubric lines.";
  for (const r of items) {
    if (!Number.isInteger(r.points) || r.points < 1 || r.points > 20) return "Each rubric line must be worth 1 to 20 points.";
    if (!r.criterion) return "Each rubric line needs a description.";
  }
  return items;
}

function cleanTags(v: unknown): string | { error: string } {
  const list = str(v, 300).toLowerCase().split(/[,;]/).map((t) => t.trim()).filter(Boolean);
  const bad = list.filter((t) => !(TAGS as readonly string[]).includes(t));
  if (bad.length) return { error: `Unknown tag “${bad[0]}”. Use: ${TAGS.join(", ")}.` };
  return [...new Set(list)].join(", ");
}

function yesNo(v: unknown): 0 | 1 | null {
  if (v === true || v === 1) return 1;
  if (v === false || v === 0) return 0;
  const s = lower(v, 10);
  if (["yes", "y", "true", "1"].includes(s)) return 1;
  if (["no", "n", "false", "0", ""].includes(s)) return 0;
  return null;
}

// Checks one question (form or spreadsheet row). Returns the clean question, or a list of problems in plain words.
export function normalizeBankQuestion(b: Row, defaults: { status?: string; source?: string } = {}): BankQuestionInput | string[] {
  const errors: string[] = [];
  const typeRaw = lower(b.type, 20);
  const type = ["mcq", "multiple choice", "mc"].includes(typeRaw) ? "mcq" : ["frq", "free response", "fr", "written"].includes(typeRaw) ? "frq"
    : ["numeric", "number", "spr", "grid-in", "student-produced response"].includes(typeRaw) ? "numeric" : null;
  if (!type) errors.push("Type must be mcq, numeric or frq.");
  const difficulty = lower(b.difficulty, 10);
  if (!(DIFFICULTIES as readonly string[]).includes(difficulty)) errors.push("Difficulty must be easy, medium or hard.");
  const calculator = yesNo(b.calculator);
  if (calculator === null) errors.push("Calculator must be yes or no.");
  const stem = str(b.stem, 6000);
  if (!stem) errors.push("The question text (stem) is empty.");
  const explanation = str(b.explanation, 8000);
  const source = lower(b.source, 20) || defaults.source || "";
  if (!(SOURCES as readonly string[]).includes(source)) errors.push("Source must be original, claude-draft or adapted.");
  const status = lower(b.status, 20) || defaults.status || "";
  if (!(STATUSES as readonly string[]).includes(status)) errors.push("Status must be draft, reviewed, live or retired.");
  const tags = cleanTags(b.tags);
  if (typeof tags !== "string") errors.push(tags.error);
  let minutes = Number(str(b.estimatedMinutes ?? b.estimated_minutes, 4) || (type === "frq" ? 15 : 2));
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 60) { errors.push("Estimated minutes must be a whole number from 1 to 60."); minutes = 2; }
  const graph = str(b.graph, 500);

  let choices: string[] = [], correctIndex: number | null = null, rubric: RubricItem[] = [], maxPoints = 1;
  if (type === "mcq") {
    const raw = Array.isArray(b.choices) ? b.choices : [b.choice_a, b.choice_b, b.choice_c, b.choice_d, b.choice_e];
    choices = raw.map((c) => str(c, 1500).replace(/^'/, ""));
    while (choices.length && !choices[choices.length - 1]) choices.pop();
    if (choices.length < 4) errors.push("A multiple-choice question needs choices A to D.");
    else if (choices.length > 5) errors.push("Use at most 5 choices (A to E).");
    else if (choices.some((c) => !c)) errors.push("Fill the choices in order, with no empty one in the middle.");
    if (typeof b.correctIndex === "number") correctIndex = b.correctIndex;
    else { const a = str(b.correct, 3).toUpperCase(); if (/^[A-E]$/.test(a)) correctIndex = a.charCodeAt(0) - 65; }
    if (correctIndex === null || !Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= Math.max(choices.length, 1)) errors.push("Correct must be one of the choice letters (A, B, C, D or E).");
    if (!explanation) errors.push("Multiple-choice questions need an explanation (the worked solution).");
    if (new Set(choices.map(normalizeText)).size !== choices.length) errors.push("Two choices are the same.");
  } else if (type === "numeric") {
    const list = parseAnswers(b.answers ?? b.correct);
    if (!list) errors.push("A type-in question needs its answer as a number, such as 12, -3.5 or 7/2. Separate two accepted answers with |.");
    else choices = list;
    if (!explanation) errors.push("Type-in questions need an explanation (the worked solution).");
  } else if (type === "frq") {
    const r = parseRubric(b.rubric);
    if (typeof r === "string") errors.push(r); else rubric = r;
    const total = rubric.reduce((s, x) => s + x.points, 0);
    const given = str(b.maxPoints ?? b.max_points, 4);
    maxPoints = given ? Number(given) : total;
    if (!Number.isInteger(maxPoints) || maxPoints < 1 || maxPoints > 60) errors.push("Max points must be a whole number from 1 to 60.");
    else if (rubric.length && maxPoints !== total) errors.push(`Max points (${maxPoints}) must equal the rubric total (${total}).`);
  }
  if (errors.length) return errors;
  return {
    type: type as "mcq" | "frq" | "numeric", difficulty, calculator: calculator as 0 | 1, stem, choices, correctIndex, explanation,
    rubric, maxPoints, estimatedMinutes: minutes, graph, tags: tags as string, source, status,
    author: str(b.author, 80), teacherNotes: str(b.teacherNotes ?? b.teacher_notes, 2000),
  };
}

// Where a spreadsheet row belongs. Course, unit and skill are required; the rest optional.
export function normalizeSkillRef(b: Row): SkillRef | string[] {
  const ref = {
    course: str(b.course, 120), unit: str(b.unit, 160), subtopic: str(b.subtopic, 120), skill: str(b.skill, 200),
    apTopic: str(b.ap_topic ?? b.apTopic, 12).replace(/^'/, ""), learningObjective: str(b.learning_objective ?? b.learningObjective, 60),
  };
  const errors: string[] = [];
  if (!ref.course) errors.push("Course is empty.");
  if (!ref.unit) errors.push("Unit is empty.");
  if (!ref.skill) errors.push("Skill is empty.");
  if (ref.apTopic && !/^\d{1,2}\.\d{1,2}$/.test(ref.apTopic)) errors.push("AP topic must look like 1.6 or 2.13.");
  return errors.length ? errors : ref;
}

// Text used to spot near-identical questions: case, spacing, punctuation and maths spacing ignored.
export function normalizeText(s: string): string {
  return s.toLowerCase().replace(/\\(d|t)frac/g, "\\frac").replace(/\\displaystyle/g, "").replace(/[\s$.,;:!?'"`*_]+/g, "").slice(0, 2000);
}

// Did an edit change what a student was marked against? Then it must become a new version.
export function changesMeaning(before: { type: string; stem: string; choices: string; correct_index: number | null; rubric: string }, after: BankQuestionInput): boolean {
  return before.type !== after.type || before.stem !== after.stem || before.choices !== JSON.stringify(after.choices)
    || (before.correct_index ?? null) !== after.correctIndex || before.rubric !== JSON.stringify(after.rubric);
}

export const questionCode = (id: number) => "Q-" + String(id).padStart(6, "0");
export function coverageLevel(liveCount: number): "empty" | "thin" | "ok" | "full" {
  return liveCount === 0 ? "empty" : liveCount < 5 ? "thin" : liveCount < 20 ? "ok" : "full";
}
