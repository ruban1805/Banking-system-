import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, BookOpen, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Command, Compass, Flame, GraduationCap, Headphones, Home, LayoutGrid, ListChecks, LogIn, LogOut, Menu, Moon, MoreHorizontal, Search, Settings2, ShieldCheck, Sparkles, Sun, Target, Timer, Trophy, X } from 'lucide-react'
import questionBank from './seed/questions.json'
import { TOPIC_GROUPS } from './topics.js'
import { IBPS_CLERK_MAINS, IBPS_CLERK_PRELIMS, IBPS_PO_PRELIMS } from './config/examPatterns.js'
import MockExam from './MockExam.jsx'
import { AuthProvider, useAuth } from './auth/AuthContext.jsx'
import { saveLocalProgress } from './lib/progressStorage.js'
import './styles.css'
import './auth/auth.css'

const EXAMS = ['IBPS PO', 'IBPS Clerk', 'SBI PO', 'SBI Clerk', 'RRB PO', 'RRB Clerk']
const ICONS = { Quantitative: '01', Reasoning: '02', English: '03', 'General & financial awareness': '04', Computer: '05', Descriptive: '06' }
const COLOR = { Quantitative: 'mint', Reasoning: 'lavender', English: 'peach', 'General & financial awareness': 'yellow', Computer: 'blue', Descriptive: 'rose' }
const ALL_TOPICS = TOPIC_GROUPS.flatMap(group => group.topics.map(name => ({ name, section: group.section })))
const getSaved = key => { try { return JSON.parse(localStorage.getItem(key) || '[]') } catch { return [] } }
const save = (key, value) => saveLocalProgress(key, JSON.stringify(value))
const getLocalDateKey = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
const getDailyFocus = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('bankprep-daily-focus') || 'null')
    return saved?.date === getLocalDateKey() ? { date: saved.date, count: Math.min(10, Math.max(0, Number(saved.count) || 0)) } : { date: getLocalDateKey(), count: 0 }
  } catch {
    return { date: getLocalDateKey(), count: 0 }
  }
}

function App() {
  const { user, error: authError, syncStatus, signInWithGoogle, signOutUser, clearError } = useAuth()
  const [page, setPage] = useState('home')
  const [activeTopic, setActiveTopic] = useState(null)
  const [activeSection, setActiveSection] = useState('All topics')
  const [search, setSearch] = useState('')
  const [exam, setExam] = useState(localStorage.getItem('bankprep-exam') || 'IBPS PO')
  const [dark, setDark] = useState(localStorage.getItem('bankprep-theme') === 'dark')
  const [bookmarks, setBookmarks] = useState(() => getSaved('bankprep-bookmarks'))
  const [completed, setCompleted] = useState(() => getSaved('bankprep-completed'))
  const [mobileNav, setMobileNav] = useState(false)
  const [practice, setPractice] = useState(null)
  const [toast, setToast] = useState('')
  const [profileMenu, setProfileMenu] = useState(false)
  const [dailyFocus, setDailyFocus] = useState(getDailyFocus)

  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; saveLocalProgress('bankprep-theme', dark ? 'dark' : 'light') }, [dark])
  useEffect(() => { save('bankprep-bookmarks', bookmarks) }, [bookmarks])
  useEffect(() => { save('bankprep-completed', completed) }, [completed])
  useEffect(() => { saveLocalProgress('bankprep-exam', exam) }, [exam])
  useEffect(() => { if (!toast) return; const timeout = setTimeout(() => setToast(''), 2200); return () => clearTimeout(timeout) }, [toast])
  useEffect(() => {
    if (!profileMenu) return undefined
    const closeMenu = event => {
      if (!event.target.closest('.profile-menu-wrap')) setProfileMenu(false)
    }
    const closeOnEscape = event => {
      if (event.key === 'Escape') setProfileMenu(false)
    }
    document.addEventListener('pointerdown', closeMenu)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeMenu)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [profileMenu])

  const filteredTopics = useMemo(() => ALL_TOPICS.filter(topic => (activeSection === 'All topics' || topic.section === activeSection) && topic.name.toLowerCase().includes(search.toLowerCase())), [activeSection, search])
  const openTopic = topic => { setActiveTopic(topic); setPage('lesson'); setPractice(null); setMobileNav(false) }
  const startPractice = (topic, difficulty = 'All levels') => {
    const topicSeen = getSaved(`bankprep-seen-${topic.name}`)
    const globalSeen = getSaved('bankprep-practice-seen')
    const isFresh = item => !topicSeen.includes(item.id) && !globalSeen.includes(item.id)
    let options = questionBank.filter(item => item.topic === topic.name && (difficulty === 'All levels' || item.difficulty === difficulty))
    let pool = options.filter(isFresh)
    if (!pool.length) pool = questionBank.filter(item => item.section === topic.section && (difficulty === 'All levels' || item.difficulty === difficulty)).filter(isFresh)
    if (!pool.length) pool = questionBank.filter(item => item.section === topic.section).filter(isFresh)
    if (!pool.length) {
      setToast('You have answered every available question in this set. New questions will appear as the bank grows.')
      setPractice(null)
      return
    }
    const question = pool[Math.floor(Math.random() * pool.length)]
    setPractice({ topic, question: { ...question, options: shuffle(question.options) }, selected: null, revealed: false, difficulty })
  }
  const nextQuestion = () => startPractice(practice.topic, practice.difficulty)
  const addDailyFocus = () => {
    setDailyFocus(current => {
      const today = getLocalDateKey()
      const next = { date: today, count: current.date === today ? Math.min(10, current.count + 1) : 1 }
      saveLocalProgress('bankprep-daily-focus', JSON.stringify(next))
      return next
    })
  }
  const recordAnsweredQuestion = question => {
    if (!question) return
    const topicKey = `bankprep-seen-${practice.topic.name}`
    const topicSeen = getSaved(topicKey)
    const globalSeen = getSaved('bankprep-practice-seen')
    if (!topicSeen.includes(question.id)) save(topicKey, [...topicSeen, question.id])
    if (!globalSeen.includes(question.id)) save('bankprep-practice-seen', [...globalSeen, question.id])
    addDailyFocus()
    window.dispatchEvent(new CustomEvent('bankprep:lesson-progress', { detail: { topicName: practice.topic.name } }))
  }
  const toggleBookmark = topic => setBookmarks(current => current.includes(topic.name) ? current.filter(name => name !== topic.name) : [...current, topic.name])
  const markCompleted = topic => {
    const wasCompleted = completed.includes(topic.name)
    setCompleted(current => current.includes(topic.name) ? current.filter(name => name !== topic.name) : [...current, topic.name])
    if (!wasCompleted) addDailyFocus()
    setToast(wasCompleted ? 'Removed from completed topics' : 'Topic marked as complete')
  }
  const navigate = target => { setPage(target); setPractice(null); setActiveTopic(null); setMobileNav(false) }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#home" onClick={event => { event.preventDefault(); navigate('home') }}><span className="brand-symbol"><span /><span /><span /></span><span>bankprep<span className="brand-period">.</span></span></a>
      <button className="mobile-close icon-button" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={19} /></button>
      <div className="workspace-label">STUDY SPACE</div>
      <nav className="main-nav" aria-label="Main navigation">
        <button className={`nav-item ${page === 'home' ? 'active' : ''}`} onClick={() => navigate('home')}><Home size={18} /><span>Overview</span></button>
        <button className={`nav-item ${page === 'topics' || page === 'lesson' ? 'active' : ''}`} onClick={() => navigate('topics')}><BookOpen size={18} /><span>Learn & practice</span><ChevronRight className="nav-chevron" size={15} /></button>
        <button className={`nav-item ${page === 'clerk-prelims' ? 'active' : ''}`} onClick={() => navigate('clerk-prelims')}><Timer size={18} /><span>IBPS Clerk Prelims
           mock</span></button>
        <button className={`nav-item ${page === 'clerk-mains' ? 'active' : ''}`} onClick={() => navigate('clerk-mains')}><Timer size={18} /><span>IBPS Clerk Mains mock</span></button>
        <button className={`nav-item ${page === 'revision' ? 'active' : ''}`} onClick={() => navigate('revision')}><Bookmark size={18} /><span>Revision list</span>{bookmarks.length > 0 && <span className="nav-count">{bookmarks.length}</span>}</button>
        <button className="nav-item muted-nav" onClick={() => setToast('Study planner arrives in Phase 3')}><Compass size={18} /><span>Study planner</span><span className="soon">SOON</span></button>
      </nav>
      <div className="workspace-label section-label">YOUR SUBJECTS</div>
      <div className="section-nav">
        {TOPIC_GROUPS.map(group => <button key={group.section} className={`section-link ${activeSection === group.section ? 'selected' : ''}`} onClick={() => { setActiveSection(group.section); navigate('topics') }}><span className={`section-dot ${COLOR[group.section]}`} />{group.shortName}<span className="section-total">{group.topics.length}</span></button>)}
      </div>
      <div className="sidebar-bottom">
        <div className="focus-card"><div className="focus-head"><span className="focus-icon"><Flame size={15} /></span><span>Daily focus</span><span className="focus-days">{dailyFocus.count}/10</span></div><div className="focus-track"><span style={{ width: `${dailyFocus.count * 10}%` }} /></div><p>{dailyFocus.count >= 10 ? 'Daily focus complete.' : 'Small steps, strong scores.'}</p></div>
        <button className="nav-item settings-link" onClick={() => setToast('Settings are coming soon')}><Settings2 size={18} /><span>Settings</span></button>
        <div className="profile-row"><div className="avatar">{user?.displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'G'}</div><div className="profile-copy"><strong>{user?.displayName || user?.email || 'Guest learner'}</strong><span>{user ? syncStatus === 'syncing' ? 'Saving progress…' : syncStatus === 'error' ? 'Progress sync issue' : 'Synced to Google' : 'Sign in to sync progress'}</span></div><MoreHorizontal size={19} /></div>
      </div>
    </aside>
    {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}

    <main className="main-content">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={20} /></button><div className="breadcrumbs"><span>BankPrep</span><ChevronRight size={14} /><strong>{page === 'lesson' ? activeTopic?.name : page === 'topics' ? 'Learn & practice' : page === 'revision' ? 'Revision list' : page === 'mock' ? 'IBPS PO Mains mock' : page === 'mock-prelims' ? 'IBPS PO Prelims mock' : page === 'clerk-prelims' ? 'IBPS Clerk Prelims mock' : page === 'clerk-mains' ? 'IBPS Clerk Mains mock' : 'Overview'}</strong></div><div className="topbar-actions"><label className="exam-select-wrap"><GraduationCap size={16} /><select aria-label="Select target exam" value={exam} onChange={event => setExam(event.target.value)}>{EXAMS.map(item => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label><div className="profile-menu-wrap"><button className="profile-menu-trigger" onClick={() => setProfileMenu(current => !current)} aria-expanded={profileMenu} aria-haspopup="menu" aria-label="Open profile menu"><span className="top-avatar" aria-hidden="true">{(user?.displayName?.trim()[0] || user?.email?.trim()[0] || 'G').toUpperCase()}</span><ChevronDown className={profileMenu ? 'profile-chevron-open' : ''} size={14} /></button>{profileMenu && <div className="profile-menu" role="menu"><div className="profile-menu-user"><strong>{user?.displayName || user?.email || 'Guest learner'}</strong><span>{user ? syncStatus === 'syncing' ? 'Saving progress…' : syncStatus === 'error' ? 'Sync issue' : 'Synced to Google' : 'Sign in to sync progress'}</span></div><button role="menuitem" className="profile-menu-item" onClick={() => { setDark(value => !value); setProfileMenu(false) }}>{dark ? <Sun size={17} /> : <Moon size={17} />}<span>{dark ? 'Switch to light mode' : 'Switch to dark mode'}</span></button>{user ? <button role="menuitem" className="profile-menu-item" onClick={() => { setProfileMenu(false); signOutUser() }}><LogOut size={17} /><span>Sign out</span></button> : <button role="menuitem" className="profile-menu-item" onClick={() => { setProfileMenu(false); signInWithGoogle() }}><LogIn size={17} /><span>Sign in with Google</span></button>}</div>}</div></div></header>
      <div className="page-wrap">
        {authError && <div className="auth-feedback" role="alert"><span>{authError}</span><button className="icon-button" onClick={clearError} aria-label="Dismiss sign-in message"><X size={15} /></button></div>}
        {page === 'home' && <HomePage exam={exam} completed={completed} bookmarks={bookmarks} dailyFocus={dailyFocus} onBrowse={() => { setActiveSection('All topics'); navigate('topics') }} onStart={() => startPractice(ALL_TOPICS.find(item => questionBank.some(question => question.topic === item.name)) || ALL_TOPICS[0])} onOpenTopic={openTopic} onMock={() => navigate('mock')} />}
        {page === 'topics' && <TopicsPage topics={filteredTopics} groups={TOPIC_GROUPS} activeSection={activeSection} setActiveSection={setActiveSection} search={search} setSearch={setSearch} completed={completed} bookmarks={bookmarks} onOpen={openTopic} />}
        {page === 'lesson' && activeTopic && <LessonPage topic={activeTopic} completed={completed} bookmarked={bookmarks.includes(activeTopic.name)} onBookmark={() => toggleBookmark(activeTopic)} onComplete={() => markCompleted(activeTopic)} onPractice={startPractice} onBack={() => navigate('topics')} />}
        {page === 'mock' && <MockExam onExit={() => navigate('home')} />}
        {page === 'mock-prelims' && <MockExam pattern={IBPS_PO_PRELIMS} onExit={() => navigate('home')} />}
        {page === 'clerk-prelims' && <MockExam pattern={IBPS_CLERK_PRELIMS} onExit={() => navigate('home')} />}
        {page === 'clerk-mains' && <MockExam pattern={IBPS_CLERK_MAINS} onExit={() => navigate('home')} />}
        {page === 'revision' && <RevisionPage bookmarks={bookmarks} topics={ALL_TOPICS} onOpen={openTopic} onRemove={topic => toggleBookmark(topic)} onBrowse={() => navigate('topics')} />}
      </div>
      <footer className="page-footer"><span>Made for the next version of you.</span><span><ShieldCheck size={14} />{user ? ' Your progress syncs to your Google account' : ' Your progress stays on this device'}</span></footer>
    </main>
    {practice && <PracticeModal practice={practice} onSelect={answer => setPractice(current => {
      if (!current.revealed) recordAnsweredQuestion(current.question)
      return { ...current, selected: answer, revealed: true }
    })} onNext={nextQuestion} onClose={() => setPractice(null)} />}
    {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
  </div>
}

function AppRoot() {
  const { loading, user, error, clearError, isConfigured, signInWithGoogle } = useAuth()
  const [guestMode, setGuestMode] = useState(false)
  if (loading) return <div className="auth-loading" role="status">Loading your study space…</div>
  if (!user && !guestMode) {
    return <SignInPage
      error={error}
      isConfigured={isConfigured}
      onClearError={clearError}
      onContinueAsGuest={() => setGuestMode(true)}
      onSignIn={signInWithGoogle}
    />
  }
  return <App key={user?.uid || 'guest'} />
}

function SignInPage({ error, isConfigured, onClearError, onContinueAsGuest, onSignIn }) {
  return <main className="sign-in-page">
    <section className="sign-in-card" aria-labelledby="sign-in-title">
      <a className="sign-in-brand" href="#home" aria-label="BankPrep home">
        <span className="brand-symbol"><span /><span /><span /></span>
        <span>bankprep<span className="brand-period">.</span></span>
      </a>
      <div className="sign-in-eyebrow"><ShieldCheck size={14} /> YOUR PERSONAL STUDY SPACE</div>
      <h1 id="sign-in-title">Sign in to keep<br />your progress.</h1>
      <p className="sign-in-copy">Use your own Google account to save your study progress and pick up where you left off on another visit.</p>
      <button className="google-sign-in" onClick={onSignIn} disabled={!isConfigured}>
        <span className="google-mark">G</span>
        Continue with Google
        <LogIn size={17} />
      </button>
      {!isConfigured && <p className="sign-in-setup" role="status">Google sign-in needs to be set up by the site owner in Firebase before it can be used.</p>}
      {error && <div className="auth-feedback" role="alert">
        <span>{error}</span>
        <button className="icon-button" onClick={onClearError} aria-label="Dismiss sign-in message"><X size={15} /></button>
      </div>}
      <div className="sign-in-privacy"><ShieldCheck size={15} /><span>Google handles your sign-in securely. BankPrep never asks for or stores your Google password.</span></div>
      <div className="sign-in-divider"><span>or</span></div>
      <button className="guest-sign-in" onClick={onContinueAsGuest}>Continue as a guest</button>
      <p className="sign-in-footnote">Guest progress stays on this device. You can connect a Google account later.</p>
    </section>
  </main>
}

function Root() {
  return <AuthProvider><AppRoot /></AuthProvider>
}

function shuffle(items) { return [...items].sort(() => Math.random() - 0.5) }

function HomePage({ exam, completed, bookmarks, dailyFocus, onBrowse, onStart, onOpenTopic, onMock }) {
  const featured = ['Simplification', 'Puzzles (Floor, Box, Day/Month)', 'Reading Comprehension', 'Banking Awareness (RBI, NABARD, SEBI, IRDAI, SIDBI, EXIM)'].map(name => ALL_TOPICS.find(item => item.name === name)).filter(Boolean)
  return <>
    <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR PREP, IN ONE PLACE</div><h1>A little sharper<br /><span>every day.</span></h1><p className="welcome-copy">A calm space to learn the concepts, build your speed, and feel ready for exam day.</p><div className="welcome-buttons"><button className="button-primary" onClick={onStart}><Target size={17} />Start a practice question<ArrowRight size={16} /></button><button className="button-plain" onClick={onBrowse}>Explore topics<ArrowRight size={16} /></button></div></div><div className="hero-art" aria-label="Illustration of a study plan"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-stamp"><Sparkles size={16} /><span>YOUR {exam.toUpperCase()} JOURNEY</span></div><div className="hero-note note-top"><span className="note-mark green-mark"><Check size={14} /></span><div><strong>Concepts first</strong><span>Build real understanding</span></div></div><div className="hero-note note-bottom"><span className="note-mark blue-mark"><Timer size={14} /></span><div><strong>Practice at your pace</strong><span>One question at a time</span></div></div><div className="hero-orb"><div className="orb-inner"><span className="orb-number">01</span><span className="orb-word">PREP<br />WITH<br />PURPOSE</span></div><span className="orb-sparkle">✳</span></div></div></section>
    <section className="stats-strip" aria-label="Study progress"><div className="stat-item"><span className="stat-icon blue-stat"><BookOpen size={17} /></span><div><strong>{completed.length}<small> topics</small></strong><span>completed</span></div></div><div className="stat-item"><span className="stat-icon green-stat"><CheckCircle2 size={17} /></span><div><strong>{questionBank.length}<small>+</small></strong><span>starter questions</span></div></div><div className="stat-item"><span className="stat-icon orange-stat"><Bookmark size={17} /></span><div><strong>{bookmarks.length}</strong><span>saved to revise</span></div></div><div className="stat-note"><span className="note-arrow"><ArrowUpRight size={16} /></span><span>Steady practice beats<br />last-minute cramming.</span></div></section>
    <section className="section-block"><div className="section-heading"><div><div className="eyebrow">A GOOD PLACE TO BEGIN</div><h2>Pick up where it matters</h2></div><button className="text-action" onClick={onBrowse}>View all topics <ArrowRight size={15} /></button></div><div className="featured-grid">{featured.map((topic, index) => <button className={`featured-card ${COLOR[topic.section]}`} key={topic.name} onClick={() => onOpenTopic(topic)}><div className="featured-top"><span className="featured-index">{String(index + 1).padStart(2, '0')} / START HERE</span><span className="arrow-chip"><ArrowUpRight size={16} /></span></div><div className="featured-copy"><span className="featured-section">{topic.section}</span><strong>{topic.name}</strong></div><div className="featured-footer"><span>Concept notes + practice</span><span className="featured-arrow"><ArrowDownRight size={17} /></span></div></button>)}</div></section>
    <section className="lower-grid"><div className="section-block subjects-block"><div className="section-heading"><div><div className="eyebrow">THE FULL SYLLABUS</div><h2>Build your foundation</h2></div><button className="small-link" onClick={onBrowse}>Browse all <ArrowRight size={14} /></button></div><div className="subject-list">{TOPIC_GROUPS.slice(0, 4).map(group => <button className="subject-row" key={group.section} onClick={onBrowse}><span className={`subject-symbol ${COLOR[group.section]}`}>{ICONS[group.section]}</span><span className="subject-name"><strong>{group.shortName}</strong><small>{group.topics.slice(0, 3).join(' · ')}</small></span><span className="subject-count">{group.topics.length} topics</span><ChevronRight size={16} /></button>)}</div></div><aside className="daily-card"><div className="daily-top"><span className="daily-icon"><Flame size={17} /></span><span>YOUR DAILY PRACTICE</span><span className="daily-tag">{dailyFocus.count}/10 COMPLETE</span></div><h3>Consistency<br />is a superpower.</h3><p>Complete topic lessons or answer practice questions to grow today's focus score.</p><div className="daily-bottom"><span className="daily-progress">{Array.from({ length: 10 }, (_, index) => <i key={index} style={{ background: index < dailyFocus.count ? '#6dc8a1' : '#ffffff35' }} />)}</span><span>{dailyFocus.count >= 10 ? 'Goal complete' : 'Build a small habit'}</span></div></aside></section>
    <section className="bottom-banner"><span className="banner-illustration"><Trophy size={20} /></span><div><strong>Ready for the full-length challenge?</strong><span>IBPS PO Mains · 150 questions · 180 minutes · Difficult</span></div><button onClick={onMock}>View mock pattern <ArrowRight size={15} /></button></section>
  </>
}

function TopicsPage({ topics, groups, activeSection, setActiveSection, search, setSearch, completed, bookmarks, onOpen }) {
  return <div className="topics-page"><div className="page-intro"><div><div className="eyebrow"><span className="eyebrow-dot" /> THE COMPLETE SYLLABUS</div><h1>Learn at your<br /><span>own pace.</span></h1><p>Clear concepts, useful shortcuts, and practice that sticks.</p></div><div className="topic-total"><strong>{ALL_TOPICS.length}</strong><span>topics to master</span></div></div><div className="topic-toolbar"><label className="topic-search"><Search size={17} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search topics..." /><kbd><Command size={11} /> K</kbd></label><div className="filter-tabs"><button className={activeSection === 'All topics' ? 'selected' : ''} onClick={() => setActiveSection('All topics')}>All topics</button>{groups.map(group => <button key={group.section} className={activeSection === group.section ? 'selected' : ''} onClick={() => setActiveSection(group.section)}>{group.shortName}</button>)}</div></div>{groups.filter(group => activeSection === 'All topics' || group.section === activeSection).map(group => { const items = topics.filter(topic => topic.section === group.section); if (!items.length) return null; return <section className="topic-group" key={group.section}><div className="topic-group-heading"><span className={`subject-symbol ${COLOR[group.section]}`}>{ICONS[group.section]}</span><div><h2>{group.section}</h2><p>{group.description}</p></div><span className="group-count">{items.length} topics</span></div><div className="topic-grid">{items.map((topic, index) => <button key={topic.name} className="topic-tile" onClick={() => onOpen(topic)}><span className="topic-number">{String(index + 1).padStart(2, '0')}</span><span className="topic-tile-copy"><strong>{topic.name}</strong><small>{bookmarks.includes(topic.name) ? 'Saved for revision' : completed.includes(topic.name) ? 'Completed' : 'Learn the concept'}</small></span>{completed.includes(topic.name) ? <CheckCircle2 className="topic-done" size={17} /> : <ChevronRight className="topic-chevron" size={16} />}</button>)}</div></section> })}{topics.length === 0 && <div className="empty-state"><Search size={22} /><strong>No topics found</strong><span>Try a different search or subject.</span></div>}</div>
}

function LessonPage({ topic, completed, bookmarked, onBookmark, onComplete, onPractice, onBack }) {
  const [difficulty, setDifficulty] = useState('All levels')
  const progressKey = `bankprep-topic-progress-${topic.name}`
  const [progress, setProgress] = useState(() => {
    if (completed.includes(topic.name)) return 100
    const saved = Number(localStorage.getItem(progressKey) || 25)
    return Math.min(100, Math.max(25, saved))
  })
  useEffect(() => {
    const key = `bankprep-topic-progress-${topic.name}`
    if (completed.includes(topic.name)) {
      setProgress(100)
      saveLocalProgress(key, '100')
      return
    }
    setProgress(current => {
      const next = Math.max(25, current)
      saveLocalProgress(key, String(next))
      return next
    })
  }, [topic.name, completed])
  useEffect(() => {
    const addPracticeProgress = event => {
      if (event.detail?.topicName !== topic.name) return
      setProgress(current => {
        const next = Math.min(100, current + 25)
        saveLocalProgress(progressKey, String(next))
        return next
      })
    }
    window.addEventListener('bankprep:lesson-progress', addPracticeProgress)
    return () => window.removeEventListener('bankprep:lesson-progress', addPracticeProgress)
  }, [progressKey, topic.name])
  useEffect(() => {
    const card = document.querySelector('.lesson-progress-card')
    if (!card) return undefined
    const ring = card.querySelector('.progress-ring')
    const ringText = ring?.querySelector('span')
    const status = card.querySelector('.progress-top span:last-child')
    const message = card.querySelector(':scope > p')
    if (ring) ring.style.background = `conic-gradient(#4b9e79 ${progress * 3.6}deg,#edf0f3 0)`
    if (ringText) ringText.innerHTML = `${progress}<small>%</small>`
    if (status) status.textContent = progress >= 100 ? 'DONE' : 'IN PROGRESS'
    if (message) message.textContent = progress >= 100 ? 'Nice work. Keep the momentum going.' : 'Make this topic yours, one step at a time.'
  }, [progress])
  useEffect(() => {
    const examples = document.querySelectorAll('.lesson-main .example-card')
    const seen = new WeakSet()
    const handleOpen = event => {
      if (!event.currentTarget.open || seen.has(event.currentTarget)) return
      seen.add(event.currentTarget)
      advanceExampleProgress()
    }
    examples.forEach(example => example.addEventListener('toggle', handleOpen))
    return () => examples.forEach(example => example.removeEventListener('toggle', handleOpen))
  }, [topic.name])
  const group = TOPIC_GROUPS.find(item => item.section === topic.section)
  const questions = questionBank.filter(item => item.topic === topic.name)
  const examples = questions.slice(0, 3)
  const tips = getLesson(topic)
  const advanceExampleProgress = () => {
    setProgress(current => {
      const next = Math.min(100, current + 25)
      saveLocalProgress(progressKey, String(next))
      return next
    })
  }
  const handleComplete = () => {
    onComplete()
    setProgress(100)
    saveLocalProgress(progressKey, '100')
  }
  return <div className="lesson-page"><button className="back-link" onClick={onBack}><ArrowLeft size={15} /> All topics</button><div className="lesson-title-row"><div><div className="eyebrow"><span className={`section-dot ${COLOR[topic.section]}`} /> {group?.section.toUpperCase()} <span className="eyebrow-divider">/</span> LEARN</div><h1>{topic.name}</h1><p>{tips.intro}</p></div><button className={`icon-button bookmark-button ${bookmarked ? 'is-bookmarked' : ''}`} onClick={onBookmark} aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark topic'} title={bookmarked ? 'Remove bookmark' : 'Bookmark topic'}><Bookmark size={19} fill={bookmarked ? 'currentColor' : 'none'} /></button></div><div className="lesson-layout"><div className="lesson-main"><section className="lesson-card concept-card"><div className="card-kicker"><span className="kicker-symbol"><BookOpen size={15} /></span> THE IDEA</div><h2>Understand the concept</h2><p>{tips.concept}</p><div className="key-idea"><Sparkles size={16} /><span>{tips.key}</span></div></section><section className="lesson-card shortcut-card"><div className="card-kicker"><span className="kicker-symbol shortcut-symbol"><Command size={14} /></span> QUICK REFERENCE</div><h2>Formula &amp; useful approach</h2><div className="formula-box"><span>{tips.formula}</span><span className="formula-note">{tips.shortcut}</span></div></section><section className="examples-section"><div className="examples-heading"><div><div className="eyebrow">LEARN BY DOING</div><h2>Worked examples</h2></div><span className="example-count">{examples.length ? `${examples.length} examples` : 'Practice examples coming soon'}</span></div>{examples.length ? <div className="example-stack">{examples.map((question, index) => <ExampleCard key={question.id} question={question} index={index} />)}</div> : <div className="empty-examples"><CircleHelp size={20} /><span>We're adding worked examples for this topic. Explore the concept notes above and browse practice questions from the same section.</span></div>}</section><div className="practice-launch"><div className="difficulty-control" role="group" aria-label="Choose practice difficulty">{['All levels', 'Easy', 'Medium', 'Hard'].map(level => <button key={level} className={difficulty === level ? 'selected' : ''} aria-pressed={difficulty === level} onClick={() => setDifficulty(level)}>{level}</button>)}</div><button className="button-primary start-practice" onClick={() => onPractice(topic, difficulty)}><Target size={17} />Start practice<ArrowRight size={16} /></button></div></div><aside className="lesson-side"><div className="lesson-progress-card"><div className="progress-top"><span>YOUR PROGRESS</span><span>{completed.includes(topic.name) ? 'DONE' : 'IN PROGRESS'}</span></div><div className="progress-ring"><span>{completed.includes(topic.name) ? '100' : '0'}<small>%</small></span></div><p>{completed.includes(topic.name) ? 'Nice work. Keep the momentum going.' : 'Make this topic yours, one step at a time.'}</p><button className={`complete-button ${completed.includes(topic.name) ? 'done' : ''}`} onClick={onComplete}>{completed.includes(topic.name) ? <><Check size={15} />Completed</> : 'Mark as completed'}</button></div><div className="side-tip"><span className="tip-icon"><Sparkles size={15} /></span><strong>A small reminder</strong><p>{tips.reminder}</p></div><div className="side-meta"><span><Clock3 size={15} />Typical study time</span><strong>8–12 minutes</strong><span><ListChecks size={15} />Practice questions</span><strong>{questions.length || 'Coming soon'}</strong></div></aside></div></div>
}

function ExampleCard({ question, index, onOpen }) {
  return <details className="example-card" open={index === 0} onToggle={event => { if (event.currentTarget.open) onOpen?.() }}><summary><span className={`difficulty-dot ${question.difficulty.toLowerCase()}`} /><span className="example-difficulty">{question.difficulty}</span><span className="example-question">{question.question}</span><ChevronDown className="example-chevron" size={16} /></summary><div className="example-body"><div className="example-answer"><span>ANSWER</span><strong>{question.options.find(option => option.id === question.correctAnswer)?.text}</strong></div><p>{question.solution}</p>{question.shortcut && <div className="example-shortcut"><Sparkles size={14} /><span>{question.shortcut}</span></div>}</div></details>
}

function PracticeModal({ practice, onSelect, onNext, onClose }) {
  const { question } = practice
  const selectedOption = question.options.find(option => option.id === practice.selected)
  return <div className="modal-backdrop" role="presentation" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="practice-modal" role="dialog" aria-modal="true" aria-labelledby="practice-title"><header className="practice-header"><div><div className="practice-label"><span className="practice-live" /> TOPIC PRACTICE <span className="eyebrow-divider">/</span> {practice.topic.name.toUpperCase()}</div><h2 id="practice-title">Take your time. Get it right.</h2></div><button className="icon-button" onClick={onClose} aria-label="Close practice"><X size={19} /></button></header><div className="practice-meta"><span className={`difficulty-pill ${question.difficulty.toLowerCase()}`}>{question.difficulty}</span><span><Clock3 size={14} />About {question.expectedTime} sec</span><span className="practice-no">Question for you</span></div><div className="practice-question">{question.question}</div><div className="answer-options">{question.options.map((option, index) => { const isCorrect = option.id === question.correctAnswer; const isSelected = option.id === practice.selected; return <button key={option.id} className={`answer-option ${practice.revealed && isCorrect ? 'answer-correct' : ''} ${practice.revealed && isSelected && !isCorrect ? 'answer-wrong' : ''}`} disabled={practice.revealed} onClick={() => onSelect(option.id)}><span className="option-letter">{String.fromCharCode(65 + index)}</span><span>{option.text}</span>{practice.revealed && isCorrect && <CheckCircle2 size={17} />}{practice.revealed && isSelected && !isCorrect && <X size={17} />}</button> })}</div>{practice.revealed && <div className={`solution-panel ${selectedOption?.id === question.correctAnswer ? 'solution-good' : 'solution-review'}`}><div className="solution-title">{selectedOption?.id === question.correctAnswer ? <CheckCircle2 size={17} /> : <CircleHelp size={17} />}{selectedOption?.id === question.correctAnswer ? 'That’s correct.' : 'Not quite. Here’s the method.'}</div><p>{question.solution}</p>{question.shortcut && <div className="solution-shortcut"><Sparkles size={14} /><span>{question.shortcut}</span></div>}</div>}<footer className="practice-footer"><span><ShieldCheck size={15} />Untimed · Learn as you go</span>{practice.revealed ? <button className="button-primary" onClick={onNext}>Next question<ArrowRight size={15} /></button> : <button className="button-plain" onClick={onClose}>Come back later</button>}</footer></section></div>
}

function RevisionPage({ bookmarks, topics, onOpen, onRemove, onBrowse }) {
  const savedTopics = bookmarks.map(name => topics.find(topic => topic.name === name)).filter(Boolean)
  return <div className="revision-page"><div className="eyebrow"><span className="eyebrow-dot" /> YOUR PERSONAL COLLECTION</div><div className="revision-heading"><div><h1>Keep the important<br /><span>bits close.</span></h1><p>Your bookmarked topics are ready whenever you want to revisit them.</p></div><span className="revision-count"><Bookmark size={17} />{savedTopics.length} saved</span></div>{savedTopics.length ? <div className="revision-list">{savedTopics.map(topic => <div className="revision-row" key={topic.name}><span className={`subject-symbol ${COLOR[topic.section]}`}>{ICONS[topic.section]}</span><button className="revision-topic" onClick={() => onOpen(topic)}><strong>{topic.name}</strong><span>{topic.section}</span></button><button className="small-link" onClick={() => onOpen(topic)}>Review <ArrowRight size={14} /></button><button className="icon-button remove-bookmark" onClick={() => onRemove(topic)} aria-label={`Remove ${topic.name} from revision list`}><X size={16} /></button></div>)}</div> : <div className="empty-state revision-empty"><Bookmark size={23} /><strong>Your revision list is waiting</strong><span>Save topics as you learn, and they’ll show up here.</span><button className="button-primary" onClick={onBrowse}>Browse topics<ArrowRight size={15} /></button></div>}</div>
}

function getLesson(topic) {
  const section = TOPIC_GROUPS.find(group => group.section === topic.section)
  const exact = {
    'Simplification': { intro: 'Make arithmetic feel lighter by following the order of operations and spotting easy number pairs.', concept: 'Simplification questions test how quickly and accurately you can evaluate an expression. Follow brackets, powers, division, multiplication, addition and subtraction in that order. Work left to right when operations share priority.', key: 'Respect the order of operations before reaching for a shortcut.', formula: 'Brackets → Orders → Division / Multiplication → Addition / Subtraction', shortcut: 'Cancel factors before multiplying; estimate first to catch calculation slips.', reminder: 'Accuracy is your foundation. Speed follows once each step feels familiar.' },
    'Percentage': { intro: 'Build a reliable feel for “out of 100” and the quick conversions that show up everywhere.', concept: 'A percentage expresses a quantity per hundred. Convert between fractions, decimals and percentages to simplify calculations, then apply the rate to the base value. For successive changes, apply each change to the updated value.', key: 'A percentage change always uses the current base, not automatically the original.', formula: 'x% of y = (x × y) / 100', shortcut: 'Swap: 16% of 25 = 25% of 16. Use fraction equivalents such as 25% = 1/4.', reminder: 'Identify the base amount before calculating a percentage change.' },
    'Average': { intro: 'Use totals and counts to understand averages, missing values, and changing groups.', concept: 'The arithmetic mean is the total of all observations divided by their count. When a value changes or a group joins, update the total and count rather than averaging averages directly.', key: 'Average × number of values gives you the total.', formula: 'Average = Sum of observations / Number of observations', shortcut: 'For equal-sized groups, combine their averages by taking a weighted average.', reminder: 'Track both the total and the number of items when a group changes.' },
    'Ratio & Proportion': { intro: 'Compare quantities clearly, then scale parts without losing the relationship.', concept: 'A ratio compares quantities in the same units. Simplify it by dividing each term by a common factor. In a proportion, equivalent ratios can be solved by cross-multiplication.', key: 'Convert units first; a ratio only compares like with like.', formula: 'a : b = c : d  ⇒  a × d = b × c', shortcut: 'If a total is split in the ratio a:b, one part is total / (a+b).', reminder: 'Write down what each part of the ratio represents before scaling.' },
    'Number Series': { intro: 'Look for a consistent rule connecting each term to the next.', concept: 'Compare adjacent differences first. If they do not follow a simple pattern, compare ratios, alternating positions, squares, cubes, or differences of differences. Test the suspected rule across every term.', key: 'Check the whole sequence, not just the first pair that looks promising.', formula: 'Differences → Ratios → Alternating terms → Powers / mixed patterns', shortcut: 'Write first differences beneath the sequence to reveal hidden patterns.', reminder: 'Confirm your rule against at least three transitions before choosing.' },
    'Syllogism': { intro: 'Translate statements into simple sets and judge only what must be true.', concept: 'Syllogisms describe relationships between groups. Represent the statements with circles or a compact Venn diagram. A conclusion follows only when it is guaranteed by the given statements; outside knowledge does not count.', key: 'Possible is not the same as definite.', formula: 'All A are B ⇒ A is inside B · No A are B ⇒ sets do not overlap', shortcut: 'Draw the smallest diagram that satisfies all statements, then test each conclusion.', reminder: 'Do not assume that a relationship reverses: “all A are B” does not mean “all B are A.”' },
    'Inequality': { intro: 'Follow the direction of each comparison carefully and connect only what is certain.', concept: 'Combine linked inequalities by matching the shared term. A chain such as A > B ≥ C tells you A > C, but a broken chain or conflicting directions may not establish a relationship.', key: 'Reverse the comparison when multiplying or dividing both sides by a negative number.', formula: 'A > B and B ≥ C ⇒ A > C', shortcut: 'Replace each relation with a sign and trace the chain left to right.', reminder: 'When the chain breaks, the relationship may be impossible to determine.' },
    'Profit & Loss': { intro: 'Keep cost price, selling price, and percentage bases distinct.', concept: 'Profit or loss is the difference between selling price and cost price. The percentage is calculated on cost price unless another base is explicitly stated.', key: 'Profit % is based on cost price, not selling price.', formula: 'Profit % = (SP − CP) / CP × 100', shortcut: 'For a p% profit, SP = CP × (100+p)/100.', reminder: 'Label CP and SP before substituting numbers into a formula.' },
    'Simple & Compound Interest': { intro: 'Compare growth on a fixed principal with growth on an accumulating balance.', concept: 'Simple interest is calculated on the original principal throughout. Compound interest adds earned interest to the balance at each compounding period, so later interest can be larger.', key: 'Match the rate period to the number of compounding periods.', formula: 'SI = PRT / 100 · Compound amount = P(1 + r/100)ᵗ', shortcut: 'For two years, CI − SI = P(r/100)² when compounded annually.', reminder: 'Check whether the question asks for interest earned or the final amount.' },
  }
  if (exact[topic.name]) return exact[topic.name]
  const isQuant = topic.section === 'Quantitative Aptitude'
  const isReason = topic.section === 'Reasoning Ability'
  const isEnglish = topic.section === 'English Language'
  const isAwareness = topic.section === 'General & Financial Awareness'
  const intro = isQuant ? `Build confidence in ${topic.name.toLowerCase()} by identifying what is given, choosing a clean method, and checking the result.` : isReason ? `Approach ${topic.name.toLowerCase()} with a clear structure: record the clues, follow the relationships, and verify your conclusion.` : isEnglish ? `Strengthen ${topic.name.toLowerCase()} with context, careful reading, and a consistent rule for checking your choice.` : isAwareness ? `Connect key facts in ${topic.name.toLowerCase()} to their purpose, institutions, and practical context.` : `Learn the essentials of ${topic.name.toLowerCase()} with a simple framework and deliberate practice.`
  return { intro, concept: section?.description || `Work through ${topic.name} by breaking the question into smaller steps. First identify what is asked, then select the rule or method that fits, and verify the result against the original question.`, key: isQuant ? 'Write down the known values and the quantity you need before choosing a formula.' : isReason ? 'Organize the given clues first; do not add assumptions that the question does not state.' : isEnglish ? 'Read the full sentence or passage before deciding; context often changes the answer.' : 'Learn the core terms and why they matter, then use questions to strengthen recall.', formula: isQuant ? 'Identify known values → Choose a relationship → Calculate → Check' : isReason ? 'Record clues → Connect relationships → Test each possibility → Verify' : isEnglish ? 'Read for context → Apply the language rule → Check the complete sentence' : isAwareness ? 'Institution / concept → Core role → Key terms → Current relevance' : 'Understand the rule → Apply it carefully → Review the result', shortcut: isQuant ? 'Estimate the expected range before calculating to catch errors early.' : isReason ? 'Use a small table or diagram when several conditions interact.' : isEnglish ? 'Eliminate choices that conflict with the sentence’s meaning or grammar.' : 'Group related facts together and revisit them with spaced practice.', reminder: isAwareness ? 'Keep track of dates and sources when revising current affairs.' : 'Build accuracy first, then repeat the same method until it becomes quick.' }
}

const root = import.meta.hot?.data.root ?? createRoot(document.getElementById('root'))
if (import.meta.hot) import.meta.hot.data.root = root
root.render(<React.StrictMode><Root /></React.StrictMode>)