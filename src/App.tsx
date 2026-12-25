import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import {
  Activity, ArrowRight, ArrowUpRight, Bell, BookOpen,
  CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, Clock3, Compass, FileText, Flame, Focus, GraduationCap,
  LayoutDashboard, ListChecks, Menu, MessageCircle, MoreHorizontal, Pause,
  Play, Plus, RotateCcw, Send, Settings, Sparkles, Target, Timer, Upload,
  X, Zap,
} from 'lucide-react'
import './App.css'

type Page = 'Dashboard' | 'My Syllabus' | 'AI Planner' | 'Study Calendar' | 'Focus Mode' | 'AI Study Assistant' | 'Progress & Analytics' | 'Examinations' | 'Settings'
type TopicStatus = 'pending' | 'completed'
type SessionStatus = 'scheduled' | 'completed' | 'missed'
type Topic = { id: string; subject: string; title: string; difficulty: 'Easy' | 'Medium' | 'Hard'; important: boolean; minutes: number; status: TopicStatus }
type StudySession = { id: string; topicId: string; subject: string; title: string; date: string; time: string; minutes: number; status: SessionStatus; kind: 'Study' | 'Revision' | 'Mock test' }
type Exam = { id: string; subject: string; date: string; label: string; color: string }
type AppData = { topics: Topic[]; sessions: StudySession[]; exams: Exam[]; goal: number; focusMinutes: number; breakMinutes: number; studentName: string; academicProgram: string; studyDays: string }
type ChatMessage = { role: 'assistant' | 'user'; text: string }

const navGroups: { label: string; items: { name: Page; icon: typeof LayoutDashboard }[] }[] = [
  { label: 'WORKSPACE', items: [{ name: 'Dashboard', icon: LayoutDashboard }, { name: 'My Syllabus', icon: BookOpen }, { name: 'AI Planner', icon: Sparkles }, { name: 'Study Calendar', icon: CalendarDays }] },
  { label: 'YOUR STUDY', items: [{ name: 'Focus Mode', icon: Focus }, { name: 'AI Study Assistant', icon: MessageCircle }, { name: 'Progress & Analytics', icon: Activity }, { name: 'Examinations', icon: GraduationCap }] },
]
const subjectColors: Record<string, string> = { Mathematics: '#a78bfa', Physics: '#62c5d7', Chemistry: '#fb9c70', Biology: '#86c795', English: '#e1b96b' }
const colorFor = (subject: string) => subjectColors[subject] ?? '#a78bfa'
const todayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const addDays = (days: number) => { const date = new Date(); date.setDate(date.getDate() + days); return todayKey(date) }
const prettyDate = (key: string, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) => new Date(`${key}T12:00:00`).toLocaleDateString('en-US', options)
const currentDate = () => new Date()
const formatCurrentDate = (options: Intl.DateTimeFormatOptions) => currentDate().toLocaleDateString('en-US', options)
const weeklyMinutes = (data: AppData) => data.sessions.filter(session => session.status === 'completed' && session.date >= addDays(-6) && session.date <= todayKey()).reduce((sum, session) => sum + session.minutes, 0)
const weeklyHoursLabel = (data: AppData) => (weeklyMinutes(data) / 60).toFixed(1)
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase()
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

const demoData: AppData = {
  topics: [
    { id: 'm1', subject: 'Mathematics', title: 'Differential equations', difficulty: 'Hard', important: true, minutes: 60, status: 'pending' },
    { id: 'm2', subject: 'Mathematics', title: 'Integration techniques', difficulty: 'Medium', important: true, minutes: 45, status: 'completed' },
    { id: 'm3', subject: 'Mathematics', title: 'Sequences & series', difficulty: 'Medium', important: false, minutes: 40, status: 'pending' },
    { id: 'p1', subject: 'Physics', title: 'Electromagnetic induction', difficulty: 'Hard', important: true, minutes: 55, status: 'pending' },
    { id: 'p2', subject: 'Physics', title: 'Wave optics', difficulty: 'Medium', important: false, minutes: 40, status: 'completed' },
    { id: 'c1', subject: 'Chemistry', title: 'Chemical kinetics', difficulty: 'Medium', important: true, minutes: 45, status: 'pending' },
    { id: 'c2', subject: 'Chemistry', title: 'Coordination compounds', difficulty: 'Hard', important: true, minutes: 55, status: 'pending' },
    { id: 'b1', subject: 'Biology', title: 'Genetics & inheritance', difficulty: 'Medium', important: false, minutes: 45, status: 'completed' },
    { id: 'e1', subject: 'English', title: 'Literary analysis', difficulty: 'Easy', important: false, minutes: 30, status: 'pending' },
  ],
  sessions: [
    { id: 's0a', topicId: 'm2', subject: 'Mathematics', title: 'Integration techniques', date: addDays(-2), time: '10:00', minutes: 40, status: 'completed', kind: 'Revision' },
    { id: 's0b', topicId: 'p2', subject: 'Physics', title: 'Wave optics', date: addDays(-4), time: '14:00', minutes: 45, status: 'completed', kind: 'Study' },
    { id: 's0c', topicId: 'b1', subject: 'Biology', title: 'Genetics & inheritance', date: addDays(-6), time: '11:00', minutes: 45, status: 'completed', kind: 'Study' },
    { id: 's1', topicId: 'm1', subject: 'Mathematics', title: 'Differential equations', date: addDays(0), time: '09:00', minutes: 60, status: 'scheduled', kind: 'Study' },
    { id: 's2', topicId: 'p1', subject: 'Physics', title: 'Electromagnetic induction', date: addDays(0), time: '10:30', minutes: 55, status: 'scheduled', kind: 'Study' },
    { id: 's3', topicId: 'c1', subject: 'Chemistry', title: 'Chemical kinetics', date: addDays(0), time: '14:00', minutes: 45, status: 'scheduled', kind: 'Study' },
    { id: 's4', topicId: 'm2', subject: 'Mathematics', title: 'Integration techniques', date: addDays(1), time: '09:00', minutes: 40, status: 'scheduled', kind: 'Revision' },
    { id: 's5', topicId: 'c2', subject: 'Chemistry', title: 'Coordination compounds', date: addDays(1), time: '11:00', minutes: 55, status: 'scheduled', kind: 'Study' },
    { id: 's6', topicId: 'p2', subject: 'Physics', title: 'Wave optics · practice set', date: addDays(2), time: '10:00', minutes: 45, status: 'scheduled', kind: 'Revision' },
    { id: 's7', topicId: 'm3', subject: 'Mathematics', title: 'Sequences & series', date: addDays(3), time: '09:30', minutes: 40, status: 'scheduled', kind: 'Study' },
    { id: 's8', topicId: 'b1', subject: 'Biology', title: 'Genetics · mock questions', date: addDays(4), time: '13:00', minutes: 50, status: 'scheduled', kind: 'Mock test' },
  ],
  exams: [
    { id: 'x1', subject: 'Mathematics', date: addDays(18), label: 'Final examination', color: '#a78bfa' },
    { id: 'x2', subject: 'Physics', date: addDays(24), label: 'Final examination', color: '#62c5d7' },
    { id: 'x3', subject: 'Chemistry', date: addDays(31), label: 'Final examination', color: '#fb9c70' },
  ],
  goal: 4,
  focusMinutes: 25,
  breakMinutes: 5,
  studentName: 'Alex Morgan',
  academicProgram: 'Undergraduate',
  studyDays: '5 days a week',
}

function loadData(): AppData {
  try {
    const saved = localStorage.getItem('studyflow-data')
    if (saved) return { ...demoData, ...JSON.parse(saved) as Partial<AppData> }
  } catch { /* Use the demo workspace when local data is unavailable. */ }
  return demoData
}

function App() {
  const [data, setData] = useState<AppData>(loadData)
  const [page, setPage] = useState<Page>('Dashboard')
  const [toast, setToast] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [confirmMissed, setConfirmMissed] = useState<StudySession | null>(null)
  const [focusSession, setFocusSession] = useState<StudySession | null>(null)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try { return localStorage.getItem('studyflow-onboarded') !== 'true' }
    catch { return false }
  })

  useEffect(() => { localStorage.setItem('studyflow-data', JSON.stringify(data)) }, [data])
  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 3800)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const updateSession = (id: string, status: SessionStatus) => {
    setData(current => {
      const nextSessions = current.sessions.map(session => session.id === id ? { ...session, status } : session)
      const nextTopics = status === 'completed'
        ? current.topics.map(topic => topic.id === current.sessions.find(session => session.id === id)?.topicId ? { ...topic, status: 'completed' as const } : topic)
        : current.topics
      return { ...current, sessions: nextSessions, topics: nextTopics }
    })
  }

  const rescheduleSession = (session: StudySession) => {
    let targetDate = addDays(1)
    while (data.sessions.some(item => item.date === targetDate && item.status !== 'completed')) {
      const next = new Date(`${targetDate}T12:00:00`)
      next.setDate(next.getDate() + 1)
      targetDate = todayKey(next)
    }
    setData(current => ({ ...current, sessions: current.sessions.map(item => item.id === session.id ? { ...item, date: targetDate, status: 'scheduled' } : item) }))
    setConfirmMissed(null)
    setToast(`${session.title} moved to ${prettyDate(targetDate)}. Your remaining plan is still on track.`)
  }

  const markTopicComplete = (session: StudySession) => {
    updateSession(session.id, 'completed')
    setConfirmMissed(null)
    setToast(`${session.title} marked complete. Nice work!`)
  }

  const startSession = (session?: StudySession) => {
    setFocusSession(session ?? data.sessions.find(item => item.date === todayKey() && item.status === 'scheduled') ?? null)
    setPage('Focus Mode')
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-row"><div className="brand-symbol"><span /></div><span className="brand-name">studyflow<span> AI</span></span><button className="icon-button sidebar-close" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={18} /></button></div>
        <div className="workspace-switch"><div className="workspace-avatar">{initials(data.studentName)[0] ?? 'S'}</div><span><strong>{data.studentName}</strong><small>{data.academicProgram} workspace</small></span><ChevronDown size={15} /></div>
        <nav className="side-nav">{navGroups.map(group => <div className="nav-group" key={group.label}><p>{group.label}</p>{group.items.map(item => <button key={item.name} className={`nav-link ${page === item.name ? 'active' : ''}`} onClick={() => { setPage(item.name); setMobileOpen(false) }}><item.icon size={17} strokeWidth={1.8} /><span>{item.name}</span>{item.name === 'AI Study Assistant' && <span className="nav-new">AI</span>}</button>)}</div>)}</nav>
        <div className="sidebar-bottom"><div className="streak-card"><div className="streak-icon"><Flame size={17} /></div><div><strong>7 day streak</strong><span>You're on a roll!</span></div><span className="streak-spark">✦</span></div><button className={`nav-link ${page === 'Settings' ? 'active' : ''}`} onClick={() => { setPage('Settings'); setMobileOpen(false) }}><Settings size={17} /><span>Settings</span></button><div className="profile-mini"><div className="profile-avatar">{initials(data.studentName)}</div><div><strong>{data.studentName}</strong><span>Free plan</span></div><MoreHorizontal size={18} /></div></div>
      </aside>
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <main className="main-area">
        <header className="topbar"><button className="icon-button mobile-menu-button" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={19} /></button><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{page}</strong></div><div className="topbar-actions"><div className="today-label"><span className="live-dot" />{formatCurrentDate({ weekday: 'short', month: 'short', day: 'numeric' })}</div><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setShowNotifications(open => !open)}><Bell size={18} /><span className="notification-dot" /></button><div className="top-avatar">{initials(data.studentName)}</div>{showNotifications && <div className="notification-popover"><strong>You're all caught up</strong><p>Your next study session is waiting in today's plan.</p><button onClick={() => { setShowNotifications(false); setPage('Dashboard') }}>View today's plan <ArrowRight size={14} /></button></div>}</div></header>
        <div className="page-content">
          {page === 'Dashboard' && <Dashboard data={data} onNavigate={setPage} onStart={startSession} onComplete={updateSession} onMiss={setConfirmMissed} />}
          {page === 'My Syllabus' && <Syllabus data={data} onUpdate={setData} />}
          {page === 'AI Planner' && <Planner data={data} onUpdate={setData} onNotify={setToast} />}
          {page === 'Study Calendar' && <CalendarPage data={data} onStart={startSession} onMiss={setConfirmMissed} onComplete={updateSession} />}
          {page === 'Focus Mode' && <FocusPage data={data} session={focusSession} onSessionChange={setFocusSession} onComplete={markTopicComplete} onNotify={setToast} />}
          {page === 'AI Study Assistant' && <Assistant data={data} />}
          {page === 'Progress & Analytics' && <Analytics data={data} />}
          {page === 'Examinations' && <Examinations data={data} onUpdate={setData} onNavigate={setPage} />}
          {page === 'Settings' && <SettingsPage data={data} onUpdate={setData} onNotify={setToast} />}
        </div>
      </main>
      {toast && <div className="toast"><CheckCircle2 size={18} /><span>{toast}</span><button aria-label="Dismiss" onClick={() => setToast('')}><X size={15} /></button></div>}
      {confirmMissed && <div className="modal-backdrop" onClick={() => setConfirmMissed(null)}><div className="modal-card" role="dialog" aria-modal="true" onClick={event => event.stopPropagation()}><button className="modal-close icon-button" onClick={() => setConfirmMissed(null)} aria-label="Close"><X size={18} /></button><div className="modal-icon"><Clock3 size={21} /></div><h2>How did it go?</h2><p>We noticed <strong>{confirmMissed.title}</strong> was on your schedule. Tell us what happened so we can keep your plan accurate.</p><button className="button-primary modal-action" onClick={() => markTopicComplete(confirmMissed)}><Check size={16} /> I completed it</button><button className="button-secondary modal-action" onClick={() => rescheduleSession(confirmMissed)}><RotateCcw size={16} /> Move to next available slot</button><button className="modal-text-button" onClick={() => { updateSession(confirmMissed.id, 'missed'); setConfirmMissed(null); setToast(`${confirmMissed.title} marked as missed. It remains in your pending syllabus.`) }}>Keep it pending for now</button></div></div>}
      {showOnboarding && <Onboarding data={data} onUpdate={setData} onNavigate={setPage} onClose={() => { localStorage.setItem('studyflow-onboarded', 'true'); setShowOnboarding(false) }} />}
    </div>
  )
}

function Onboarding({ data, onUpdate, onNavigate, onClose }: { data: AppData; onUpdate: (data: AppData) => void; onNavigate: (page: Page) => void; onClose: () => void }) {
  const [name, setName] = useState(data.studentName)
  const [program, setProgram] = useState(data.academicProgram)
  const [subject, setSubject] = useState(data.exams[0]?.subject ?? 'Mathematics')
  const [examDate, setExamDate] = useState(data.exams[0]?.date ?? addDays(18))
  const [hours, setHours] = useState(String(data.goal))
  const [days, setDays] = useState(data.studyDays)
  const saveAndContinue = (event: FormEvent) => {
    event.preventDefault()
    const examExists = data.exams.some(exam => exam.subject === subject && exam.date === examDate)
    const exams = examExists ? data.exams : [...data.exams, { id: uid(), subject, date: examDate, label: 'Final examination', color: colorFor(subject) }].sort((a, b) => a.date.localeCompare(b.date))
    onUpdate({ ...data, studentName: name.trim() || data.studentName, academicProgram: program, goal: Number(hours), studyDays: days, exams })
    onClose()
    onNavigate('My Syllabus')
  }
  return <div className="modal-backdrop onboarding-backdrop"><form className="modal-card onboarding-dialog" onSubmit={saveAndContinue}><div className="onboarding-brand"><span className="brand-symbol"><span /></span><span className="brand-name">studyflow<span> AI</span></span></div><span className="onboarding-step">LET'S GET YOU SET UP</span><h2>Make this semester yours</h2><p>Your sample workspace is ready. Add a few details to personalize your study plan, then review your syllabus.</p><div className="onboarding-fields"><label><span>Your name</span><input className="form-control" value={name} onChange={event => setName(event.target.value)} placeholder="e.g. Alex Morgan" /></label><label><span>Academic level</span><select className="form-control" value={program} onChange={event => setProgram(event.target.value)}><option>High school</option><option>Undergraduate</option><option>Postgraduate</option><option>Other</option></select></label><label><span>Next exam subject</span><select className="form-control" value={subject} onChange={event => setSubject(event.target.value)}>{[...new Set([...data.topics.map(topic => topic.subject), 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English'])].map(option => <option key={option}>{option}</option>)}</select></label><label><span>Exam date</span><input className="form-control" type="date" min={todayKey()} value={examDate} onChange={event => setExamDate(event.target.value)} required /></label><label><span>Study days</span><select className="form-control" value={days} onChange={event => setDays(event.target.value)}><option>5 days a week</option><option>Every day</option><option>Weekdays only</option><option>Weekends only</option></select></label><label><span>Hours per day</span><select className="form-control" value={hours} onChange={event => setHours(event.target.value)}>{[1, 2, 3, 4, 5, 6].map(value => <option key={value}>{value}</option>)}</select></label></div><button className="button-primary onboarding-submit" type="submit">Save & review my syllabus <ArrowRight size={15} /></button><button className="modal-text-button onboarding-skip" type="button" onClick={onClose}>Explore the demo workspace</button><div className="onboarding-privacy"><CheckCircle2 size={13} /> Your preferences are saved in this browser.</div></form></div>
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>
}

function Dashboard({ data, onNavigate, onStart, onComplete, onMiss }: { data: AppData; onNavigate: (page: Page) => void; onStart: (session?: StudySession) => void; onComplete: (id: string, status: SessionStatus) => void; onMiss: (session: StudySession) => void }) {
  const todaySessions = data.sessions.filter(session => session.date === todayKey()).sort((a, b) => a.time.localeCompare(b.time))
  const nextExam = [...data.exams].sort((a, b) => a.date.localeCompare(b.date))[0]
  const daysUntil = nextExam ? Math.max(0, Math.ceil((new Date(`${nextExam.date}T12:00:00`).getTime() - new Date(`${todayKey()}T12:00:00`).getTime()) / 86400000)) : 0
  const completed = data.topics.filter(topic => topic.status === 'completed').length
  const progress = Math.round(completed / Math.max(1, data.topics.length) * 100)
  const studied = todaySessions.filter(session => session.status === 'completed').reduce((sum, session) => sum + session.minutes, 0)
  const nextSession = todaySessions.find(session => session.status === 'scheduled')
  return <>
    <div className="dashboard-welcome"><div><div className="welcome-kicker"><Sparkles size={14} /> YOUR PERSONAL STUDY SPACE</div><h1>Good morning, {data.studentName.split(' ')[0]} <span>☀️</span></h1><p>A little progress each day adds up to big results. Let's make today count.</p></div><button className="button-primary" onClick={() => onStart(nextSession)}><Play size={16} fill="currentColor" /> Start studying</button></div>
    <section className="dashboard-hero">
      <div className="hero-copy"><div className="hero-label"><span className="hero-label-icon"><Target size={14} /></span> YOUR NEXT MILESTONE</div><h2>{nextExam?.subject ?? 'Your next exam'} <span>final</span></h2><p>Keep your momentum going. You're building a strong foundation.</p><div className="hero-meta"><div><CalendarDays size={15} /><span>{nextExam ? prettyDate(nextExam.date, { month: 'long', day: 'numeric' }) : 'Add an exam date'}</span></div><span className="meta-divider" /><div><BookOpen size={15} /><span>{data.topics.filter(topic => topic.subject === nextExam?.subject).length} topics to prepare</span></div></div><button className="hero-link" onClick={() => onNavigate('Examinations')}>View exam plan <ArrowRight size={15} /></button></div>
      <div className="countdown-wrap"><div className="countdown-ring"><div><strong>{daysUntil}</strong><span>days left</span></div></div><span className="countdown-caption">You're right on track <span>✦</span></span></div>
      <div className="hero-decoration hero-decoration-one" /><div className="hero-decoration hero-decoration-two" />
    </section>
    <div className="metric-grid"><MetricCard icon={Target} label="Syllabus progress" value={`${progress}%`} detail={`${completed} of ${data.topics.length} topics completed`} trend="+8% this week" tone="purple" progress={progress} /><MetricCard icon={Clock3} label="Study time today" value={`${Math.floor(studied / 60)}h ${studied % 60}m`} detail={`Daily goal · ${data.goal} hours`} trend={`${Math.round(studied / (data.goal * 60) * 100)}% of goal`} tone="cyan" progress={Math.min(100, Math.round(studied / (data.goal * 60) * 100))} /><MetricCard icon={Flame} label="Current streak" value="7 days" detail="Your best is 12 days" trend="Keep it up!" tone="orange" progress={58} /></div>
    <div className="dashboard-grid">
      <section className="panel schedule-panel"><div className="panel-heading"><div><h3>Today's schedule</h3><p>{formatCurrentDate({ weekday: 'long', month: 'long', day: 'numeric' })}</p></div><button className="small-link" onClick={() => onNavigate('Study Calendar')}>Full calendar <ArrowRight size={14} /></button></div>
        {todaySessions.length ? <div className="today-session-list">{todaySessions.map(session => <SessionRow key={session.id} session={session} onStart={() => onStart(session)} onComplete={() => onComplete(session.id, 'completed')} onMiss={() => onMiss(session)} />)}</div> : <EmptyState icon={CalendarDays} title="A clear day ahead" text="Add a study block in your planner to get started." />}
        <button className="schedule-add" onClick={() => onNavigate('AI Planner')}><Plus size={15} /> Add a study session</button>
      </section>
      <section className="panel productivity-panel"><div className="panel-heading"><div><h3>Your productivity</h3><p>Study hours this week</p></div><button className="select-pill" onClick={() => onNavigate('Progress & Analytics')}>This week <ChevronDown size={13} /></button></div><WeeklyChart data={data} /><div className="chart-footer"><span><i className="legend-dot" /> Study hours</span><strong>{weeklyHoursLabel(data)} <small>hrs</small><span className="trend-up"><ArrowUpRight size={13} /> 18%</span></strong></div></section>
    </div>
    <div className="dashboard-grid lower-grid">
      <section className="panel exams-panel"><div className="panel-heading"><div><h3>Upcoming examinations</h3><p>Plan ahead, feel prepared</p></div><button className="icon-button subtle" onClick={() => onNavigate('Examinations')} aria-label="View examinations"><ArrowRight size={16} /></button></div><div className="exam-list">{data.exams.slice(0, 3).map(exam => { const remaining = Math.max(0, Math.ceil((new Date(`${exam.date}T12:00:00`).getTime() - new Date(`${todayKey()}T12:00:00`).getTime()) / 86400000)); return <div className="exam-row" key={exam.id}><span className="exam-color" style={{ background: exam.color }} /><div className="exam-info"><strong>{exam.subject}</strong><span>{exam.label} · {prettyDate(exam.date, { month: 'short', day: 'numeric' })}</span></div><span className="exam-days">{remaining}d</span></div> })}</div><button className="small-link" onClick={() => onNavigate('Examinations')}>All examinations <ArrowRight size={14} /></button></section>
      <section className="panel recommendation-panel"><div className="recommendation-top"><span className="ai-orb"><Sparkles size={16} /></span><span>AI INSIGHT</span><span className="recommendation-tag">PERSONALIZED</span></div><h3>Make your next session count</h3><p>Differential equations is marked as a high-priority topic. A focused 60-minute session today will keep your Mathematics plan on track.</p><div className="recommendation-bottom"><span><Clock3 size={14} /> 60 min · Mathematics</span><button onClick={() => onStart(nextSession)}>Start session <ArrowRight size={14} /></button></div></section>
    </div>
  </>
}

function MetricCard({ icon: Icon, label, value, detail, trend, tone, progress }: { icon: typeof Target; label: string; value: string; detail: string; trend: string; tone: string; progress: number }) {
  return <div className="metric-card"><div className={`metric-icon ${tone}`}><Icon size={17} /></div><div className="metric-content"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div><div className="metric-aside"><div className="mini-progress"><div style={{ width: `${progress}%` }} /></div><span className={tone === 'orange' ? 'neutral-trend' : 'positive-trend'}>{tone !== 'orange' && <ArrowUpRight size={12} />}{trend}</span></div></div>
}

function SessionRow({ session, onStart, onComplete, onMiss }: { session: StudySession; onStart: () => void; onComplete: () => void; onMiss: () => void }) {
  const done = session.status === 'completed'
  const missed = session.status === 'missed'
  return <div className={`session-row ${done ? 'session-done' : ''} ${missed ? 'session-missed' : ''}`}>
    <div className="session-time"><strong>{session.time}</strong><span>{session.minutes} min</span></div>
    <div className="session-subject-marker" style={{ background: colorFor(session.subject) }} />
    <div className="session-details"><strong>{session.title}</strong><span>{session.subject}<i>·</i>{session.kind}</span></div>
    {done ? <span className="done-badge"><CheckCircle2 size={15} /> Done</span> : missed
      ? <div className="session-actions"><span className="missed-badge">Missed</span><button className="button-secondary session-start resolve-session" onClick={onMiss}>Resolve</button></div>
      : <div className="session-actions"><button className="icon-button row-complete" title="Mark completed" onClick={onComplete}><Check size={15} /></button><button className="button-primary session-start" onClick={onStart}><Play size={12} fill="currentColor" /> Start</button><button className="icon-button row-more" title="Mark session missed" onClick={onMiss}><MoreHorizontal size={17} /></button></div>}
  </div>
}

function WeeklyChart({ data }: { data: AppData }) {
  const days = Array.from({ length: 7 }, (_, index) => addDays(index - 6))
  const minutes = days.map(day => data.sessions.filter(session => session.date === day && session.status === 'completed').reduce((sum, session) => sum + session.minutes, 0))
  const max = Math.max(240, ...minutes)
  const heights = minutes.map(value => Math.max(value ? 10 : 3, value / max * 90))
  const labels = days.map(day => new Date(`${day}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1))
  return <div className="weekly-chart"><div className="chart-y-labels"><span>4h</span><span>3h</span><span>2h</span><span>1h</span><span>0</span></div><div className="chart-plot"><div className="chart-guides"><i /><i /><i /><i /></div><div className="chart-bars">{heights.map((height, index) => <div className="chart-bar-wrap" key={days[index]}><div className={`chart-bar ${days[index] === todayKey() ? 'highlight' : ''}`} style={{ height: `${height}%` }} /><span>{labels[index]}</span></div>)}</div></div></div>
}

function EmptyState({ icon: Icon, title, text }: { icon: typeof CalendarDays; title: string; text: string }) {
  return <div className="empty-state"><Icon size={22} /><strong>{title}</strong><span>{text}</span></div>
}

function Syllabus({ data, onUpdate }: { data: AppData; onUpdate: (data: AppData) => void }) {
  const [input, setInput] = useState('')
  const [subject, setSubject] = useState('Mathematics')
  const [step, setStep] = useState<'input' | 'review'>('input')
  const [extracted, setExtracted] = useState<Topic[]>([])
  const [tab, setTab] = useState('All subjects')
  const [message, setMessage] = useState('')
  const subjects = [...new Set(data.topics.map(topic => topic.subject))]
  const visibleTopics = tab === 'All subjects' ? data.topics : data.topics.filter(topic => topic.subject === tab)
  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      setInput(await file.text())
      setMessage(`${file.name} loaded. Review the extracted topics below.`)
    } else {
      setMessage(`${file.name} selected. For this demo, paste the syllabus text below to analyze it locally.`)
    }
  }
  const analyze = (event: FormEvent) => {
    event.preventDefault()
    const names = input.split(/\n|,|;/).map(line => line.replace(/^[\s\-*#\d.)]+/, '').trim()).filter(line => line.length > 2 && !/^(unit|chapter)\s+\d+/i.test(line))
    if (!names.length) { setMessage('Add a few topics or paste your syllabus text to begin.'); return }
    setExtracted(names.map(title => ({ id: uid(), subject, title, difficulty: /advanced|theory|equation|reaction|analysis/i.test(title) ? 'Hard' : 'Medium', important: /exam|important|\*/i.test(title), minutes: 45, status: 'pending' })))
    setStep('review')
    setMessage('')
  }
  const addExtracted = () => {
    onUpdate({ ...data, topics: [...data.topics, ...extracted] })
    setExtracted([])
    setInput('')
    setStep('input')
    setMessage(`${extracted.length} topics added to ${subject}. Confirm details or generate a timetable next.`)
  }
  return <>
    <PageHeading eyebrow="YOUR LEARNING MAP" title="My syllabus" description="Organize your courses, understand what’s ahead, and turn your syllabus into a plan." action={<button className="button-primary" onClick={() => document.getElementById('syllabus-input')?.scrollIntoView({ behavior: 'smooth' })}><Plus size={16} /> Add topics</button>} />
    <div className="syllabus-summary"><div className="summary-block"><span className="summary-icon lavender"><BookOpen size={17} /></span><div><strong>{subjects.length}</strong><span>Subjects</span></div></div><div className="summary-block"><span className="summary-icon teal"><ListChecks size={17} /></span><div><strong>{data.topics.length}</strong><span>Total topics</span></div></div><div className="summary-block"><span className="summary-icon green"><CheckCircle2 size={17} /></span><div><strong>{data.topics.filter(topic => topic.status === 'completed').length}</strong><span>Completed</span></div></div><div className="summary-block"><span className="summary-icon orange"><Clock3 size={17} /></span><div><strong>{data.topics.filter(topic => topic.status === 'pending').length}</strong><span>Still to learn</span></div></div></div>
    <div className="syllabus-layout"><section className="panel syllabus-list-panel"><div className="panel-heading syllabus-list-heading"><div><h3>Your subjects <span className="count-chip">{subjects.length}</span></h3><p>Topics are saved on this device</p></div><button className="icon-button subtle" title="More options"><MoreHorizontal size={17} /></button></div><div className="subject-tabs"><button className={tab === 'All subjects' ? 'selected' : ''} onClick={() => setTab('All subjects')}>All subjects</button>{subjects.map(item => <button className={tab === item ? 'selected' : ''} key={item} onClick={() => setTab(item)}>{item}</button>)}</div><div className="topic-list">{visibleTopics.map(topic => <div className="topic-item" key={topic.id}><span className="topic-status-icon">{topic.status === 'completed' ? <CheckCircle2 size={17} /> : <span />}</span><div className="topic-main"><strong className={topic.status === 'completed' ? 'topic-struck' : ''}>{topic.title}</strong><span><i className="tiny-subject-dot" style={{ background: colorFor(topic.subject) }} />{topic.subject}</span></div><span className={`difficulty ${topic.difficulty.toLowerCase()}`}>{topic.difficulty}</span>{topic.important && <span className="important-label">Important</span>}<span className="topic-duration">{topic.minutes} min</span><button className="icon-button tiny-more" onClick={() => onUpdate({ ...data, topics: data.topics.map(item => item.id === topic.id ? { ...item, status: item.status === 'completed' ? 'pending' : 'completed' } : item) })} title={topic.status === 'completed' ? 'Mark pending' : 'Mark completed'}><MoreHorizontal size={16} /></button></div>)}</div><button className="add-topic-inline" onClick={() => document.getElementById('syllabus-input')?.scrollIntoView({ behavior: 'smooth' })}><Plus size={15} /> Add another topic</button></section>
      <section className="panel analyzer-panel" id="syllabus-input"><div className="analyzer-title"><div className="ai-orb"><Sparkles size={16} /></div><div><h3>AI syllabus analyzer</h3><p>Turn your syllabus into a clear learning plan.</p></div></div>{step === 'input' ? <form onSubmit={analyze}><label className="field-label">Subject</label><select className="form-control" value={subject} onChange={event => setSubject(event.target.value)}>{[...new Set([...subjects, 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English'])].map(option => <option key={option}>{option}</option>)}</select><label className="field-label">Upload a file or paste your syllabus</label><label className="upload-zone"><Upload size={19} /><strong>Drop a file here or browse</strong><span>PDF, DOCX, TXT or image · 10 MB max</span><input type="file" accept=".pdf,.doc,.docx,.txt,image/*" onChange={handleFile} /></label><div className="textarea-wrap"><textarea className="form-control syllabus-textarea" placeholder={'Paste topics here, one per line\n\nUnit 1 — Differential equations\nIntegration techniques\nSequences and series'} value={input} onChange={event => setInput(event.target.value)} /></div>{message && <div className="inline-note"><CircleHelp size={15} />{message}</div>}<button className="button-primary full-button" type="submit"><Sparkles size={15} /> Analyze syllabus</button><span className="privacy-note"><FileText size={13} /> Your syllabus stays in this browser in demo mode.</span></form> : <div className="review-list"><div className="review-head"><span><CheckCircle2 size={16} /> {extracted.length} topics found</span><button className="icon-button subtle" onClick={() => setStep('input')}><X size={15} /></button></div><p>Review before adding to your syllabus.</p>{extracted.slice(0, 5).map((topic, index) => <div className="review-topic" key={topic.id}><span>{index + 1}</span><strong>{topic.title}</strong><select value={topic.difficulty} onChange={event => setExtracted(items => items.map(item => item.id === topic.id ? { ...item, difficulty: event.target.value as Topic['difficulty'] } : item))}><option>Easy</option><option>Medium</option><option>Hard</option></select></div>)}<button className="button-primary full-button" onClick={addExtracted}><Check size={15} /> Confirm & add topics</button></div>}</section></div>
  </>
}

function Planner({ data, onUpdate, onNotify }: { data: AppData; onUpdate: (data: AppData) => void; onNotify: (text: string) => void }) {
  const [mode, setMode] = useState('Balanced')
  const [days, setDays] = useState(data.studyDays)
  const [hours, setHours] = useState(String(data.goal))
  const pending = data.topics.filter(topic => topic.status === 'pending')
  const generate = () => {
    if (!pending.length) { onNotify('Your syllabus is all caught up. Add topics to build a new plan.'); return }
    const scheduled = new Set(data.sessions.filter(session => session.status !== 'completed').map(session => session.topicId))
    let unplanned = pending.filter(topic => !scheduled.has(topic.id))
    if (!unplanned.length) { onNotify('Every pending topic already has a session on your calendar.'); return }
    const future = data.sessions.filter(session => session.date >= todayKey() && session.status !== 'completed')
    const importanceOrder = (a: Topic, b: Topic) => Number(b.important) - Number(a.important) || (b.difficulty === 'Hard' ? 1 : 0) - (a.difficulty === 'Hard' ? 1 : 0)
    if (mode === 'Exam priority') {
      const examDate = (topic: Topic) => data.exams.filter(exam => exam.subject === topic.subject).map(exam => exam.date).sort()[0] ?? '9999-12-31'
      unplanned = unplanned.sort((a, b) => examDate(a).localeCompare(examDate(b)) || importanceOrder(a, b))
    } else if (mode === 'Weak subjects') {
      const subjectScore = new Map<string, number>()
      pending.forEach(topic => subjectScore.set(topic.subject, (subjectScore.get(topic.subject) ?? 0) + (topic.difficulty === 'Hard' ? 2 : topic.difficulty === 'Medium' ? 1 : 0) + Number(topic.important)))
      unplanned = unplanned.sort((a, b) => (subjectScore.get(b.subject) ?? 0) - (subjectScore.get(a.subject) ?? 0) || importanceOrder(a, b))
    } else {
      const groups = new Map<string, Topic[]>()
      unplanned.sort(importanceOrder).forEach(topic => groups.set(topic.subject, [...(groups.get(topic.subject) ?? []), topic]))
      const balanced: Topic[] = []
      while ([...groups.values()].some(group => group.length)) {
        for (const group of groups.values()) { const topic = group.shift(); if (topic) balanced.push(topic) }
      }
      unplanned = balanced
    }
    const allowedDays = days === 'Every day' ? [0, 1, 2, 3, 4, 5, 6] : days === 'Weekends only' ? [0, 6] : [1, 2, 3, 4, 5]
    const dailyLimit = Number(hours) * 60
    const usedMinutes = new Map<string, number>()
    const latestEnd = new Map<string, number>()
    future.filter(session => session.status === 'scheduled').forEach(session => {
      usedMinutes.set(session.date, (usedMinutes.get(session.date) ?? 0) + session.minutes)
      const [hour, minute] = session.time.split(':').map(Number)
      latestEnd.set(session.date, Math.max(latestEnd.get(session.date) ?? 9 * 60, hour * 60 + minute + session.minutes))
    })
    let dayOffset = 1
    const additions: StudySession[] = []
    for (const topic of unplanned) {
      let foundDate = ''
      let startMinute = 9 * 60
      while (!foundDate && dayOffset <= 365) {
        const candidate = addDays(dayOffset)
        const weekday = new Date(`${candidate}T12:00:00`).getDay()
        const usage = usedMinutes.get(candidate) ?? 0
        const endMinute = latestEnd.get(candidate) ?? 9 * 60
        if (allowedDays.includes(weekday) && usage + topic.minutes <= dailyLimit && endMinute + topic.minutes <= 21 * 60) {
          foundDate = candidate
          startMinute = endMinute
          usedMinutes.set(candidate, usage + topic.minutes)
          latestEnd.set(candidate, endMinute + topic.minutes)
        } else if (usage + topic.minutes > dailyLimit || endMinute + topic.minutes > 21 * 60) {
          dayOffset += 1
          continue
        }
        dayOffset += 1
      }
      if (!foundDate) break
      additions.push({
        id: uid(), topicId: topic.id, subject: topic.subject, title: topic.title,
        date: foundDate, time: `${String(Math.floor(startMinute / 60)).padStart(2, '0')}:${String(startMinute % 60).padStart(2, '0')}`,
        minutes: topic.minutes, status: 'scheduled', kind: 'Study',
      })
    }
    onUpdate({ ...data, sessions: [...future, ...additions, ...data.sessions.filter(session => session.date < todayKey() || session.status === 'completed')] })
    onNotify(`${mode} plan generated for ${additions.length} topics using your availability. Existing sessions are preserved.`)
  }
  const modes = [{ title: 'Balanced', text: 'Spread subjects evenly', icon: Compass }, { title: 'Exam priority', text: 'Focus on the next exam', icon: Target }, { title: 'Weak subjects', text: 'Spend more time where needed', icon: Zap }]
  const upcoming = data.sessions.filter(session => session.date >= todayKey() && session.status !== 'completed').sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)).slice(0, 6)
  return <>
    <PageHeading eyebrow="PLAN WITH INTENTION" title="AI Planner" description="A study plan that adapts to your goals, your exams, and your pace." />
    <div className="planner-layout"><div className="planner-controls"><section className="panel planner-panel"><div className="panel-heading"><div><h3>Build your study plan</h3><p>Customize how StudyFlow organizes your time.</p></div><span className="live-pill"><i /> READY</span></div><label className="field-label">Scheduling mode</label><div className="mode-options">{modes.map(item => <button key={item.title} className={`mode-option ${mode === item.title ? 'mode-selected' : ''}`} onClick={() => setMode(item.title)}><span><item.icon size={17} /></span><strong>{item.title}</strong><small>{item.text}</small>{mode === item.title && <CheckCircle2 size={15} className="mode-check" />}</button>)}</div><div className="planner-fields"><label><span>Study days</span><select className="form-control" value={days} onChange={event => { setDays(event.target.value); onUpdate({ ...data, studyDays: event.target.value }) }}><option>5 days a week</option><option>Every day</option><option>Weekdays only</option><option>Weekends only</option></select></label><label><span>Hours per day</span><select className="form-control" value={hours} onChange={event => { setHours(event.target.value); onUpdate({ ...data, goal: Number(event.target.value) }) }}>{['1', '2', '3', '4', '5', '6'].map(value => <option key={value}>{value}</option>)}</select></label></div><div className="planner-note"><Sparkles size={16} /><p><strong>{pending.length} topics</strong> are still pending across {new Set(pending.map(topic => topic.subject)).size} subjects. Your plan will reserve time for revision and mock practice.</p></div><button className="button-primary full-button" onClick={generate}><Sparkles size={16} /> Generate my timetable</button><div className="planner-footnote"><CheckCircle2 size={14} /> You can edit and reschedule any session anytime.</div></section>
      <section className="panel priority-panel"><div className="panel-heading"><div><h3>Priority topics</h3><p>High-impact topics to focus on</p></div><button className="small-link" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>View syllabus <ArrowRight size={14} /></button></div>{data.topics.filter(topic => topic.status === 'pending' && (topic.important || topic.difficulty === 'Hard')).slice(0, 4).map(topic => <div className="priority-row" key={topic.id}><span className="priority-bullet" style={{ background: colorFor(topic.subject) }} /><div><strong>{topic.title}</strong><span>{topic.subject} · {topic.minutes} min</span></div><span className={`difficulty ${topic.difficulty.toLowerCase()}`}>{topic.difficulty}</span></div>)}</section></div>
      <section className="panel generated-panel"><div className="panel-heading"><div><h3>Upcoming plan</h3><p>Your next sessions, thoughtfully arranged</p></div><button className="icon-button subtle" onClick={generate} title="Regenerate plan"><RotateCcw size={16} /></button></div>{upcoming.length ? <div className="upcoming-plan-list">{upcoming.map(session => <div className="upcoming-plan-row" key={session.id}><div className="plan-date"><strong>{prettyDate(session.date, { weekday: 'short' })}</strong><span>{prettyDate(session.date, { day: 'numeric' })}</span></div><div className="plan-subject-marker" style={{ background: colorFor(session.subject) }} /><div className="upcoming-plan-info"><strong>{session.title}</strong><span>{session.subject} · {session.time} · {session.minutes} min</span></div><span className={`kind-label ${session.kind.toLowerCase().replace(' ', '-')}`}>{session.kind}</span><button className="icon-button tiny-more" title="Move session" onClick={() => { const next = new Date(`${session.date}T12:00:00`); next.setDate(next.getDate() + 1); onUpdate({ ...data, sessions: data.sessions.map(item => item.id === session.id ? { ...item, date: todayKey(next) } : item) }); onNotify(`${session.title} rescheduled to ${prettyDate(todayKey(next))}.`) }}><MoreHorizontal size={16} /></button></div>)}</div> : <EmptyState icon={Sparkles} title="Ready when you are" text="Generate a plan to see your upcoming study sessions." />}<div className="generated-tip"><Sparkles size={15} /><span>Your plan keeps a little breathing room for review and catch-up.</span></div></section></div>
    <div className="planner-setting-note"><CircleHelp size={15} /> Your schedule is generated locally from your current syllabus and availability. Connect an AI backend to enable personalized model-based planning.</div>
  </>
}

function CalendarPage({ data, onStart, onComplete, onMiss }: { data: AppData; onStart: (session?: StudySession) => void; onComplete: (id: string, status: SessionStatus) => void; onMiss: (session: StudySession) => void }) {
  const [offset, setOffset] = useState(0)
  const [view, setView] = useState<'Week' | 'Month'>('Week')
  const [selected, setSelected] = useState(todayKey())
  const base = currentDate()
  base.setDate(base.getDate() + offset * (view === 'Week' ? 7 : 30))
  const monday = new Date(base)
  monday.setDate(base.getDate() - ((base.getDay() + 6) % 7))
  const weekKeys = Array.from({ length: 7 }, (_, index) => { const date = new Date(monday); date.setDate(monday.getDate() + index); return todayKey(date) })
  const shownDays = view === 'Week' ? weekKeys : Array.from({ length: 35 }, (_, index) => {
    const firstOfMonth = new Date(base.getFullYear(), base.getMonth(), 1)
    const date = new Date(firstOfMonth)
    date.setDate(1 - ((firstOfMonth.getDay() + 6) % 7) + index)
    return todayKey(date)
  })
  const daySessions = data.sessions.filter(session => session.date === selected).sort((a, b) => a.time.localeCompare(b.time))
  return <>
    <PageHeading eyebrow="MAKE TIME FOR WHAT MATTERS" title="Study calendar" description="A clear view of your study blocks, revisions, and exam dates." action={<button className="button-primary" onClick={() => onStart()}><Plus size={16} /> Quick study</button>} />
    <section className="panel calendar-panel"><div className="calendar-toolbar"><div className="calendar-month"><button className="icon-button subtle" onClick={() => setOffset(value => value - 1)} aria-label="Previous period"><ChevronLeft size={17} /></button><strong>{base.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong><button className="icon-button subtle" onClick={() => setOffset(value => value + 1)} aria-label="Next period"><ChevronRight size={17} /></button><button className="today-button" onClick={() => { setOffset(0); setSelected(todayKey()) }}>Today</button></div><div className="view-toggle">{(['Week', 'Month'] as const).map(item => <button key={item} className={view === item ? 'selected' : ''} onClick={() => setView(item)}>{item}</button>)}</div></div>
      <div className={`calendar-days ${view === 'Month' ? 'calendar-month-days' : ''}`}>{shownDays.map(key => { const date = new Date(`${key}T12:00:00`); const sessions = data.sessions.filter(session => session.date === key); const exam = data.exams.find(item => item.date === key); const outsideMonth = view === 'Month' && date.getMonth() !== base.getMonth(); return <button key={key} className={`calendar-day ${key === selected ? 'day-selected' : ''} ${key === todayKey() ? 'day-today' : ''} ${outsideMonth ? 'day-muted' : ''}`} onClick={() => setSelected(key)}><span>{date.toLocaleDateString('en-US', { weekday: 'short' })}</span><strong>{date.getDate()}</strong><div className="calendar-dots">{sessions.slice(0, 3).map(session => <i key={session.id} style={{ background: session.status === 'completed' ? '#7fd49a' : session.status === 'missed' ? '#ee9b70' : colorFor(session.subject) }} />)}{exam && <i className="exam-dot" />}</div></button> })}</div>
      <div className="calendar-legend"><span><i className="legend-dot purple-dot" /> Study session</span><span><i className="legend-dot green-dot" /> Completed</span><span><i className="legend-dot exam-dot" /> Examination</span><button className="small-link" onClick={() => setView(view === 'Week' ? 'Month' : 'Week')}>Switch to {view === 'Week' ? 'month' : 'week'} view <ArrowRight size={14} /></button></div>
    </section>
    <section className="panel selected-day-panel"><div className="panel-heading"><div><h3>{prettyDate(selected, { weekday: 'long', month: 'long', day: 'numeric' })}</h3><p>{daySessions.length} planned {daySessions.length === 1 ? 'session' : 'sessions'}</p></div><button className="small-link" onClick={() => onStart(daySessions.find(session => session.status === 'scheduled'))}><Play size={14} fill="currentColor" /> Start next</button></div>{daySessions.length ? daySessions.map(session => <SessionRow key={session.id} session={session} onStart={() => onStart(session)} onComplete={() => onComplete(session.id, 'completed')} onMiss={() => onMiss(session)} />) : <EmptyState icon={CalendarDays} title="Nothing planned yet" text="Enjoy a rest day or add a session in AI Planner." />}</section>
    <div className="calendar-exam-note"><GraduationCap size={16} /><span>Exam dates are pinned to your calendar automatically.</span><button onClick={() => setSelected(data.exams[0]?.date ?? todayKey())}>View next exam <ArrowRight size={14} /></button></div>
  </>
}

function FocusPage({ data, session, onSessionChange, onComplete, onNotify }: { data: AppData; session: StudySession | null; onSessionChange: (session: StudySession | null) => void; onComplete: (session: StudySession) => void; onNotify: (text: string) => void }) {
  const [minutes, setMinutes] = useState(data.focusMinutes)
  const [seconds, setSeconds] = useState(data.focusMinutes * 60)
  const [running, setRunning] = useState(false)
  const [breakMode, setBreakMode] = useState(false)
  const [finished, setFinished] = useState(false)
  useEffect(() => {
    if (!running) return
    const timerId = window.setInterval(() => setSeconds(value => {
      if (value <= 1) { window.clearInterval(timerId); setRunning(false); setFinished(true); return 0 }
      return value - 1
    }), 1000)
    return () => window.clearInterval(timerId)
  }, [running])
  const allPending = data.topics.filter(topic => topic.status === 'pending')
  const activeSession = session ?? data.sessions.find(item => item.date === todayKey() && item.status === 'scheduled') ?? null
  const activeTopic = data.topics.find(topic => topic.id === activeSession?.topicId) ?? allPending[0]
  const display = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
  const startBreak = () => { setBreakMode(true); setMinutes(data.breakMinutes); setSeconds(data.breakMinutes * 60); setFinished(false); setRunning(true) }
  const startOrPause = () => {
    if (finished) { setFinished(false); setSeconds(minutes * 60) }
    setRunning(!running)
  }
  const choosePreset = (value: number) => {
    setRunning(false)
    setBreakMode(false)
    setFinished(false)
    setMinutes(value)
    setSeconds(value * 60)
  }
  const chooseCustom = () => {
    const value = window.prompt('Enter focus minutes (1–120)', String(minutes))
    if (value && Number(value) >= 1 && Number(value) <= 120) choosePreset(Number(value))
  }
  const todaysSessions = data.sessions.filter(item => item.date === todayKey())
  return <>
    <PageHeading eyebrow="FIND YOUR FLOW" title="Focus mode" description="One thing at a time. You’ve got this." />
    <div className="focus-layout">
      <section className="focus-main panel">
        <div className="focus-state"><span className="focus-live-dot" />{breakMode ? 'ON A BREAK' : running ? 'FOCUS SESSION IN PROGRESS' : 'READY WHEN YOU ARE'}</div>
        <div className={`timer-ring ${running ? 'timer-running' : ''}`}><div className="timer-inner"><span>{breakMode ? 'TAKE A BREATH' : activeTopic?.subject ?? 'FOCUS SESSION'}</span><strong>{display}</strong><small>{breakMode ? 'Your next session starts soon' : activeTopic?.title ?? 'Choose a topic to begin'}</small></div></div>
        <div className="timer-controls"><button className="button-primary timer-button" onClick={startOrPause}>{running ? <><Pause size={17} fill="currentColor" /> Pause</> : <><Play size={17} fill="currentColor" /> {finished ? 'Start again' : 'Start focus'}</>}</button><button className="button-secondary reset-button" onClick={() => { setRunning(false); setFinished(false); setSeconds(minutes * 60); setBreakMode(false) }}><RotateCcw size={15} /> Reset</button></div>
        <div className="timer-presets"><span>SESSION LENGTH</span>{[25, 45, 60].map(value => <button key={value} className={minutes === value && !breakMode ? 'preset-active' : ''} onClick={() => choosePreset(value)}>{value} min</button>)}<button className="custom-preset" onClick={chooseCustom}>Custom</button></div>
        <div className="focus-bottom-note"><span><Clock3 size={14} /> Pomodoro · {minutes} min focus / {data.breakMinutes} min break</span><span><Flame size={14} /> {Math.floor(todaysSessions.filter(item => item.status === 'completed').reduce((sum, item) => sum + item.minutes, 0) / 60)}h focused today</span></div>
      </section>
      <aside className="focus-side">
        <section className="panel current-task"><div className="panel-heading"><div><h3>Up next</h3><p>Your current study task</p></div><span className="task-number">01</span></div>{activeTopic ? <><div className="current-subject-chip"><i style={{ background: colorFor(activeTopic.subject) }} />{activeTopic.subject}</div><h2>{activeTopic.title}</h2><div className="task-meta"><span><Clock3 size={14} /> {activeTopic.minutes} min planned</span><span className={`difficulty ${activeTopic.difficulty.toLowerCase()}`}>{activeTopic.difficulty}</span></div><button className="small-link" onClick={() => { const next = data.sessions.find(item => item.status === 'scheduled' && item.id !== activeSession?.id); onSessionChange(next ?? null) }}>Choose another topic <ChevronDown size={14} /></button></> : <EmptyState icon={CheckCircle2} title="Syllabus complete!" text="Everything is checked off. Add more topics to keep going." />}</section>
        <section className="panel focus-queue"><div className="panel-heading"><div><h3>Today's focus</h3><p>{todaysSessions.filter(item => item.status === 'completed').length} of {todaysSessions.length} sessions complete</p></div></div>{todaysSessions.slice(0, 3).map(item => <button className={`queue-row ${item.id === activeSession?.id ? 'queue-active' : ''}`} key={item.id} onClick={() => onSessionChange(item)}><span className="queue-status">{item.status === 'completed' ? <CheckCircle2 size={15} /> : <span />}</span><span><strong>{item.title}</strong><small>{item.time} · {item.minutes} min</small></span></button>)}</section>
      </aside>
    </div>
    {finished && <div className="modal-backdrop"><div className="modal-card" role="dialog" aria-modal="true"><div className="modal-icon"><CheckCircle2 size={22} /></div><h2>{breakMode ? 'Break complete' : 'Focus session complete!'}</h2><p>{breakMode ? 'Ready to get back to it?' : `Did you finish ${activeTopic?.title ?? 'your topic'}? Only you can mark a topic as complete.`}</p>{breakMode ? <button className="button-primary modal-action" onClick={() => { setBreakMode(false); setFinished(false); setMinutes(data.focusMinutes); setSeconds(data.focusMinutes * 60) }}>Back to focus</button> : <><button className="button-primary modal-action" onClick={() => { if (activeSession) onComplete(activeSession); setFinished(false); onNotify('Focus session saved. Great work!') }}><Check size={15} /> Yes, mark it complete</button><button className="button-secondary modal-action" onClick={startBreak}>Not yet · start a {data.breakMinutes} min break</button></>}<button className="modal-text-button" onClick={() => setFinished(false)}>Close</button></div></div>}
  </>
}

function Assistant({ data }: { data: AppData }) {
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'assistant', text: "Hey Alex! I'm your StudyFlow assistant. I know your syllabus and study plan—ask me what to focus on, or let's make a plan together." }])
  const [text, setText] = useState('')
  const [thinking, setThinking] = useState(false)
  const completed = data.topics.filter(topic => topic.status === 'completed').length
  const answerFor = (question: string) => {
    const q = question.toLowerCase()
    const nextExam = [...data.exams].sort((a, b) => a.date.localeCompare(b.date))[0]
    const today = data.sessions.filter(session => session.date === todayKey() && session.status === 'scheduled')
    if (q.includes('today') || q.includes('study')) return today.length ? `You have ${today.length} session${today.length > 1 ? 's' : ''} planned today: ${today.map(item => `${item.title} (${item.time})`).join(', ')}. I'd start with ${today[0].title} while your focus is fresh.` : "Your schedule is clear today. Pick one pending high-priority topic and set a 25-minute focus block to get started."
    if (q.includes('pending') || q.includes('left')) return `You've completed ${completed} of ${data.topics.length} topics (${Math.round(completed / Math.max(1, data.topics.length) * 100)}%). Still pending: ${data.topics.filter(topic => topic.status === 'pending').slice(0, 5).map(topic => `${topic.title} in ${topic.subject}`).join(', ')}${data.topics.filter(topic => topic.status === 'pending').length > 5 ? ', and more' : ''}.`
    if (q.includes('complete') || q.includes('progress')) return `You're ${Math.round(completed / Math.max(1, data.topics.length) * 100)}% through your syllabus with ${completed} topics completed. Keep the streak going—your next exam is ${nextExam?.subject ?? 'coming up'}${nextExam ? ` in ${Math.max(0, Math.ceil((new Date(`${nextExam.date}T12:00:00`).getTime() - Date.now()) / 86400000))} days` : ''}.`
    if (q.includes('3 day') || q.includes('emergency') || q.includes('revision plan')) return `For a focused 3-day sprint: Day 1, cover your hardest high-priority topics (${data.topics.filter(topic => topic.status === 'pending' && topic.difficulty === 'Hard').slice(0, 2).map(topic => topic.title).join(' and ') || 'your most challenging topics'}). Day 2, review medium topics and make quick recall notes. Day 3, take a timed mock and revisit only the gaps. Keep sessions to 45 minutes with breaks.`
    if (q.includes('mock') || q.includes('question')) return `Let's turn your revision into retrieval practice. Pick a topic like ${data.topics.find(topic => topic.status === 'pending')?.title ?? 'your next pending topic'} and try: 1) Explain the key idea without notes. 2) Solve one example from memory. 3) Write down one question you're still unsure about. I can help expand this into a full quiz when connected to your AI provider.`
    return `Based on your current plan, ${data.topics.filter(topic => topic.status === 'pending' && topic.important).length} high-priority topics still need attention. ${nextExam ? `${nextExam.subject} is your next exam.` : ''} Tell me a subject or how much time you have, and I'll help you prioritize.`
  }
  const send = (event?: FormEvent, prompt?: string) => {
    event?.preventDefault()
    const question = prompt ?? text.trim()
    if (!question) return
    setMessages(current => [...current, { role: 'user', text: question }])
    setText('')
    setThinking(true)
    window.setTimeout(() => { setMessages(current => [...current, { role: 'assistant', text: answerFor(question) }]); setThinking(false) }, 450)
  }
  return <>
    <PageHeading eyebrow="YOUR PERSONAL ACADEMIC ASSISTANT" title="Study assistant" description="Ask anything about your syllabus, your schedule, or how to study smarter." />
    <div className="assistant-layout"><section className="panel chat-panel"><div className="chat-header"><div className="ai-orb"><Sparkles size={16} /></div><div><strong>StudyFlow assistant</strong><span><i /> Online · knows your study plan</span></div><button className="icon-button subtle" title="New conversation" onClick={() => setMessages([{ role: 'assistant', text: "Fresh start! What would you like help with today?" }])}><RotateCcw size={15} /></button></div><div className="chat-messages">{messages.map((message, index) => <div className={`chat-message ${message.role}`} key={index}><span className="chat-avatar">{message.role === 'assistant' ? <Sparkles size={14} /> : 'AM'}</span><div><small>{message.role === 'assistant' ? 'STUDYFLOW AI' : 'YOU'}</small><p>{message.text}</p></div></div>)}{thinking && <div className="chat-message assistant"><span className="chat-avatar"><Sparkles size={14} /></span><div><small>STUDYFLOW AI</small><p className="typing-dots"><i /><i /><i /></p></div></div>}</div><div className="suggestion-chips">{['What should I study today?', 'How much is left?', 'Make a 3-day plan'].map(item => <button key={item} onClick={() => send(undefined, item)}>{item}</button>)}</div><form className="chat-input" onSubmit={send}><input value={text} onChange={event => setText(event.target.value)} placeholder="Ask about your studies..." aria-label="Message StudyFlow assistant" /><button className="send-button" aria-label="Send message" disabled={!text.trim() || thinking}><Send size={16} /></button></form><div className="chat-disclaimer">StudyFlow AI can make mistakes. Double-check important academic information.</div></section><aside className="assistant-aside"><section className="panel assistant-context"><div className="assistant-context-title"><Sparkles size={15} /><span>YOUR STUDY CONTEXT</span></div><div className="context-stat"><span>Topics completed</span><strong>{completed}<small> / {data.topics.length}</small></strong><div className="context-progress"><i style={{ width: `${Math.round(completed / Math.max(1, data.topics.length) * 100)}%` }} /></div></div><div className="context-stat"><span>Pending high priority</span><strong>{data.topics.filter(topic => topic.status === 'pending' && topic.important).length}</strong></div><div className="context-subjects"><span>SUBJECTS IN YOUR PLAN</span>{[...new Set(data.topics.map(topic => topic.subject))].slice(0, 5).map(subject => <i key={subject} style={{ background: colorFor(subject) }} />)}</div></section><section className="panel prompt-panel"><h3>Need a starting point?</h3><p>Try one of these prompts to get personalized guidance.</p>{['Which topics should I prioritize?', 'Create a revision plan for tomorrow', 'Explain a difficult topic simply'].map(item => <button key={item} onClick={() => send(undefined, item)}><span><Sparkles size={13} /></span>{item}<ArrowRight size={14} /></button>)}</section><div className="assistant-local-note"><CircleHelp size={14} /> Demo mode answers are generated locally from your saved study data.</div></aside></div>
  </>
}

function Analytics({ data }: { data: AppData }) {
  const completed = data.topics.filter(topic => topic.status === 'completed').length
  const percent = Math.round(completed / Math.max(1, data.topics.length) * 100)
  const subjectProgress = [...new Set(data.topics.map(topic => topic.subject))].map(subject => { const topics = data.topics.filter(topic => topic.subject === subject); const done = topics.filter(topic => topic.status === 'completed').length; return { subject, done, total: topics.length, percent: Math.round(done / topics.length * 100) } })
  return <>
    <PageHeading eyebrow="SMALL STEPS, REAL PROGRESS" title="Progress & analytics" description="See how your consistency is adding up, and where to focus next." action={<button className="select-pill">Last 7 days <ChevronDown size={13} /></button>} />
    <div className="analytics-metrics"><div className="analytics-stat panel"><span>SYLLABUS COMPLETION</span><strong>{percent}%</strong><small><ArrowUpRight size={13} /> 8% this week</small><div className="analytics-progress"><i style={{ width: `${percent}%` }} /></div></div><div className="analytics-stat panel"><span>FOCUS TIME THIS WEEK</span><strong>{weeklyHoursLabel(data)} <small>hrs</small></strong><small><ArrowUpRight size={13} /> 18% vs last week</small><div className="stat-wave">▂ ▅ ▃ ▆ ▄ ▇ ▂</div></div><div className="analytics-stat panel"><span>STUDY CONSISTENCY</span><strong>86<small>/100</small></strong><small><Flame size={13} /> 7 day streak</small><div className="consistency-dots">{Array.from({ length: 14 }, (_, index) => <i className={index < 12 ? 'filled' : ''} key={index} />)}</div></div><div className="analytics-stat panel"><span>TOPICS COMPLETED</span><strong>{completed}<small>/{data.topics.length}</small></strong><small><CheckCircle2 size={13} /> Keep your momentum</small><div className="topic-progress-squares">{data.topics.slice(0, 15).map(topic => <i className={topic.status === 'completed' ? 'filled' : ''} key={topic.id} />)}</div></div></div>
    <div className="analytics-grid"><section className="panel analytics-chart-panel"><div className="panel-heading"><div><h3>Weekly study hours</h3><p>You're building a strong routine</p></div><span className="chart-total">{weeklyHoursLabel(data)} <small>hrs</small></span></div><WeeklyChart data={data} /><div className="chart-footer"><span><i className="legend-dot" /> Focus time</span><strong>+18% <span className="trend-up"><ArrowUpRight size={13} /> vs last week</span></strong></div></section><section className="panel subject-progress-panel"><div className="panel-heading"><div><h3>Subject progress</h3><p>Completion by subject</p></div><button className="icon-button subtle"><MoreHorizontal size={16} /></button></div>{subjectProgress.map(item => <div className="subject-progress-row" key={item.subject}><div className="subject-progress-title"><span><i style={{ background: colorFor(item.subject) }} />{item.subject}</span><strong>{item.percent}%</strong></div><div className="subject-progress-track"><i style={{ width: `${item.percent}%`, background: colorFor(item.subject) }} /></div><span className="subject-progress-count">{item.done} of {item.total} topics</span></div>)}</section></div>
    <section className="panel insight-analytics"><span className="ai-orb"><Sparkles size={15} /></span><div><span>YOUR NEXT BEST STEP</span><h3>{data.topics.find(topic => topic.status === 'pending' && topic.difficulty === 'Hard')?.title ?? 'Keep your momentum going'}</h3><p>Hard topics benefit from spaced practice. Revisit this one in a short review within the next 48 hours.</p></div><button className="button-secondary" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>See study plan <ArrowRight size={14} /></button></section>
  </>
}

function Examinations({ data, onUpdate, onNavigate }: { data: AppData; onUpdate: (data: AppData) => void; onNavigate: (page: Page) => void }) {
  const [showForm, setShowForm] = useState(false)
  const [subject, setSubject] = useState('Mathematics')
  const [date, setDate] = useState(addDays(35))
  const [label, setLabel] = useState('Final examination')
  const addExam = (event: FormEvent) => { event.preventDefault(); if (!date || date < todayKey()) return; onUpdate({ ...data, exams: [...data.exams, { id: uid(), subject, date, label, color: colorFor(subject) }].sort((a, b) => a.date.localeCompare(b.date)) }); setShowForm(false) }
  return <>
    <PageHeading eyebrow="YOUR IMPORTANT DATES" title="Examinations" description="Keep every deadline in view and build a calm, confident path to exam day." action={<button className="button-primary" onClick={() => setShowForm(value => !value)}><Plus size={16} /> Add examination</button>} />
    {showForm && <form className="panel exam-form" onSubmit={addExam}><label><span>Subject</span><select className="form-control" value={subject} onChange={event => setSubject(event.target.value)}>{[...new Set([...data.topics.map(topic => topic.subject), 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English'])].map(item => <option key={item}>{item}</option>)}</select></label><label><span>Examination name</span><input className="form-control" value={label} onChange={event => setLabel(event.target.value)} required /></label><label><span>Date</span><input className="form-control" type="date" min={todayKey()} value={date} onChange={event => setDate(event.target.value)} required /></label><button className="button-primary" type="submit"><Check size={15} /> Save exam</button></form>}
    <div className="examination-list">{data.exams.slice().sort((a, b) => a.date.localeCompare(b.date)).map(exam => { const remaining = Math.max(0, Math.ceil((new Date(`${exam.date}T12:00:00`).getTime() - new Date(`${todayKey()}T12:00:00`).getTime()) / 86400000)); const topics = data.topics.filter(topic => topic.subject === exam.subject); const done = topics.filter(topic => topic.status === 'completed').length; return <article className="panel exam-card" key={exam.id}><div className="exam-card-accent" style={{ background: exam.color }} /><div className="exam-card-top"><span className="exam-subject-badge" style={{ color: exam.color, background: `${exam.color}18` }}>{exam.subject}</span><button className="icon-button subtle" title="Remove exam" onClick={() => onUpdate({ ...data, exams: data.exams.filter(item => item.id !== exam.id) })}><X size={15} /></button></div><h2>{exam.label}</h2><p className="exam-card-date"><CalendarDays size={15} />{prettyDate(exam.date, { weekday: 'long', month: 'long', day: 'numeric' })}</p><div className="exam-countdown"><strong>{remaining}</strong><span>days to go</span></div><div className="exam-prep-progress"><div><span>Preparation progress</span><strong>{topics.length ? Math.round(done / topics.length * 100) : 0}%</strong></div><div className="subject-progress-track"><i style={{ width: `${topics.length ? Math.round(done / topics.length * 100) : 0}%`, background: exam.color }} /></div><small>{done} of {topics.length} topics completed</small></div><button className="exam-plan-link" onClick={() => onNavigate('AI Planner')}>View study plan <ArrowRight size={14} /></button></article> })}</div>
  </>
}

function SettingsPage({ data, onUpdate, onNotify }: { data: AppData; onUpdate: (data: AppData) => void; onNotify: (text: string) => void }) {
  const [name, setName] = useState(data.studentName)
  const [email, setEmail] = useState('alex.morgan@email.com')
  const [saved, setSaved] = useState(false)
  const [sessionReminders, setSessionReminders] = useState(true)
  const [dailySummary, setDailySummary] = useState(true)
  return <>
    <PageHeading eyebrow="MAKE IT YOURS" title="Settings" description="Personalize your StudyFlow experience and study preferences." />
    <div className="settings-layout"><section className="panel settings-panel"><div className="settings-section"><span className="settings-section-icon"><GraduationCap size={17} /></span><div className="settings-section-content"><h3>Student profile</h3><p>Your details help personalize your study workspace.</p><div className="settings-fields"><label><span>Full name</span><input className="form-control" value={name} onChange={event => { setName(event.target.value); setSaved(false) }} /></label><label><span>Email address</span><input className="form-control" type="email" value={email} onChange={event => { setEmail(event.target.value); setSaved(false) }} /></label></div></div></div><div className="settings-section"><span className="settings-section-icon"><Timer size={17} /></span><div className="settings-section-content"><h3>Study preferences</h3><p>Set a daily target that feels ambitious and achievable.</p><div className="settings-fields"><label><span>Daily study goal</span><select className="form-control" value={data.goal} onChange={event => onUpdate({ ...data, goal: Number(event.target.value) })}>{[1, 2, 3, 4, 5, 6].map(item => <option value={item} key={item}>{item} hours</option>)}</select></label><label><span>Focus session</span><select className="form-control" value={data.focusMinutes} onChange={event => onUpdate({ ...data, focusMinutes: Number(event.target.value) })}>{[25, 45, 60].map(item => <option value={item} key={item}>{item} minutes</option>)}</select></label><label><span>Short break</span><select className="form-control" value={data.breakMinutes} onChange={event => onUpdate({ ...data, breakMinutes: Number(event.target.value) })}>{[5, 10, 15].map(item => <option value={item} key={item}>{item} minutes</option>)}</select></label></div></div></div><div className="settings-section"><span className="settings-section-icon"><Bell size={17} /></span><div className="settings-section-content"><h3>Notifications</h3><p>Choose when StudyFlow gives you a gentle nudge.</p><div className="setting-toggle-row"><span><strong>Study session reminders</strong><small>Get a heads-up before your next session</small></span><button className={`toggle-switch ${sessionReminders ? 'on' : ''}`} aria-pressed={sessionReminders} aria-label="Toggle study session reminders" onClick={() => setSessionReminders(value => !value)}><i /></button></div><div className="setting-toggle-row"><span><strong>Daily progress summary</strong><small>A quick recap of your study day</small></span><button className={`toggle-switch ${dailySummary ? 'on' : ''}`} aria-pressed={dailySummary} aria-label="Toggle daily progress summary" onClick={() => setDailySummary(value => !value)}><i /></button></div></div></div><div className="settings-save-row"><span>{saved ? <><CheckCircle2 size={14} /> Preferences saved on this device</> : 'Changes to your study preferences save automatically.'}</span><button className="button-primary" onClick={() => { onUpdate({ ...data, studentName: name.trim() || data.studentName }); setSaved(true); onNotify(`Welcome, ${name.split(' ')[0]}! Your profile is saved locally.`) }}>Save profile</button></div></section><aside className="settings-side"><section className="panel settings-plan-card"><span className="settings-plan-icon"><Sparkles size={17} /></span><span>CURRENT PLAN</span><h3>StudyFlow Free</h3><p>Your study data is saved in this browser. Sign-in and cloud sync are not enabled in this demo.</p><button className="button-secondary full-button" onClick={() => onNotify('Cloud sync requires an authentication and database backend.')}>Learn about sync <ArrowRight size={14} /></button></section><button className="panel data-card" onClick={() => { const confirmed = window.confirm('Reset all StudyFlow data to the original demo workspace?'); if (confirmed) { onUpdate(demoData); onNotify('Demo data restored.') } }}><span className="data-card-icon"><RotateCcw size={16} /></span><span><strong>Reset demo workspace</strong><small>Restore original sample syllabus and plan</small></span><ChevronRight size={16} /></button><div className="settings-help"><CircleHelp size={15} /><span>Need help? <button onClick={() => onNotify('Help center is coming soon.')}>Visit our help center</button></span></div></aside></div>
  </>
}

export default App
