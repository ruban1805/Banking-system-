export function normalizeQuestionText(questionText) {
  return String(questionText || '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
}

function getQuestionTextKey(question) {
  const prompt = normalizeQuestionText(question.question)
  let firstHash = 2166136261
  let secondHash = 2246822519
  for (let index = 0; index < prompt.length; index += 1) {
    const character = prompt.charCodeAt(index)
    firstHash = Math.imul(firstHash ^ character, 16777619)
    secondHash = Math.imul(secondHash ^ character, 3266489917)
  }
  return `text:${firstHash >>> 0}:${secondHash >>> 0}:${prompt.length}`
}

export function getQuestionHistoryKeys(question) {
  return [String(question.id), getQuestionTextKey(question)]
}

export function isQuestionUnseen(question, historyKeys) {
  const history = historyKeys instanceof Set ? historyKeys : new Set(historyKeys)
  return getQuestionHistoryKeys(question).every(key => !history.has(key))
}

export function fisherYatesShuffle(items, random = Math.random) {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const otherIndex = Math.floor(random() * (index + 1))
    const item = shuffled[index]
    shuffled[index] = shuffled[otherIndex]
    shuffled[otherIndex] = item
  }
  return shuffled
}

function matchesSection(question, section) {
  const sectionIds = section.sourceSections || [section.id]
  return sectionIds.includes(question.examSection || question.section)
}

function selectByTopic(questions, count, random) {
  const topics = new Map()
  for (const question of fisherYatesShuffle(questions, random)) {
    const topic = question.topic || question.section || 'Other'
    if (!topics.has(topic)) topics.set(topic, [])
    topics.get(topic).push(question)
  }

  const topicQueues = fisherYatesShuffle([...topics.values()], random)
  const selected = []
  while (selected.length < count) {
    let added = false
    for (const queue of topicQueues) {
      if (queue.length && selected.length < count) {
        selected.push(queue.pop())
        added = true
      }
    }
    if (!added) break
  }
  return selected
}

export function selectUnseenSections(pattern, questions, historyKeys = [], random = Math.random) {
  const history = new Set(historyKeys)
  const selectedQuestionKeys = new Set()
  return pattern.sections.map(section => {
    const candidates = questions.filter(question =>
      matchesSection(question, section) &&
      (!pattern.questionDifficulty || question.difficulty === pattern.questionDifficulty) &&
      isQuestionUnseen(question, history) &&
      getQuestionHistoryKeys(question).every(key => !selectedQuestionKeys.has(key)),
    )
    const deduplicated = []
    const promptKeys = new Set()
    for (const question of candidates) {
      const [id, promptKey] = getQuestionHistoryKeys(question)
      if (promptKeys.has(promptKey)) continue
      promptKeys.add(promptKey)
      if (!selectedQuestionKeys.has(id)) deduplicated.push(question)
    }

    const sourceQuestions = selectByTopic(deduplicated, section.questions, random)
    sourceQuestions.forEach(question => getQuestionHistoryKeys(question).forEach(key => selectedQuestionKeys.add(key)))
    return {
      ...section,
      configuredQuestions: section.questions,
      questions: sourceQuestions.length,
      minutes: sourceQuestions.length ? Math.max(1, Math.round(section.minutes * sourceQuestions.length / section.questions)) : 0,
      sourceQuestions,
    }
  }).filter(section => section.questions > 0)
}

export function shuffleQuestionOptions(question, random = Math.random) {
  return { ...question, options: fisherYatesShuffle(question.options, random) }
}
