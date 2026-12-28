import { doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase.js'
import { removeLocalProgress, saveLocalProgress } from './progressStorage.js'
import { getQuestionHistoryKeys, selectUnseenSections } from './questionSelection.js'

export const QUESTION_HISTORY_KEY = 'bankprep-question-history'

const LEGACY_HISTORY_KEYS = [
  'bankprep-mains-answered',
  'bankprep-prelims-answered',
  'bankprep-clerk-prelims-answered',
  'bankprep-clerk-mains-answered',
]

function historyDocument(userId) {
  return doc(db, 'users', userId, 'private', 'question-history')
}

function parseHistory(value) {
  try {
    const parsed = JSON.parse(value || '[]')
    return Array.isArray(parsed) ? parsed.filter(key => typeof key === 'string') : []
  } catch {
    return []
  }
}

export function readLocalQuestionHistory(allQuestions) {
  const history = new Set()
  const promptKeysById = new Map(allQuestions.map(question => [String(question.id), getQuestionHistoryKeys(question)[1]]))
  for (const key of [QUESTION_HISTORY_KEY, ...LEGACY_HISTORY_KEYS]) {
    for (const id of parseHistory(localStorage.getItem(key))) {
      history.add(id)
      const promptKey = promptKeysById.get(id)
      if (promptKey) history.add(promptKey)
    }
  }
  return [...history]
}

export async function loadCloudQuestionState(userId) {
  if (!db) throw new Error('Firebase is not configured.')
  const snapshot = await getDoc(historyDocument(userId))
  const data = snapshot.exists() ? snapshot.data() : {}
  return {
    keys: Array.isArray(data.keys) ? data.keys.filter(key => typeof key === 'string') : [],
    dailyAttempts: data.dailyAttempts && typeof data.dailyAttempts === 'object' ? data.dailyAttempts : {},
  }
}

export async function reserveCloudQuestionSet({ userId, pattern, questions, legacyHistory = [], date }) {
  if (!db) throw new Error('Firebase is not configured.')
  const reference = historyDocument(userId)
  return runTransaction(db, async transaction => {
    const snapshot = await transaction.get(reference)
    const data = snapshot.exists() ? snapshot.data() : {}
    const currentHistory = new Set([
      ...(Array.isArray(data.keys) ? data.keys.filter(key => typeof key === 'string') : []),
      ...legacyHistory,
    ])
    const dailyAttempts = data.dailyAttempts && typeof data.dailyAttempts === 'object' ? data.dailyAttempts : {}
    if (dailyAttempts[pattern.id] === date) {
      return { limited: true, sections: [], historyKeys: [...currentHistory], dailyAttempts }
    }

    const sections = selectUnseenSections(pattern, questions, [...currentHistory])
    if (!sections.length) return { limited: false, sections, historyKeys: [...currentHistory], dailyAttempts }

    const reservedKeys = sections.flatMap(section => section.sourceQuestions.flatMap(getQuestionHistoryKeys))
    const updatedHistory = [...new Set([...currentHistory, ...reservedKeys])]
    const updatedDailyAttempts = { ...dailyAttempts, [pattern.id]: date }
    transaction.set(reference, {
      keys: updatedHistory,
      dailyAttempts: updatedDailyAttempts,
      updatedAt: serverTimestamp(),
    })
    return { limited: false, sections, historyKeys: updatedHistory, dailyAttempts: updatedDailyAttempts }
  })
}

export function reserveGuestQuestionSet({ pattern, questions, date, attemptDateKey, allQuestions }) {
  const reserve = () => {
    if (localStorage.getItem(attemptDateKey) === date) {
      return { limited: true, sections: [], historyKeys: readLocalQuestionHistory(allQuestions) }
    }
    const historyKeys = readLocalQuestionHistory(allQuestions)
    const sections = selectUnseenSections(pattern, questions, historyKeys)
    if (!sections.length) return { limited: false, sections, historyKeys }

    const reservedKeys = sections.flatMap(section => section.sourceQuestions.flatMap(getQuestionHistoryKeys))
    const updatedHistory = [...new Set([...historyKeys, ...reservedKeys])]
    saveLocalProgress(QUESTION_HISTORY_KEY, JSON.stringify(updatedHistory))
    saveLocalProgress(attemptDateKey, date)
    return { limited: false, sections, historyKeys: updatedHistory }
  }

  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request('bankprep-question-history', reserve)
  }
  return reserve()
}

export async function resetCloudQuestionHistory(userId) {
  if (!db) throw new Error('Firebase is not configured.')
  await runTransaction(db, async transaction => {
    const reference = historyDocument(userId)
    const snapshot = await transaction.get(reference)
    const data = snapshot.exists() ? snapshot.data() : {}
    transaction.set(reference, {
      keys: [],
      dailyAttempts: data.dailyAttempts || {},
      updatedAt: serverTimestamp(),
    })
  })
}

export function resetLocalQuestionHistory() {
  removeLocalProgress(QUESTION_HISTORY_KEY)
  LEGACY_HISTORY_KEYS.forEach(removeLocalProgress)
}
