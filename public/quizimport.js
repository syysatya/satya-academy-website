// Bulk quiz import: reads multiple-choice questions written as plain text (for example by ChatGPT).
// Format (forgiving: numbering, bold, "A." / "A)" / "(a)", and "Answer: B" or a * after the right choice all work):
//   Topic: 1.2 Defining Limits            <- only needed when importing for several topics at once
//   Q1. Question text (maths in $...$ or \( \))
//   A) choice
//   B) choice *                           <- * marks the correct answer, or use an Answer line
//   C) choice
//   D) choice
//   Answer: B
//   Explanation: why B is right (can run over several lines)
(function () {
  const clean = (l) => l.replace(/^\s*#{1,6}\s+/, "").replace(/^\*\*(.*?)\*\*\s*$/, "$1").replace(/^\*\*([^*]+)\*\*\s*/, "$1 ").trim();
  const TOPIC = /^topic\s*[:\-–]\s*(.+)$/i;
  const QUESTION = /^(?:q(?:uestion)?\s*\d*\s*[:.)\-–]|\d{1,3}\s*[.)]\s|question\s+\d+\s*$)\s*(.*)$/i;
  const CHOICE = /^\(?([A-Ea-e])\s*[).:]\s+(.*)$/;
  const ANSWER = /^(?:correct\s+)?(?:answer|ans)\s*[:\-–]\s*\(?([A-Ea-e])\b\)?/i;
  const EXPLAIN = /^(?:explanation|solution|reason|why)\s*[:\-–]\s*(.*)$/i;
  const MARK = /\s*(?:\*|✓|✔|\(correct\)|\[correct\]|←\s*correct|<-\s*correct)\s*$/i;

  window.parseQuizText = function (text) {
    const groups = []; let g = null, q = null, mode = "", started = 0;
    const newGroup = (title) => { g = { title, questions: [], errors: [] }; groups.push(g); started = 0; };
    const finish = () => {
      if (!q) return;
      const label = `Question ${q.n}${g.title ? ` (${g.title})` : ""}`;
      q.stem = q.stem.trim(); q.explanation = q.explanation.trim();
      if (q.answer !== null) q.correctIndex = q.answer;
      if (!q.stem) g.errors.push(`${label}: the question text is missing.`);
      else if (q.choices.length < 2) g.errors.push(`${label}: needs at least two choices (A, B, …).`);
      else if (q.correctIndex === null || q.correctIndex >= q.choices.length) g.errors.push(`${label}: no correct answer. Add "Answer: B" or put * after the right choice.`);
      else g.questions.push({ stem: q.stem, choices: q.choices, correctIndex: q.correctIndex, explanation: q.explanation });
      q = null; mode = "";
    };
    const L = String(text || "").replace(/\r/g, "").split("\n").map(clean);
    // Does a choice line (A, B, …) come soon after line i, before the next answer/explanation/question?
    const choicesFollow = (i) => { for (let j = i + 1; j < Math.min(L.length, i + 8); j++) { if (!L[j]) continue; if (CHOICE.test(L[j])) return true; if (ANSWER.test(L[j]) || EXPLAIN.test(L[j]) || QUESTION.test(L[j]) || TOPIC.test(L[j])) return false; } return false; };
    L.forEach((line, i) => {
      let m;
      if (!line || /^[-*_]{3,}$/.test(line)) { if (mode === "explanation" && q) q.explanation += "\n"; return; }
      if ((m = line.match(TOPIC))) { finish(); newGroup(m[1].replace(/\*\*/g, "").trim()); return; }
      if (!g) newGroup("");
      if ((m = line.match(ANSWER)) && q) { q.answer = m[1].toUpperCase().charCodeAt(0) - 65; mode = "answer"; return; }
      if ((m = line.match(EXPLAIN)) && q) { q.explanation += m[1]; mode = "explanation"; return; }
      if ((m = line.match(CHOICE)) && q && mode !== "explanation" && (mode === "choices" || mode === "stem")) {
        let t = m[2].trim(); const marked = MARK.test(t);
        t = t.replace(MARK, "").trim();
        if (marked) q.correctIndex = q.choices.length;
        q.choices.push(t); mode = "choices"; return;
      }
      // A bare "3." inside an explanation is a worked step, unless it is the next question's number.
      const bare = /^\d{1,3}\s*[.)]\s/.test(line), stepInExplanation = bare && q && mode === "explanation" && !choicesFollow(i);
      if (!stepInExplanation && (m = line.match(QUESTION)) && (!q || mode !== "stem" || q.stem)) { finish(); started++; q = { n: started, stem: m[1], choices: [], correctIndex: null, answer: null, explanation: "" }; mode = "stem"; return; }
      if (!q) { if (mode !== "skip") g.errors.push(`Ignored a line before the first question: "${line.slice(0, 60)}"`); return; }
      if (mode === "stem") q.stem += (q.stem ? "\n" : "") + line;
      else if (mode === "explanation") q.explanation += (q.explanation && !q.explanation.endsWith("\n") ? "\n" : "") + line;
      else if (mode === "choices" && q.choices.length) q.choices[q.choices.length - 1] += " " + line;
    });
    finish();
    return groups.filter((x) => x.questions.length || x.errors.length || x.title);
  };

  // A prompt to paste into ChatGPT. topics: [{ title, objectives }]
  window.quizPrompt = function ({ course, topics, count, level }) {
    const many = topics.length > 1;
    return `You are an experienced maths teacher writing a quiz for ${course ? `the course "${course}"` : "my students"}${level ? ` (${level})` : ""}.

Write ${count} multiple-choice questions ${many ? "for EACH of these topics" : `for the topic "${topics[0].title}"`}.
${topics.map((t) => `${many ? `- ${t.title}` : ""}${t.objectives ? `${many ? "\n  " : ""}Learning objectives: ${t.objectives.replace(/\n+/g, "; ")}` : (/^(chapter|lesson|topic|unit|part)\s*\d+$/i.test(t.title.trim()) ? `${many ? "\n  " : ""}Covers: <write what this topic teaches>` : "")}`).filter(Boolean).join("\n")}

Rules:
- Exactly 4 choices (A-D) per question, one correct answer. Make the wrong choices common student mistakes.
- Mix easy, medium and harder questions. Vary the position of the correct answer.
- Write ALL maths in LaTeX between single dollar signs, e.g. $\\frac{x^2-1}{x-1}$ or $90^\\circ$.
- Give a short worked explanation for every question.
- Use exactly the plain-text format below, with no extra commentary before or after. Put it in one code block so I can copy it.

Format:
${many ? "Topic: <exact topic title from the list>\n" : ""}Q1. <question>
A) <choice>
B) <choice>
C) <choice>
D) <choice>
Answer: <letter>
Explanation: <worked explanation>

Q2. ...`;
  };

  // Which topic does a "Topic:" heading mean? Exact title, then the leading number (e.g. "1.2"), then a partial match.
  window.matchTopic = function (heading, lessons) {
    const norm = (s) => String(s || "").toLowerCase().replace(/[*_`"“”]/g, "").replace(/\s+/g, " ").trim();
    const h = norm(heading);
    let hit = lessons.find((l) => norm(l.title) === h);
    if (hit) return hit;
    const num = (h.match(/^(\d+(?:\.\d+)*)\b/) || [])[1];
    if (num) { const byNum = lessons.filter((l) => (norm(l.title).match(/^(\d+(?:\.\d+)*)\b/) || [])[1] === num); if (byNum.length === 1) return byNum[0]; }
    const part = lessons.filter((l) => norm(l.title).includes(h) || h.includes(norm(l.title)));
    return part.length === 1 ? part[0] : null;
  };
})();
