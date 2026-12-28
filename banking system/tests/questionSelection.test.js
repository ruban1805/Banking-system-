import assert from 'node:assert/strict'
import test from 'node:test'
import {
  fisherYatesShuffle,
  getQuestionHistoryKeys,
  isQuestionUnseen,
  selectUnseenSections,
  shuffleQuestionOptions,
} from '../src/lib/questionSelection.js'

function question(id, topic, text = `${topic} question ${id}`) {
  return {
    id,
    topic,
    section: 'Quantitative Aptitude',
    difficulty: 'Medium',
    question: text,
    options: [
      { id: 'a', text: 'Incorrect' },
      { id: 'b', text: 'Correct' },
    ],
    correctAnswer: 'b',
  }
}

function pattern(sectionCount = 4) {
  return {
    id: 'test-pattern',
    marking: { correct: 1, incorrect: -0.25, unanswered: 0 },
    sections: [{ id: 'Quantitative Aptitude', name: 'Quant', questions: sectionCount, minutes: 20 }],
  }
}

test('Fisher-Yates shuffle rearranges items without dropping or duplicating them', () => {
  assert.deepEqual(fisherYatesShuffle([1, 2, 3, 4], () => 0), [2, 3, 4, 1])
})

test('a fresh test has no duplicate IDs or normalized prompts', () => {
  const bank = [
    question('q1', 'Percentages', '  Find 25% of 80. '),
    question('q2', 'Profit and Loss', 'find   25% of 80.'),
    question('q3', 'Ratio', 'Simplify the ratio 2:4.'),
  ]
  const selected = selectUnseenSections(pattern(), bank, [], () => 0)
  const keys = selected.flatMap(section => section.sourceQuestions.flatMap(getQuestionHistoryKeys))
  assert.equal(new Set(keys).size, keys.length)
  assert.equal(selected[0].questions, 2)
})

test('consecutive fresh tests do not repeat question IDs or normalized text', () => {
  const bank = Array.from({ length: 8 }, (_, index) => question(`q${index}`, `Topic ${index % 4}`))
  const first = selectUnseenSections(pattern(), bank, [], () => 0)
  const firstKeys = first.flatMap(section => section.sourceQuestions.flatMap(getQuestionHistoryKeys))
  const second = selectUnseenSections(pattern(), bank, firstKeys, () => 0)
  const secondKeys = second.flatMap(section => section.sourceQuestions.flatMap(getQuestionHistoryKeys))

  assert.equal(first[0].questions, 4)
  assert.equal(second[0].questions, 4)
  assert.equal(secondKeys.some(key => firstKeys.includes(key)), false)
})

test('question history for one user does not affect another user', () => {
  const bank = [question('q1', 'Percentages'), question('q2', 'Ratio')]
  const userHistory = new Map([['user-a', getQuestionHistoryKeys(bank[0])], ['user-b', []]])
  const userASelection = selectUnseenSections(pattern(2), bank, userHistory.get('user-a'), () => 0)
  const userBSelection = selectUnseenSections(pattern(2), bank, userHistory.get('user-b'), () => 0)

  assert.deepEqual(userASelection[0].sourceQuestions.map(item => item.id), ['q2'])
  assert.deepEqual(new Set(userBSelection[0].sourceQuestions.map(item => item.id)), new Set(['q1', 'q2']))
})

test('an exhausted bank returns a shorter section rather than repeating', () => {
  const bank = [question('q1', 'Percentages'), question('q2', 'Ratio')]
  const history = bank.flatMap(getQuestionHistoryKeys)
  assert.deepEqual(selectUnseenSections(pattern(4), bank, history), [])
  assert.equal(isQuestionUnseen(bank[0], history), false)
})

test('option shuffling preserves the correct answer ID and mapping', () => {
  const original = question('q1', 'Percentages')
  const shuffled = shuffleQuestionOptions(original, () => 0)
  assert.equal(shuffled.correctAnswer, original.correctAnswer)
  assert.equal(shuffled.options.find(option => option.id === shuffled.correctAnswer).text, 'Correct')
  assert.deepEqual(new Set(shuffled.options.map(option => option.id)), new Set(['a', 'b']))
})
