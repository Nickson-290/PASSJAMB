const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync('questions.js', 'utf8'), sandbox);
const questions = sandbox.window.PASSJAMB_QUESTIONS;
assert.ok(Array.isArray(questions) && questions.length >= 100, 'Question bank should contain at least 100 items');
const ids = new Set();
for (const q of questions) {
  assert.ok(q.id && !ids.has(q.id), 'Every question must have a unique ID'); ids.add(q.id);
  assert.ok(Array.isArray(q.exam) && q.exam.length, q.id + ': exam tags required');
  assert.ok(q.subject && q.topic && ['SS1','SS2','SS3'].includes(q.level) && ['Easy','Medium','Hard'].includes(q.difficulty), q.id + ': metadata required');
  assert.ok(typeof q.q === 'string' && q.q.trim().length > 10, q.id + ': question text required');
  assert.ok(Array.isArray(q.options) && q.options.length === 4, q.id + ': exactly four options required');
  assert.ok(q.options.every(x => typeof x === 'string' && x.trim()) && new Set(q.options).size === 4, q.id + ': options must be four distinct non-empty strings');
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, q.id + ': answer index invalid');
  assert.ok(typeof q.explanation === 'string' && q.explanation.trim().length > 10, q.id + ': explanation required');
}
const exams = new Set(questions.flatMap(q => q.exam));
const subjects = new Set(questions.map(q => q.subject));
const levels = new Set(questions.map(q => q.level));
for (const exam of ['JAMB UTME','WAEC','NECO','GCE','Post-UTME','NABTEB']) assert.ok(exams.has(exam), 'Missing exam pathway: ' + exam);
for (const level of ['SS1','SS2','SS3']) assert.ok(levels.has(level), 'Missing class level: ' + level);
console.log('PASSJAMB question bank checks passed');
console.log(questions.length + ' questions · ' + subjects.size + ' subjects · ' + exams.size + ' exam pathways · ' + levels.size + ' class levels');
