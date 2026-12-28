const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync('questions.js', 'utf8'), sandbox);
const questions = sandbox.window.PASSJAMB_QUESTIONS;
assert.ok(Array.isArray(questions) && questions.length >= 30, 'Question bank should contain at least 30 items');
const ids = new Set();
for (const q of questions) {
  assert.ok(q.id && !ids.has(q.id), 'Every question must have a unique ID'); ids.add(q.id);
  assert.ok(Array.isArray(q.exam) && q.exam.length, q.id + ': exam tags required');
  assert.ok(q.subject && q.topic && q.level && q.difficulty, q.id + ': metadata required');
  assert.ok(typeof q.q === 'string' && q.q.length > 10, q.id + ': question text required');
  assert.ok(Array.isArray(q.options) && q.options.length === 4, q.id + ': exactly four options required');
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, q.id + ': answer index invalid');
  assert.ok(q.explanation && q.explanation.length > 10, q.id + ': explanation required');
}
const exams = new Set(questions.flatMap(q => q.exam));
const subjects = new Set(questions.map(q => q.subject));
console.log('PASSJAMB question bank checks passed');
console.log(questions.length + ' questions · ' + subjects.size + ' subjects · ' + exams.size + ' exam pathways');
