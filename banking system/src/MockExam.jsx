import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, CircleHelp, Clock3, Maximize2, Minimize2, RotateCcw, Send, ShieldCheck, Sparkles, Timer, X } from 'lucide-react'
import { useAuth } from './auth/AuthContext.jsx'
import { IBPS_CLERK_MAINS, IBPS_CLERK_PRELIMS, IBPS_PO_MAINS, IBPS_PO_PRELIMS } from './config/examPatterns.js'
import seedMainsQuestions from './seed/mainsQuestions.json'
import { GENERATED_MAINS_QUESTIONS } from './seed/generatedMainsQuestions.js'
import starterQuestions from './seed/questions.json'
import { PRELIMS_QUESTIONS } from './seed/prelimsQuestions.js'
import { CLERK_MAINS_QUESTIONS } from './seed/clerkMainsQuestions.js'
import { removeLocalProgress, saveLocalProgress } from './lib/progressStorage.js'
import {
  loadCloudQuestionState,
  readLocalQuestionHistory,
  resetCloudQuestionHistory,
  resetLocalQuestionHistory,
  reserveCloudQuestionSet,
  reserveGuestQuestionSet,
} from './lib/questionHistory.js'
import { isQuestionUnseen, normalizeQuestionText, selectUnseenSections, shuffleQuestionOptions } from './lib/questionSelection.js'
import './mock.css'

const mainsQuestions = [...seedMainsQuestions, ...GENERATED_MAINS_QUESTIONS]
const prelimsQuestions = [...starterQuestions, ...PRELIMS_QUESTIONS]

function uniqueQuestionsByPrompt(questions) {
  const seen = new Set()
  return questions.filter(question => {
    const prompt = normalizeQuestionText(question.question)
    if (seen.has(prompt)) return false
    seen.add(prompt)
    return true
  })
}

const clerkMainsQuestions = uniqueQuestionsByPrompt([...mainsQuestions, ...starterQuestions, ...CLERK_MAINS_QUESTIONS])
const allQuestions = [...mainsQuestions, ...prelimsQuestions, ...clerkMainsQuestions]

const STATUS_LABELS = {
  'not-visited': 'Not visited',
  'not-answered': 'Not answered',
  answered: 'Answered',
  marked: 'Marked for review',
  'answered-marked': 'Answered and marked for review',
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60)
  const remaining = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`
}

function getLocalDateKey() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function readActiveAttempt(key) {
  try {
    const active = JSON.parse(localStorage.getItem(key) || 'null')
    if (active?.date === getLocalDateKey()) return active
    if (active) removeLocalProgress(key)
    return null
  } catch { return null }
}

function makeAttempt(sections) {
  return sections.map(section => {
    const questions = section.sourceQuestions.map((source, index) => ({ ...shuffleQuestionOptions(source), id: `${section.id}-${index + 1}` }))
    return { questions, responses: questions.map(() => ({ answer: null, marked: false, visited: false })) }
  })
}

export default function MockExam({ onExit, pattern = IBPS_PO_MAINS }) {
  const { user, loading: authLoading, cloudReady } = useAuth()
  const isPoMains = pattern.id === IBPS_PO_MAINS.id
  const questions = isPoMains
    ? mainsQuestions
    : pattern.id === IBPS_CLERK_MAINS.id
      ? clerkMainsQuestions
      : prelimsQuestions
  const storagePrefix = {
    [IBPS_PO_MAINS.id]: 'bankprep-mains',
    [IBPS_PO_PRELIMS.id]: 'bankprep-prelims',
    [IBPS_CLERK_PRELIMS.id]: 'bankprep-clerk-prelims',
    [IBPS_CLERK_MAINS.id]: 'bankprep-clerk-mains',
  }[pattern.id]
  const activeAttemptKey = `${storagePrefix}-active-attempt`
  const attemptDateKey = `${storagePrefix}-attempt-date`
  const [savedAttempt] = useState(() => readActiveAttempt(activeAttemptKey))
  const [attemptDate, setAttemptDate] = useState(() => localStorage.getItem(attemptDateKey) || '')
  const [phase, setPhase] = useState(savedAttempt ? 'test' : 'setup')
  const [attempt, setAttempt] = useState(savedAttempt?.attempt || null)
  const [testSections, setTestSections] = useState(savedAttempt?.sections || null)
  const [questionHistory, setQuestionHistory] = useState(() => readLocalQuestionHistory(allQuestions))
  const [dailyAttempts, setDailyAttempts] = useState({})
  const [historyReady, setHistoryReady] = useState(false)
  const [historyError, setHistoryError] = useState('')
  const [startingTest, setStartingTest] = useState(false)
  const [sectionIndex, setSectionIndex] = useState(savedAttempt?.sectionIndex || 0)
  const [questionIndex, setQuestionIndex] = useState(savedAttempt?.questionIndex || 0)
  const availableSections = useMemo(() => selectUnseenSections(pattern, questions, questionHistory), [pattern, questions, questionHistory])
  const config = { ...pattern, sections: testSections || availableSections }
  const sections = config.sections
  const [secondsLeft, setSecondsLeft] = useState(savedAttempt?.secondsLeft || 0)
  const [confirmSubmit, setConfirmSubmit] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement))

  const totalQuestions = sections.reduce((sum, section) => sum + section.questions, 0)
  const totalMinutes = sections.reduce((sum, section) => sum + section.minutes, 0)
  const maxMarks = sections.reduce((sum, section) => sum + section.questions * (section.marking?.correct ?? config.marking.correct), 0)
  const targetQuestions = pattern.sections.reduce((sum, item) => sum + item.questions, 0)
  const targetMinutes = pattern.sections.reduce((sum, item) => sum + item.minutes, 0)
  const section = sections[sectionIndex]
  const currentQuestion = attempt?.[sectionIndex]?.questions[questionIndex]
  const currentResponse = attempt?.[sectionIndex]?.responses[questionIndex]
  const currentResponses = attempt?.[sectionIndex]?.responses || []
  const eligibleQuestions = uniqueQuestionsByPrompt(questions.filter(question => pattern.sections.some(item => (item.sourceSections || [item.id]).includes(question.examSection || question.section)) && (!pattern.questionDifficulty || question.difficulty === pattern.questionDifficulty)))
  const uniqueQuestions = eligibleQuestions.length
  const remainingUniqueQuestions = eligibleQuestions.filter(question => isQuestionUnseen(question, questionHistory)).length
  const attemptedToday = attemptDate === getLocalDateKey() || dailyAttempts[pattern.id] === getLocalDateKey()
  const wrongAnswers = attempt ? attempt.flatMap((sectionAttempt, sectionNumber) => sectionAttempt.questions.flatMap((question, questionNumber) => {
    const response = sectionAttempt.responses[questionNumber]
    if (!response.answer || response.answer === question.correctAnswer) return []
    return [{ sectionName: sections[sectionNumber].name, questionNumber: questionNumber + 1, question, response }]
  })) : []

  useEffect(() => {
    let active = true
    setHistoryReady(false)
    setHistoryError('')
    if (authLoading) return () => { active = false }
    if (!user) {
      setQuestionHistory(readLocalQuestionHistory(allQuestions))
      setDailyAttempts({})
      setHistoryReady(true)
      return () => { active = false }
    }
    if (!cloudReady) {
      setHistoryError('Question history is waiting for your Firebase account to finish syncing.')
      return () => { active = false }
    }

    loadCloudQuestionState(user.uid).then(({ keys, dailyAttempts: savedAttempts }) => {
      if (!active) return
      const mergedHistory = [...new Set([...keys, ...readLocalQuestionHistory(allQuestions)])]
      setQuestionHistory(mergedHistory)
      setDailyAttempts(savedAttempts)
      setAttemptDate(savedAttempts[pattern.id] || localStorage.getItem(attemptDateKey) || '')
      setHistoryReady(true)
    }).catch(loadError => {
      if (!active) return
      setHistoryError(`Could not load your saved question history: ${loadError.message || 'Unknown Firebase error'}`)
    })
    return () => { active = false }
  }, [authLoading, cloudReady, user, pattern.id, attemptDateKey])

  useEffect(() => {
    if (phase !== 'test') return undefined
    const interval = window.setInterval(() => setSecondsLeft(value => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(interval)
  }, [phase])

  useEffect(() => {
    if (phase !== 'test' || secondsLeft > 0) return
    if (sectionIndex < sections.length - 1) {
      const nextSection = sectionIndex + 1
      setSectionIndex(nextSection)
      setQuestionIndex(0)
      setSecondsLeft(sections[nextSection].minutes * 60)
    } else {
      setPhase('results')
    }
  }, [sections, phase, secondsLeft, sectionIndex])

  useEffect(() => {
    if (phase !== 'test' || !currentResponse || currentResponse.visited) return
    updateResponse(response => ({ ...response, visited: true }))
  }, [phase, sectionIndex, questionIndex, currentResponse])

  useEffect(() => {
    if (phase === 'results') {
      removeLocalProgress(activeAttemptKey)
      return
    }
    if (phase !== 'test' || !attempt || !testSections) return
    saveLocalProgress(activeAttemptKey, JSON.stringify({
      date: getLocalDateKey(),
      attempt,
      sections: testSections,
      sectionIndex,
      questionIndex,
      secondsLeft,
    }))
  }, [phase, attempt, testSections, sectionIndex, questionIndex, secondsLeft, activeAttemptKey])

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  function updateResponse(update) {
    setAttempt(previous => previous?.map((sectionAttempt, index) => index === sectionIndex ? {
      ...sectionAttempt,
      responses: sectionAttempt.responses.map((response, responseIndex) => responseIndex === questionIndex ? update(response) : response),
    } : sectionAttempt))
  }

  async function startTest() {
    const today = getLocalDateKey()
    if (!historyReady || attemptedToday || startingTest) return
    setStartingTest(true)
    setHistoryError('')
    try {
      const reservation = user
        ? await reserveCloudQuestionSet({
          userId: user.uid,
          pattern,
          questions,
          legacyHistory: readLocalQuestionHistory(allQuestions),
          date: today,
        })
        : await reserveGuestQuestionSet({ pattern, questions, date: today, attemptDateKey, allQuestions })

      setQuestionHistory(reservation.historyKeys)
      setDailyAttempts(reservation.dailyAttempts || dailyAttempts)
      if (reservation.limited) {
        setAttemptDate(today)
        return
      }
      if (!reservation.sections.length) return

      if (user) saveLocalProgress(attemptDateKey, today)
      setAttemptDate(today)
      setTestSections(reservation.sections)
      setAttempt(makeAttempt(reservation.sections))
      setSectionIndex(0)
      setQuestionIndex(0)
      setSecondsLeft(reservation.sections[0].minutes * 60)
      setPhase('test')
    } catch (startError) {
      setHistoryError(`Could not reserve unseen questions: ${startError.message || 'Unknown error'}`)
    } finally {
      setStartingTest(false)
    }
  }

  async function resetHistory() {
    setHistoryError('')
    try {
      if (user) {
        await resetCloudQuestionHistory(user.uid)
      }
      resetLocalQuestionHistory()
      setQuestionHistory([])
    } catch (resetError) {
      setHistoryError(`Could not reset question history: ${resetError.message || 'Unknown error'}`)
    }
  }

  function moveToQuestion(index) {
    if (index < 0 || index >= section.questions) return
    setQuestionIndex(index)
  }

  function finishSection() {
    if (!currentResponses.length || currentResponses.some(response => !response.answer)) return
    if (sectionIndex === sections.length - 1) {
      setConfirmSubmit(true)
      return
    }
    const nextSection = sectionIndex + 1
    setSectionIndex(nextSection)
    setQuestionIndex(0)
    setSecondsLeft(sections[nextSection].minutes * 60)
  }

  function submitTest() {
    setConfirmSubmit(false)
    setPhase('results')
  }

  async function toggleFullscreen() {
    if (document.fullscreenElement) await document.exitFullscreen?.()
    else await document.documentElement.requestFullscreen?.()
  }

  const result = attempt ? attempt.reduce((summary, sectionAttempt) => {
    sectionAttempt.questions.forEach((question, index) => {
      const answer = sectionAttempt.responses[index].answer
      if (!answer) summary.skipped += 1
      else if (answer === question.correctAnswer) summary.correct += 1
      else summary.wrong += 1
    })
    return summary
  }, { correct: 0, wrong: 0, skipped: 0 }) : { correct: 0, wrong: 0, skipped: 0 }
  const score = attempt ? attempt.reduce((total, sectionAttempt, sectionNumber) => {
    const marking = { ...config.marking, ...sections[sectionNumber].marking }
    return total + sectionAttempt.responses.reduce((sectionScore, response, questionNumber) => {
      if (!response.answer) return sectionScore + marking.unanswered
      return sectionScore + (response.answer === sectionAttempt.questions[questionNumber].correctAnswer ? marking.correct : marking.incorrect)
    }, 0)
  }, 0) : 0
  const accuracy = result.correct + result.wrong ? Math.round(result.correct / (result.correct + result.wrong) * 100) : 0
  const allQuestionsAnswered = attempt !== null && result.skipped === 0

  if (phase === 'setup') return <section className="mock-setup">
    <button className="back-link" onClick={onExit}><ArrowLeft size={15} /> Study desk</button>
    <div className="mock-setup-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> UNIQUE-QUESTION PRACTICE PREVIEW</div><h1>{pattern.name}</h1><p>{pattern.difficulty ? `Question level: ${pattern.difficulty}. ` : ''}Questions appear once. One attempt is available per day.</p></div><span className="mock-level"><Sparkles size={14} />{pattern.difficulty?.toUpperCase() || 'MIXED'}</span></div>
    <div className="mock-total-strip"><div><strong>{totalQuestions}</strong><span>unique questions</span></div><div><strong>{totalMinutes}</strong><span>preview minutes</span></div><div><strong>{config.marking.incorrect}</strong><span>per wrong answer</span></div><div><strong>{maxMarks}</strong><span>maximum marks</span></div></div>
    <div className="mock-section-list"><div className="mock-list-heading"><span>SECTION</span><span>AVAILABLE / TARGET</span><span>PREVIEW TIME</span></div>{config.sections.map((item, index) => <div className="mock-section-row" key={item.id}><span className="mock-section-index">0{index + 1}</span><strong>{item.name}</strong><span>{item.questions} / {item.configuredQuestions}</span><span>{item.minutes} min</span></div>)}</div>
    <div className="mock-notice"><CircleHelp size={17} /><div><strong>{remainingUniqueQuestions} unseen questions remain in your question history</strong><p>The {pattern.name} pattern targets {targetQuestions} questions in {targetMinutes} minutes. The question bank contains {uniqueQuestions} matching questions, so the preview uses only unseen questions and scales section time to match. {user ? 'Your history is stored in Firebase for this account.' : 'Sign in to sync your history with your account.'}</p></div></div>
    {historyReady && availableSections.length === 0 && <div className="mock-exam-caution"><CheckCircle2 size={15} />You’ve seen all {uniqueQuestions} questions currently available for this exam. Reset your question history to start a fresh revision round.</div>}
    {attemptedToday && <div className="mock-daily-limit"><Clock3 size={15} /><span>You’ve used today’s attempt. You can start another one tomorrow.</span></div>}
    {historyError && <div className="mock-exam-caution" role="alert"><CircleHelp size={15} />{historyError}</div>}
    {!historyReady && !historyError && <div className="mock-exam-caution"><Clock3 size={15} />Loading your question history…</div>}
    <div className="mock-setup-actions"><button className="button-primary" onClick={startTest} disabled={!availableSections.length || attemptedToday || !historyReady || startingTest}><Timer size={16} />{startingTest ? 'Reserving questions…' : !historyReady ? 'Loading history…' : attemptedToday ? 'Available tomorrow' : `Begin ${totalMinutes}-minute preview`}<ArrowRight size={15} /></button><button className="button-plain" onClick={onExit}>Not now</button>{questionHistory.length > 0 && <button className="button-plain" onClick={resetHistory} disabled={!historyReady}>Reset Question History</button>}</div>
    <p className="mock-setup-footnote"><ShieldCheck size={14} />Your in-progress test resumes if you return today.</p>
  </section>

  if (phase === 'results') return <section className="mock-results">
    <div className="eyebrow"><span className="eyebrow-dot" /> MOCK COMPLETE</div><h1>Your {pattern.name} attempt.</h1><p className="mock-result-subtitle">{config.name} · {pattern.difficulty || 'Mixed difficulty'} · {totalQuestions} unique questions</p>
    <div className="mock-score-row"><div className="mock-score-primary"><span>ESTIMATED SCORE</span><strong>{score.toFixed(2)}<small> / {maxMarks}</small></strong></div><div><strong>{accuracy}%</strong><span>accuracy</span></div><div><strong>{result.correct}</strong><span>correct</span></div><div><strong>{result.wrong}</strong><span>wrong</span></div><div><strong>{result.skipped}</strong><span>skipped</span></div></div>
    <section className="mock-wrong-answers"><h2>{wrongAnswers.length ? `Questions to review (${wrongAnswers.length} incorrect)` : 'No incorrect answers'}</h2>{wrongAnswers.length ? wrongAnswers.map(({ sectionName, questionNumber, question, response }) => <article key={question.id}><span className="review-outcome">INCORRECT · {sectionName} · QUESTION {questionNumber}</span>{question.stimulus && <div className="mock-stimulus">{question.stimulus}</div>}<strong>{question.question}</strong><span>Your answer: {question.options.find(option => option.id === response.answer)?.text}</span><span>Correct answer: {question.options.find(option => option.id === question.correctAnswer)?.text}</span><p>Solution: {question.solution}</p></article>) : <p className="no-wrong-answers"><CheckCircle2 size={15} />You answered every attempted question correctly.</p>}</section>
    <div className="mock-result-sections">{config.sections.map((item, index) => { const sectionAttempt = attempt[index]; const correct = sectionAttempt.questions.filter((question, questionNumber) => sectionAttempt.responses[questionNumber].answer === question.correctAnswer).length; const answered = sectionAttempt.responses.filter(response => response.answer).length; return <div key={item.id}><span>{item.name}</span><strong>{correct} / {item.questions} correct</strong><small>{answered} attempted</small></div> })}</div>
    <details className="mock-review"><summary>Review all {totalQuestions} answers and solutions</summary>{attempt.map((sectionAttempt, index) => <div className="mock-review-section" key={config.sections[index].id}><h3>{config.sections[index].name}</h3>{sectionAttempt.questions.map((question, questionNumber) => { const response = sectionAttempt.responses[questionNumber]; const outcome = !response.answer ? 'SKIPPED' : response.answer === question.correctAnswer ? 'CORRECT' : 'INCORRECT'; const userAnswer = question.options.find(option => option.id === response.answer)?.text || 'Not answered'; const correctAnswer = question.options.find(option => option.id === question.correctAnswer)?.text; const outcomeColor = outcome === 'CORRECT' ? '#438466' : outcome === 'SKIPPED' ? '#957530' : '#b85f54'; return <article key={question.id}><span className="review-outcome" style={{ color: outcomeColor }}>{outcome}</span><strong>{question.topic} · Question {questionNumber + 1}</strong>{question.stimulus && <div className="mock-stimulus">{question.stimulus}</div>}<span>Question: {question.question}</span><span>Your answer: {userAnswer}</span><span>Correct answer: {correctAnswer}</span><p>Solution: {question.solution}</p></article> })}</div>)}</details>
    <button className="button-primary" onClick={onExit}>Back to study desk<ArrowRight size={15} /></button>
  </section>

  const questionStatus = currentResponse ? currentResponse.answer ? currentResponse.marked ? 'answered-marked' : 'answered' : currentResponse.marked ? 'marked' : currentResponse.visited ? 'not-answered' : 'not-visited' : 'not-visited'
  const sectionAttempted = currentResponses.filter(response => response.answer).length
  const sectionAllAnswered = currentResponses.length > 0 && currentResponses.every(response => response.answer)
  const globalQuestionNumber = config.sections.slice(0, sectionIndex).reduce((sum, item) => sum + item.questions, 0) + questionIndex + 1

  return <section className="mock-test">
    <header className="mock-testbar"><div><div className="mock-test-kicker">{config.name.toUpperCase()} <span>/</span> SECTION {sectionIndex + 1} OF {config.sections.length}</div><h1>{section.name}</h1></div>{allQuestionsAnswered && <button className="button-primary mock-submit-all" onClick={() => setConfirmSubmit(true)}>Submit &amp; view result<ArrowRight size={14} /></button>}<div className={`mock-timer ${secondsLeft < 300 ? 'timer-warning' : ''}`}><Clock3 size={17} /><span>{formatTime(secondsLeft)}</span><small>remaining</small></div><button className="icon-button mock-fullscreen" onClick={toggleFullscreen} title={isFullscreen ? 'Exit full screen' : 'Enter full screen'} aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen'}>{isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}</button></header>
    <div className="mock-section-progress"><span style={{ width: `${(sectionIndex / config.sections.length) * 100}%` }} /></div>
    <div className="mock-exam-meta"><span>Question {questionIndex + 1} of {section.questions}</span><span>{sectionAttempted} answered in this section</span><span className="mock-difficulty-tag">{pattern.difficulty?.toUpperCase() || 'MIXED'}</span><span className="mock-global-number">Overall {globalQuestionNumber} / {totalQuestions}</span></div>
    <div className="mock-exam-layout"><div className="mock-question-column"><article className="mock-question-panel"><div className="mock-question-top"><span>{currentQuestion.topic}</span><span>{currentQuestion.expectedTime}s typical</span></div>{currentQuestion.stimulus && <div className="mock-stimulus">{currentQuestion.stimulus}</div>}<h2>{currentQuestion.question}</h2><div className="mock-options">{currentQuestion.options.map((option, index) => <button key={option.id} className={`mock-option ${currentResponse.answer === option.id ? 'chosen' : ''}`} onClick={() => updateResponse(response => ({ ...response, answer: option.id }))}><span>{String.fromCharCode(65 + index)}</span>{option.text}</button>)}</div></article>
      <div className="mock-controls"><button className="mock-secondary" onClick={() => moveToQuestion(questionIndex - 1)} disabled={questionIndex === 0}><ArrowLeft size={15} />Previous</button><button className="mock-secondary mark-review" onClick={() => updateResponse(response => ({ ...response, marked: !response.marked }))}><CircleHelp size={15} />{currentResponse.marked ? 'Unmark review' : 'Mark for review'}</button><button className="mock-secondary clear-response" onClick={() => updateResponse(response => ({ ...response, answer: null }))}><RotateCcw size={14} />Clear response</button>{sectionIndex === config.sections.length - 1 && questionIndex === section.questions - 1 ? <button className="button-primary save-next" onClick={() => setConfirmSubmit(true)}>Submit mock<Send size={14} /></button> : <button className="button-primary save-next" onClick={() => moveToQuestion(Math.min(questionIndex + 1, section.questions - 1))}>Save &amp; next<ArrowRight size={15} /></button>}{sectionAllAnswered && <button className="button-primary finish-section" onClick={finishSection}>{sectionIndex === sections.length - 1 ? 'Finish & submit' : 'Finish section'}<ArrowRight size={15} /></button>}</div>
      <div className="mock-exam-caution"><ShieldCheck size={14} />Your answers are held in this browser session. Sections cannot be revisited once their timer ends.</div>
    </div><aside className="mock-palette"><div className="palette-heading"><strong>Question palette</strong><span>{sectionAttempted}/{section.questions} answered</span></div><div className="palette-grid">{currentResponses.map((response, index) => { const status = response.answer ? response.marked ? 'answered-marked' : 'answered' : response.marked ? 'marked' : response.visited ? 'not-answered' : 'not-visited'; return <button key={index} aria-label={`Question ${index + 1}: ${STATUS_LABELS[status]}`} title={STATUS_LABELS[status]} className={`palette-button status-${status} ${questionIndex === index ? 'current' : ''}`} onClick={() => moveToQuestion(index)}>{index + 1}</button> })}</div><div className="palette-legend">{Object.entries(STATUS_LABELS).map(([status, label]) => <span key={status}><i className={`status-${status}`} />{label}</span>)}</div><div className="palette-note"><CheckCircle2 size={14} />{uniqueQuestions} questions in this preview's question bank.</div></aside></div>
    {confirmSubmit && <div className="mock-confirm-backdrop"><section className="mock-confirm" role="dialog" aria-modal="true" aria-labelledby="confirm-mock-submit"><button className="icon-button" onClick={() => setConfirmSubmit(false)} aria-label="Cancel submit"><X size={17} /></button><h2 id="confirm-mock-submit">Submit this mock?</h2><p>{allQuestionsAnswered ? `All ${totalQuestions} available questions have answers. Submit now to see your score and full solutions.` : `${result.correct + result.wrong} of ${totalQuestions} answered. Unanswered questions will receive zero marks.`}</p><div><button className="button-plain" onClick={() => setConfirmSubmit(false)}>Keep working</button><button className="button-primary" onClick={submitTest}>Submit &amp; view result<Send size={14} /></button></div></section></div>}
  </section>
}