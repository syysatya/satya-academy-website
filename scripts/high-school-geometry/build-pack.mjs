// Builds content/high-school-geometry/packs/unit-N.json (loaded with the button on the course page, cloudflare/course-packs.ts)
// from the lesson files N-name.md and N-name.quiz.json. Run: node scripts/high-school-geometry/build-pack.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const dir = "content/high-school-geometry/", D = { Low: "easy", Medium: "medium", High: "hard" };
const UNITS = [["Basics of Geometry", 1, 6], ["Parallel Lines", 7, 9], ["Triangles and Congruence", 10, 15], ["Quadrilaterals and Polygons", 16, 19], ["Geometric Transformations", 20, 24],
  ["Similarity", 25, 29], ["Right Triangles and Trigonometry", 30, 36], ["Circles", 37, 44], ["Area", 45, 48], ["Surface Area and Volume", 49, 55]]; // name, first and last lesson number
// Topic names from the course outline, by lesson number: loading renames them to the lesson title, so a topic is never listed twice.
const WAS = ["Points, Lines, and Planes", "Angles", "Angle Pairs", "Geometric Constructions", "Logic and Reasoning", "Geometric Proofs", "Parallel Lines and Transversals", "Proving Special Angle Pairs", "Proving Lines Parallel",
  "Types of Triangles", "Interior and Exterior Angles", "Side-Side-Side Congruence", "Angle-Side-Angle Congruence", "Triangle Bisectors", "Triangle Inequalities",
  "Parallelograms", "Rhombuses, Rectangles, and Squares", "Trapezoids and Kites", "Angle Measures in Polygons",
  "Reflections", "Translations", "Rotations", "Compositions of Transformations", "Congruence Through Transformations",
  "Ratio and Proportion", "Dilations", "Similar Figures", "Similar Triangles", "Proportions in Triangles",
  "Slope and Linear Equations", "The Pythagorean Theorem", "Midpoint and Distance Formulas", "Coordinate Triangle Proofs", "Coordinate Quadrilateral Proofs", "Trigonometric Ratios", "Laws of Sines",
  "Circle Fundamentals", "Central Angles and Arcs", "Radians", "Arcs and Chords", "Inscribed Angles", "Tangents", "Secants", "Equations of Circles",
  "Areas of Parallelograms", "Areas of Other Polygons", "Areas of Circles and Sectors", "Areas of Composite Figures",
  "Surface Areas of Prisms and Cylinders", "Surface Areas of Pyramids and Cones", "Volumes of Prisms and Cylinders", "Volumes of Pyramids and Cones", "Surface Area and Volume of Spheres", "Volumes of Composite Figures", "Solids of Revolution"];
export function build() {
  const files = readdirSync(dir).filter((f) => f.endsWith(".md")).sort((a, b) => parseInt(a) - parseInt(b));
  return UNITS.map(([name, from, to]) => ({ course: "High School Geometry", name, create: true, topics: files.filter((f) => parseInt(f) >= from && parseInt(f) <= to).map((f) => {
    const q = JSON.parse(readFileSync(dir + f.replace(".md", ".quiz.json"), "utf8"));
    return { lesson: q.title, was: WAS[parseInt(f) - 1], position: parseInt(f), objectives: q.objectives.join("\n"), focus: readFileSync(dir + f, "utf8"), frqs: [],
      questions: q.questions.map((x) => { const m = x.stem.match(/^\*\*(\w+)\*\* · ([\s\S]*)$/); return { difficulty: D[m[1]], stem: m[2], choices: x.choices, correctIndex: x.correctIndex, explanation: x.explanation }; }) };
  }) }));
}
if (process.argv[1]?.endsWith("build-pack.mjs")) build().forEach((p, i) => writeFileSync(`${dir}packs/unit-${i + 1}.json`, JSON.stringify(p, null, 1) + "\n"));
