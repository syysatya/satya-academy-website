// Builds content/high-school-geometry/packs/unit-N.json (loaded with the button on the course page, cloudflare/course-packs.ts)
// from the lesson files N-name.md and N-name.quiz.json. Run: node scripts/high-school-geometry/build-pack.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const dir = "content/high-school-geometry/", D = { Low: "easy", Medium: "medium", High: "hard" };
const UNITS = [["Basics of Geometry", 1, 6]]; // name, first and last lesson number
export function build() {
  const files = readdirSync(dir).filter((f) => f.endsWith(".md")).sort((a, b) => parseInt(a) - parseInt(b));
  return UNITS.map(([name, from, to]) => ({ course: "High School Geometry", name, create: true, topics: files.filter((f) => parseInt(f) >= from && parseInt(f) <= to).map((f) => {
    const q = JSON.parse(readFileSync(dir + f.replace(".md", ".quiz.json"), "utf8"));
    return { lesson: q.title, position: parseInt(f), objectives: q.objectives.join("\n"), focus: readFileSync(dir + f, "utf8"), frqs: [],
      questions: q.questions.map((x) => { const m = x.stem.match(/^\*\*(\w+)\*\* · ([\s\S]*)$/); return { difficulty: D[m[1]], stem: m[2], choices: x.choices, correctIndex: x.correctIndex, explanation: x.explanation }; }) };
  }) }));
}
if (process.argv[1]?.endsWith("build-pack.mjs")) build().forEach((p, i) => writeFileSync(`${dir}packs/unit-${i + 1}.json`, JSON.stringify(p, null, 1) + "\n"));
