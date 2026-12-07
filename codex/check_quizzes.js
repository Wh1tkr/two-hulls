// Run with node codex/check_quizzes.js after editing lesson or module assessments.
"use strict";
const assert = require("node:assert/strict");
global.window = {};
require("../content.js");
require("../quizzes.js");

function checkAssessment(id, items, passScore, summary) {
  let longest = 0, shortest = 0;
  for (const { q, a, c, why } of items) {
    assert.ok(q.trim() && why.trim(), id + " needs a question and explanation");
    assert.equal(a.length, 4, id + " needs four options");
    assert.equal(new Set(a.map(option => option.trim().toLowerCase())).size, 4, id + " has duplicate options");
    assert.ok(Number.isInteger(c) && c >= 0 && c < a.length, id + " has an invalid key");
    const wrongLengths = a.filter((_, i) => i !== c).map(option => option.length);
    if (a[c].length > Math.max(...wrongLengths)) longest++;
    if (a[c].length < Math.min(...wrongLengths)) shortest++;
  }
  assert.ok(longest < passScore, id + " can be passed by choosing the uniquely longest answer");
  assert.ok(shortest < passScore, id + " can be passed by choosing the uniquely shortest answer");
  summary.questions += items.length;
  summary.longest += longest;
  summary.shortest += shortest;
}

const lessons = { questions: 0, longest: 0, shortest: 0 };
const modules = { questions: 0, longest: 0, shortest: 0 };
const ids = window.COURSE.modules.flatMap(module => module.lessons.map(lesson => lesson.id));
assert.deepEqual(Object.keys(window.LESSON_QUIZ).sort(), [...ids].sort());
for (const module of window.COURSE.modules) {
  for (const lesson of module.lessons) {
    const items = window.LESSON_QUIZ[lesson.id];
    assert.equal(items.length, 3, lesson.id + " needs three questions");
    checkAssessment(lesson.id, items, 2, lessons);
  }
  checkAssessment(module.id, module.quiz, Math.ceil(module.quiz.length * 0.8), modules);
}
console.log("Lesson questions", lessons);
console.log("Module questions", modules);
