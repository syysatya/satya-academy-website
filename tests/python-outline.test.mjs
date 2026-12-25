// The Python for Beginners outline (content/python-for-beginners/outline.sql). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { makeD1 } from "./helpers/d1.mjs";

test("Python outline: 10 units of 4 topics, draft, linked to the question bank, safe to repeat", () => {
  const { raw } = makeD1(), sql = readFileSync(new URL("../content/python-for-beginners/outline.sql", import.meta.url), "utf8");
  const one = (q) => Object.values(raw.prepare(q).get())[0];
  for (let i = 0; i < 2; i++) {
    raw.exec(sql);
    assert.equal(one("SELECT COUNT(*) FROM courses WHERE title='Python for Beginners' AND published=0"), 1);
    assert.equal(one("SELECT COUNT(*) FROM course_units"), 10);
    assert.equal(one("SELECT COUNT(*) FROM lessons"), 40);
    assert.equal(one("SELECT COUNT(*) FROM (SELECT unit_title FROM lessons GROUP BY unit_title HAVING COUNT(*)=4)"), 10);
    assert.equal(one("SELECT COUNT(*) FROM bank_skills s JOIN lessons l ON l.id=s.lesson_id JOIN course_units u ON u.id=s.unit_id AND u.title=l.unit_title"), 40);
  }
});
