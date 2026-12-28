import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { IBPS_CLERK_MAINS, IBPS_CLERK_PRELIMS, IBPS_PO_MAINS, IBPS_PO_PRELIMS } from '../src/config/examPatterns.js'
import { GENERATED_MAINS_QUESTIONS } from '../src/seed/generatedMainsQuestions.js'
import { PRELIMS_QUESTIONS } from '../src/seed/prelimsQuestions.js'
import { CLERK_MAINS_QUESTIONS } from '../src/seed/clerkMainsQuestions.js'
import { normalizeQuestionText } from '../src/lib/questionSelection.js'

const seedQuestions = JSON.parse(await readFile(new URL('../src/seed/mainsQuestions.json', import.meta.url), 'utf8'))
const questions = [...seedQuestions, ...GENERATED_MAINS_QUESTIONS]
const questionIds = new Set()
const questionTexts = new Set()

for (const question of questions) {
  const normalizedText = normalizeQuestionText(question.question)
  assert.ok(typeof question.id === 'string' && question.id, 'Missing permanent question ID.')
  assert.ok(normalizedText, `Missing question text: ${question.id}`)
  assert.ok(!questionIds.has(question.id), `Duplicate question ID: ${question.id}`)
  assert.ok(!questionTexts.has(normalizedText), `Duplicate question text: ${question.question}`)
  assert.equal(question.difficulty, 'Hard', `Unexpected difficulty: ${question.id}`)
  assert.equal(question.options.length, 4, `Expected four options: ${question.id}`)
  assert.equal(new Set(question.options.map(option => option.text)).size, 4, `Duplicate option text: ${question.id}`)
  assert.equal(question.options.filter(option => option.id === question.correctAnswer).length, 1, `Invalid answer key: ${question.id}`)
  assert.ok(question.solution, `Missing solution: ${question.id}`)
  questionIds.add(question.id)
  questionTexts.add(normalizedText)
}

for (const section of IBPS_PO_MAINS.sections) {
  const count = questions.filter(question => question.examSection === section.id).length
  assert.equal(count, section.questions, `${section.name}: expected ${section.questions}, found ${count}`)
}

assert.equal(questions.length, IBPS_PO_MAINS.sections.reduce((total, section) => total + section.questions, 0))
console.log(`Validated ${questions.length} unique difficult questions across all four IBPS PO Mains sections.`)

const prelimSeed = JSON.parse(await readFile(new URL('../src/seed/questions.json', import.meta.url), 'utf8'))
const prelimSections = new Set(IBPS_PO_PRELIMS.sections.map(section => section.id))
const prelimQuestions = [...prelimSeed.filter(question => prelimSections.has(question.section)), ...PRELIMS_QUESTIONS]
const prelimIds = new Set()
const prelimTexts = new Set()

for (const question of prelimQuestions) {
  const normalizedText = normalizeQuestionText(question.question)
  assert.ok(typeof question.id === 'string' && question.id, 'Missing permanent Prelims question ID.')
  assert.ok(normalizedText, `Missing Prelims question text: ${question.id}`)
  assert.ok(!prelimIds.has(question.id), `Duplicate Prelims question ID: ${question.id}`)
  assert.ok(!prelimTexts.has(normalizedText), `Duplicate Prelims question text: ${question.question}`)
  assert.equal(question.options.length, 4, `Expected four options: ${question.id}`)
  assert.equal(new Set(question.options.map(option => option.text)).size, 4, `Duplicate option text: ${question.id}`)
  assert.equal(question.options.filter(option => option.id === question.correctAnswer).length, 1, `Invalid answer key: ${question.id}`)
  assert.ok(question.solution, `Missing solution: ${question.id}`)
  prelimIds.add(question.id)
  prelimTexts.add(normalizedText)
}

for (const section of IBPS_PO_PRELIMS.sections) {
  const count = prelimQuestions.filter(question => question.section === section.id).length
  assert.equal(count, section.questions, `${section.name}: expected ${section.questions}, found ${count}`)
}

assert.equal(prelimQuestions.length, IBPS_PO_PRELIMS.sections.reduce((total, section) => total + section.questions, 0))
console.log(`Validated ${prelimQuestions.length} unique questions across all three IBPS PO Prelims sections.`)

assert.deepEqual(
  IBPS_CLERK_PRELIMS.sections.map(section => section.questions),
  IBPS_PO_PRELIMS.sections.map(section => section.questions),
  'IBPS Clerk Prelims should target the same section question counts as IBPS PO Prelims.',
)
assert.equal(IBPS_CLERK_PRELIMS.sections.reduce((total, section) => total + section.minutes, 0), 60)

const clerkMainsCandidates = [...questions, ...prelimSeed, ...CLERK_MAINS_QUESTIONS]
const seenClerkPrompts = new Set()
const clerkMainsPool = clerkMainsCandidates.filter(question => {
  const normalizedText = normalizeQuestionText(question.question)
  if (seenClerkPrompts.has(normalizedText)) return false
  seenClerkPrompts.add(normalizedText)
  return true
})
const clerkQuestionIds = new Set(clerkMainsPool.map(question => question.id))
assert.equal(clerkQuestionIds.size, clerkMainsPool.length, 'Duplicate question IDs in the IBPS Clerk Mains pool.')
const clerkQuestionTexts = new Set(clerkMainsPool.map(question => normalizeQuestionText(question.question)))
assert.equal(clerkQuestionTexts.size, clerkMainsPool.length, 'Duplicate question text in the IBPS Clerk Mains pool.')

for (const question of CLERK_MAINS_QUESTIONS) {
  assert.ok(typeof question.id === 'string' && question.id, 'Missing permanent Clerk Mains question ID.')
  assert.equal(question.options.length, 4, `Expected four options: ${question.id}`)
  assert.equal(new Set(question.options.map(option => option.text)).size, 4, `Duplicate option text: ${question.id}`)
  assert.equal(question.options.filter(option => option.id === question.correctAnswer).length, 1, `Invalid answer key: ${question.id}`)
  assert.ok(question.solution, `Missing solution: ${question.id}`)
}

for (const section of IBPS_CLERK_MAINS.sections) {
  const sourceSections = new Set(section.sourceSections)
  const count = clerkMainsPool.filter(question => sourceSections.has(question.examSection || question.section)).length
  assert.ok(count >= section.questions, `${section.name}: needs ${section.questions} questions, found ${count}`)
}

const clerkMainsQuestions = IBPS_CLERK_MAINS.sections.reduce((total, section) => total + section.questions, 0)
const clerkMainsMinutes = IBPS_CLERK_MAINS.sections.reduce((total, section) => total + section.minutes, 0)
const clerkMainsMarks = IBPS_CLERK_MAINS.sections.reduce((total, section) => total + section.questions * section.marking.correct, 0)
assert.equal(clerkMainsQuestions, 160)
assert.equal(clerkMainsMinutes, 125)
assert.equal(clerkMainsMarks, 200)
console.log('Validated IBPS Clerk mock patterns: 100 Prelims questions and 160 Mains questions / 200 marks / 125 minutes.')

const globalUniquePrompts = new Set([...clerkMainsCandidates, ...PRELIMS_QUESTIONS].map(question => normalizeQuestionText(question.question)))
console.log(`Available across the combined banks: ${globalUniquePrompts.size} unique normalized questions.`)