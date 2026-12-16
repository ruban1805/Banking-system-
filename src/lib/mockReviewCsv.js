function csvCell(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

function formatAnswer(question, answerId) {
  if (!answerId) return 'Not answered'
  const optionIndex = question.options.findIndex(option => option.id === answerId)
  if (optionIndex < 0) return 'Unknown answer'
  return `${String.fromCharCode(65 + optionIndex)}. ${question.options[optionIndex].text}`
}

export function createMockReviewCsv(examName, sections, attempt) {
  const rows = [[
    'Exam',
    'Section',
    'Question number',
    'Topic',
    'Outcome',
    'Stimulus',
    'Question',
    'Options',
    'Your answer',
    'Correct answer',
    'Solution',
  ]]

  attempt.forEach((sectionAttempt, sectionIndex) => {
    sectionAttempt.questions.forEach((question, questionIndex) => {
      const answerId = sectionAttempt.responses[questionIndex].answer
      const outcome = !answerId
        ? 'SKIPPED'
        : answerId === question.correctAnswer
          ? 'CORRECT'
          : 'INCORRECT'
      const options = question.options
        .map((option, optionIndex) => `${String.fromCharCode(65 + optionIndex)}. ${option.text}`)
        .join('\n')

      rows.push([
        examName,
        sections[sectionIndex].name,
        questionIndex + 1,
        question.topic,
        outcome,
        question.stimulus,
        question.question,
        options,
        formatAnswer(question, answerId),
        formatAnswer(question, question.correctAnswer),
        question.solution,
      ])
    })
  })

  return `\uFEFF${rows.map(row => row.map(csvCell).join(',')).join('\r\n')}`
}
