import { useEffect, useRef, useState } from 'react'
import { type ClassRow, createClass, listClasses, listStudents } from '../lib/classroom'
import { type Assignment, type Submission, listAssignments, listSubmissions } from '../lib/assignments'
import { classStats, flagsFor } from '../lib/insights'
import type { User } from '../lib/profile'
import { fetchEarly, lazyPage } from '../lib/lazyPage'
import { linkTo, navigate } from '../lib/router'
import { store, stored } from '../lib/storage'
import { useUnread } from '../lib/unread'
import { useLoad } from '../lib/useLoad'
import type { BuilderRequest } from './AssignmentBuilder'
import AppShell, { type NavItem } from './AppShell'
import Avatar from './Avatar'
import ClassPage from './ClassPage'
import { Loading } from './EduBot'

const TeacherAssignments = lazyPage(() => import('./TeacherAssignments'), <Loading />)
const Insights = lazyPage(() => import('./Insights'), <Loading />)
const ClassChat = lazyPage(() => import('./ClassChat'), <Loading />)
const Settings = lazyPage(() => import('./Settings'), <Loading />)
const PAGES = [TeacherAssignments, Insights, ClassChat, Settings]

type Props = { user: User; page: string; onUserUpdate: (changes: Partial<User>) => void; onLogout: () => Promise<void> }

const TITLES: Record<string, string> = { classes: 'Your classes', assignments: 'Assignments', insights: 'Insights', chat: 'Class chat', settings: 'Settings' }
const REFRESH_AFTER_MS = 60_000

async function loadWork(classId: string): Promise<{ assignments: Assignment[]; submissions: Submission[] }> {
  const assignments = await listAssignments(classId)
  return { assignments, submissions: await listSubmissions(assignments.map(a => a.id)) }
}

// Everything a teacher sees: the frame, the class picker, and the chosen class's data.
export default function TeacherDashboard({ user, page, onUserUpdate, onLogout }: Props) {
  const classKey = `codepath_class_${user.id}` // the class chosen last on this device
  const [picked, setPicked] = useState(() => stored(classKey))
  const classes = useLoad(user.id, () => listClasses(user.id))
  const selected = classes.data?.find(c => c.id === picked) ?? classes.data?.[0]
  const id = selected?.id ?? ''
  const students = useLoad(id, async () => (id ? listStudents(id) : []))
  const work = useLoad(id, async () => (id ? loadWork(id) : { assignments: [], submissions: [] }))
  const stats = useLoad(id, async () => (id ? classStats(id) : { students: [], days: [] }))
  const unread = useUnread(id, user.id, page, 'chat')
  const [request, setRequest] = useState<BuilderRequest | null>(null)

  // Fetch the other pages while the teacher is still looking at the first one, so they open at once.
  useEffect(() => {
    const timer = setTimeout(() => fetchEarly(PAGES.map(p => p.load())), 800)
    return () => clearTimeout(timer)
  }, [])

  // Coming back to the tab after a while shows what the students did in the meantime.
  const refresh = useRef(() => {})
  useEffect(() => { refresh.current = () => { students.reload(); work.reload(); stats.reload() } })
  useEffect(() => {
    let last = Date.now()
    const onReturn = () => {
      if (document.hidden || Date.now() - last < REFRESH_AFTER_MS) return
      last = Date.now()
      refresh.current()
    }
    document.addEventListener('visibilitychange', onReturn)
    return () => document.removeEventListener('visibilitychange', onReturn)
  }, [])

  function pick(c: ClassRow | undefined) {
    setPicked(c?.id ?? null)
    store(classKey, c?.id ?? null)
    navigate(`/${page}`) // a student or an assignment that was open belongs to the other class
  }

  // Opens the assignment builder with a request already written.
  function askForAssignment(r: BuilderRequest) {
    setRequest(r)
    navigate('/assignments/new')
  }

  const needHelp = students.data && stats.data && work.data
    ? students.data.filter(s => flagsFor(s, stats.data!.students.find(x => x.id === s.id), work.data!.assignments, work.data!.submissions).length).length : 0

  const items: NavItem[] = [
    { page: 'classes', icon: '▦', label: 'Classes' },
    { page: 'assignments', icon: '✎', label: 'Tasks' },
    { page: 'insights', icon: '◉', label: 'Insights', badge: page === 'insights' ? 0 : needHelp },
    { page: 'chat', icon: '✉', label: 'Chat', badge: unread },
  ]

  function screen() {
    if (page === 'settings') return <Settings user={user} onUserUpdate={onUserUpdate} onLogout={onLogout} />
    if (classes.failed) return <LoadError what="Your classes" onRetry={classes.reload} />
    if (!classes.data) return <Loading />
    if (!selected) return <p className="cp-say" style={{ maxWidth: '640px' }}>Create your first class, for example &quot;Grade 10 A&quot;. Then add your students: each one gets a username and a password from you.</p>
    if (page === 'chat') return <ClassChat key={id} classId={id} className={selected.name} userId={user.id} canModerate />

    const failed = [students, work, stats].filter(x => x.failed && !x.data)
    if (failed.length) return <LoadError what="This class" onRetry={() => failed.forEach(x => x.reload())} />
    if (!students.data || !work.data || !stats.data) return <Loading />
    if (page === 'assignments') {
      return <TeacherAssignments key={id} classRow={selected} students={students.data} teacherId={user.id} work={work.data} onChange={work.change} request={request} onRequestUsed={() => setRequest(null)} />
    }
    if (page === 'insights') {
      return <Insights classRow={selected} userId={user.id} students={students.data} stats={stats.data} work={work.data} onAssign={askForAssignment}
        onClassChange={c => classes.change(list => list.map(x => (x.id === c.id ? c : x)))} />
    }
    return (
      <ClassPage key={id} classRow={selected} students={students.data} stats={stats.data} work={work.data}
        onStudentsChange={() => { students.reload(); stats.reload() }}
        onClassChange={c => classes.change(list => list.map(x => (x.id === c.id ? c : x)))}
        onClassDeleted={() => { classes.change(list => list.filter(x => x.id !== id)); pick(undefined) }} />
    )
  }

  return (
    <AppShell items={items} page={page}>
      <header className="cp-topbar">
        <h1 className="cp-title" style={{ margin: 0 }}>{TITLES[page]}</h1>
        <a {...linkTo('/settings')} aria-label="Settings"><Avatar name={user.username} url={user.avatar_url} size={44} /></a>
      </header>
      {page !== 'settings' && classes.data && (
        <ClassPicker classes={classes.data} selected={id} canAdd={page === 'classes'} teacherId={user.id} onPick={pick}
          onAdded={c => { classes.change(list => [...list, c]); pick(c) }} />
      )}
      {screen()}
    </AppShell>
  )
}

function ClassPicker({ classes, selected, canAdd, teacherId, onPick, onAdded }: {
  classes: ClassRow[]; selected: string; canAdd: boolean; teacherId: string; onPick: (c: ClassRow) => void; onAdded: (c: ClassRow) => void
}) {
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function add() {
    setBusy(true)
    setFailed(false)
    try { onAdded(await createClass(teacherId, name)); setName('') } catch { setFailed(true) }
    setBusy(false)
  }

  return (
    <div className="cp-row" style={{ gap: '8px', marginBottom: '20px' }}>
      {classes.length > 0 && (
        <div className="cp-tabs" role="group" aria-label="Class">
          {classes.map(c => <button key={c.id} className="cp-tab" aria-pressed={c.id === selected} onClick={() => onPick(c)}>{c.name}</button>)}
        </div>
      )}
      {canAdd && (
        <form className="cp-row" style={{ gap: '8px', flexWrap: 'nowrap' }} onSubmit={e => { e.preventDefault(); add() }}>
          <input className="cp-field" style={{ width: '170px', padding: '6px 10px' }} aria-label="New class name" value={name} onChange={e => setName(e.target.value)} placeholder="new class name" maxLength={60} />
          <button className="cp-btn small primary" disabled={busy || !name.trim()}>+ CLASS</button>
        </form>
      )}
      {failed && <div role="alert" className="cp-note bad">The class could not be created. Try again.</div>}
    </div>
  )
}

const LoadError = ({ what, onRetry }: { what: string; onRetry: () => void }) => (
  <div className="cp-note bad" role="alert">{what} could not be loaded. Check your connection. <button className="cp-btn small" style={{ marginLeft: '8px' }} onClick={onRetry}>TRY AGAIN</button></div>
)
