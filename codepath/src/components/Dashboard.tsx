import { useCallback, useEffect, useRef, useState } from 'react'
import { resolvePath } from '../data/languages'
import { myAssignments, listSubmissions, assignmentStatus, type Assignment, type Submission } from '../lib/assignments'
import { localDate } from '../lib/dates'
import { loadLessons } from '../lib/lessons'
import { type AnswerEvent, myAnswers, topicsFor } from '../lib/mastery'
import { type User, loadProfile, saveProfile } from '../lib/profile'
import { type LearningEvent, type Progress, completeLevel, finishInterview, finishPractice, logEvent, recentXp, recordVisit } from '../lib/progress'
import { rewardToasts } from '../lib/rewards'
import { fetchEarly, lazyPage } from '../lib/lazyPage'
import { linkTo, usePath } from '../lib/router'
import { supabase } from '../lib/supabase'
import { useUnread } from '../lib/unread'
import { useLoad } from '../lib/useLoad'
import { levelInfo } from '../lib/xp'
import AppShell, { type NavItem } from './AppShell'
import Avatar from './Avatar'
import { Loading } from './EduBot'
import Home from './Home'
import Toasts, { type Toast } from './Toasts'

const Learn = lazyPage(() => import('./Learn'), <Loading />)
const Practice = lazyPage(() => import('./Practice'), <Loading />)
const Playground = lazyPage(() => import('./Playground'), <Loading />)
const Stats = lazyPage(() => import('./Stats'), <Loading />)
const Resources = lazyPage(() => import('./Resources'), <Loading />)
const Interview = lazyPage(() => import('./Interview'), <Loading />)
const StudentAssignments = lazyPage(() => import('./StudentAssignments'), <Loading />)
const ClassChat = lazyPage(() => import('./ClassChat'), <Loading />)
const Settings = lazyPage(() => import('./Settings'), <Loading />)
const PAGES = [Learn, Practice, Playground, Stats, Resources, Interview, StudentAssignments, ClassChat, Settings]

type Props = {
  user: User
  page: string
  onUserUpdate: (changes: Partial<User>) => void
  onLogout: () => Promise<void>
}

const TITLES: Record<string, string> = {
  learn: 'Your path', practice: 'Practice', playground: 'Playground', stats: 'Your progress', resources: 'Learning materials',
  interview: 'Mock interview', assignments: 'Assignments', class: 'Class chat', settings: 'Settings',
}

const none: never[] = []

// Everything a learner or student sees after logging in: the frame, and the data its pages share.
export default function Dashboard({ user, page, onUserUpdate, onLogout }: Props) {
  const path = resolvePath(user.language)
  const student = user.role === 'student'
  const completed = user.completed_levels ?? none
  const subPage = usePath().split('/')[2]

  const [toasts, setToasts] = useState<Toast[]>([])
  const nextToast = useCallback(() => setToasts(list => list.slice(1)), [])
  const week = useLoad(user.id, () => recentXp())
  const answers = useLoad(`${user.id}:${path.id}`, () => myAnswers(user.id, path.id))
  const classroom = useLoad(`${user.id}:${user.class_id}`, async () => {
    if (!student) return { name: null, assignments: [] as Assignment[], submissions: [] as Submission[] }
    const [assignments, { data: row }] = await Promise.all([
      myAssignments(),
      supabase.from('classes').select('name').eq('id', user.class_id ?? '').maybeSingle(),
    ])
    return { name: (row?.name as string) ?? null, assignments, submissions: await listSubmissions(assignments.map(a => a.id)) }
  })
  const { assignments, submissions, name: className } = classroom.data ?? { assignments: none, submissions: none, name: null }
  const openAssignments = assignments.filter(a => assignmentStatus(a, submissions) !== 'PASSED').length
  const fading = topicsFor(path, completed, answers.data ?? none).filter(t => t.due).length

  const unread = useUnread(user.class_id, user.id, page, 'class')

  // The newest user, for work that finishes later.
  const latest = useRef(user)
  useEffect(() => { latest.current = user })

  // Shows what a finished piece of work earned, and takes over the new profile.
  function show(p: Progress, reason: string) {
    setToasts(list => [...list, ...rewardToasts(latest.current, p, reason)])
    onUserUpdate(p.user)
    if (p.xp) week.reload()
  }
  const showLatest = useRef(show)
  useEffect(() => { showLatest.current = show })

  // Counts today's visit: when the page opens, and when a tab left open is used on another day.
  useEffect(() => {
    let counted = ''
    async function visit() {
      const today = localDate()
      if (document.hidden || counted === today) return
      counted = today
      try { showLatest.current(await recordVisit(), 'Daily login') } catch (e) {
        counted = ''
        console.error('Could not record the visit:', e)
      }
    }
    visit()
    document.addEventListener('visibilitychange', visit)
    return () => document.removeEventListener('visibilitychange', visit)
  }, [user.id])

  // Fetch the other pages and the lessons while the person is still looking at the first one, so they open at once.
  useEffect(() => {
    const timer = setTimeout(() => fetchEarly([...PAGES.map(p => p.load()), loadLessons(path.id)]), 800)
    return () => clearTimeout(timer)
  }, [path.id])

  function log(e: LearningEvent) {
    logEvent(user.id, path.id, e)
    if (e.correct === undefined || e.levelId === undefined) return
    const answer: AnswerEvent = { kind: e.kind, correct: e.correct, step_index: e.stepIndex ?? null, level_id: e.levelId, created_at: new Date().toISOString(), detail: e.detail as AnswerEvent['detail'] }
    answers.change(list => [...list, answer])
  }

  async function assignmentSubmitted(s: Submission, a: Assignment) {
    const before = submissions.find(x => x.assignment_id === a.id)
    classroom.change(c => ({ ...c, submissions: [...c.submissions.filter(x => x.assignment_id !== a.id), s] }))
    logEvent(user.id, a.path, { kind: 'assignment', correct: s.passed, detail: { assignmentId: a.id, attempt: s.attempts } })
    if (!s.passed || before?.passed) return
    // The database has just added the XP, so read the profile again.
    const fresh = await loadProfile(user.id).catch(() => null)
    if (fresh) show({ user: fresh, xp: (fresh.xp ?? 0) - (latest.current.xp ?? 0), badges: [], certificates: [] }, 'Assignment passed')
  }

  async function changeGoal(daily_goal: number) {
    const before = user.daily_goal
    onUserUpdate({ daily_goal })
    try { await saveProfile(user.id, { daily_goal }) } catch { onUserUpdate({ daily_goal: before }) }
  }

  const items: NavItem[] = [
    { page: 'home', icon: '⌂', label: 'Home' },
    { page: 'learn', icon: '◈', label: 'Learn' },
    { page: 'practice', icon: '↻', label: 'Practice', badge: page === 'practice' ? 0 : fading },
    ...(student ? [{ page: 'assignments', icon: '✎', label: 'Tasks', badge: openAssignments }, { page: 'class', icon: '✉', label: 'Class', badge: unread }] : []),
    { page: 'playground', icon: '▷', label: 'Playground', extra: student },
    { page: 'stats', icon: '▤', label: 'Stats', extra: student },
    { page: 'interview', icon: '◇', label: 'Interview', extra: true },
    { page: 'resources', icon: '◎', label: 'Resources', extra: true },
  ]
  const level = levelInfo(user.xp ?? 0)

  function screen() {
    switch (page) {
      case 'learn': return <Learn path={path} userId={user.id} completed={completed} log={log} onPassed={async (stepIndex, levelId, r) => show(await completeLevel(path.id, stepIndex, levelId, r), 'Level complete')} />
      case 'practice':
        if (answers.failed) return <LoadError what="Your practice questions" onRetry={answers.reload} />
        return answers.data ? <Practice key={path.id} path={path} completed={completed} answers={answers.data} log={log} onFinished={async (right, total) => show(await finishPractice(right, total), 'Practice done')} /> : <Loading />
      case 'playground': return <Playground userId={user.id} path={path} />
      case 'stats': return <Stats user={user} path={path} completed={completed} week={week.data ?? none} answers={answers.data ?? none} />
      case 'resources': return <Resources path={path} />
      case 'interview': return <Interview path={path} onFinish={async (score, difficulty) => {
        log({ kind: 'interview', detail: { score, level: difficulty } })
        show(await finishInterview(score), 'Mock interview')
      }} />
      case 'assignments':
        if (classroom.failed) return <LoadError what="Your assignments" onRetry={classroom.reload} />
        return classroom.data ? <StudentAssignments user={user} assignments={assignments} submissions={submissions} onSubmitted={assignmentSubmitted} /> : <Loading />
      case 'class':
        if (!classroom.data) return classroom.failed ? <LoadError what="Your class" onRetry={classroom.reload} /> : <Loading />
        return user.class_id && className ? <ClassChat classId={user.class_id} className={className} userId={user.id} />
          : <p className="cp-say">You are not in a class right now. Ask your teacher to add you to one.</p>
      case 'settings': return <Settings user={user} onUserUpdate={onUserUpdate} onLogout={onLogout} />
      default: return <Home user={user} path={path} completed={completed} week={week.data ?? none} fading={fading} openAssignments={openAssignments} onGoal={changeGoal} />
    }
  }

  return (
    <AppShell items={items} page={page}>
      {/* Steps, levels and single assignments have a title of their own. */}
      {!subPage && (
        <header className="cp-topbar">
          <h1 className="cp-title" style={{ margin: 0, overflowWrap: 'anywhere' }}>{page === 'home' ? <>Hi, {user.username} <span className="cp-wave" aria-hidden="true">👋</span></> : TITLES[page]}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
            <a {...linkTo('/stats')} title={`${user.xp ?? 0} XP in total`} style={{ textDecoration: 'none', width: '150px' }} className="cp-hide-phone">
              <span style={{ fontSize: '12px' }}>Level {level.level} · {level.title}</span>
              <span className="cp-bar" style={{ display: 'block', margin: '4px 0' }}><span className="fill" style={{ width: `${level.percent}%` }} /></span>
              <span className="cp-muted" style={{ fontSize: '12px' }}>{level.into}/{level.needed} XP</span>
            </a>
            <a {...linkTo('/settings')} aria-label="Settings"><Avatar name={user.username} url={user.avatar_url} size={44} /></a>
          </div>
        </header>
      )}
      {screen()}
      <Toasts toasts={toasts} onDone={nextToast} />
    </AppShell>
  )
}

const LoadError = ({ what, onRetry }: { what: string; onRetry: () => void }) => (
  <div className="cp-note bad" role="alert">{what} could not be loaded. Check your connection. <button className="cp-btn small" style={{ marginLeft: '8px' }} onClick={onRetry}>TRY AGAIN</button></div>
)
