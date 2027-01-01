import { useState, type FormEvent } from 'react'
import { languages } from '../data/languages'
import type { Assignment, Submission } from '../lib/assignments'
import { type ClassRow, PATH_OPTIONS, classAdmin, commonPath, deleteClass, formatMinutes, formatWhen, updateClass } from '../lib/classroom'
import { type ClassStats, flagsFor, levelReports } from '../lib/insights'
import type { User } from '../lib/profile'
import { pathProgress } from '../lib/progress'
import { linkTo, navigate, usePath } from '../lib/router'
import { levelInfo } from '../lib/xp'
import Avatar from './Avatar'
import Flags from './Flags'
import Redirect from './Redirect'

type Props = {
  classRow: ClassRow
  students: User[]
  stats: ClassStats
  work: { assignments: Assignment[]; submissions: Submission[] }
  onStudentsChange: () => void
  onClassChange: (c: ClassRow) => void
  onClassDeleted: () => void
}

const MIN_PASSWORD = 8

// Runs one action at a time and shows how it went.
function useAction() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ bad?: boolean; text: string } | null>(null)
  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true)
    setMessage(null)
    try { await action(); setMessage({ text: done }) } catch (e) { setMessage({ bad: true, text: (e as Error).message || 'That did not work. Try again.' }) }
    setBusy(false)
  }
  return { busy, run, note: <div role="status">{message && <div className={`cp-note ${message.bad ? 'bad' : 'ok'}`}>{message.text}</div>}</div> }
}

const PathSelect = ({ value, label, disabled, onChange }: { value: string; label: string; disabled?: boolean; onChange: (id: string) => void }) => (
  <select className="cp-field" aria-label={label} value={value} disabled={disabled} onChange={e => onChange(e.target.value)} style={{ maxWidth: '100%' }}>
    {PATH_OPTIONS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
  </select>
)

// A class with its students (/classes), or one student (/classes/<id>).
export default function ClassPage(props: Props) {
  const studentId = usePath().split('/')[2]
  if (!studentId) return <ClassList {...props} />
  const student = props.students.find(s => s.id === studentId)
  return student ? <StudentPage key={student.id} {...props} student={student} /> : <Redirect to="/classes" />
}

function ClassList({ classRow, students, stats, work, onStudentsChange, onClassChange, onClassDeleted }: Props) {
  const { busy, run, note } = useAction()
  const [form, setForm] = useState({ username: '', password: '', language: '' })
  const [renameTo, setRenameTo] = useState<string | null>(null)
  const language = form.language || commonPath(students)

  function addStudent(e: FormEvent) {
    e.preventDefault()
    const username = form.username.trim().toLowerCase()
    run(async () => {
      await classAdmin({ action: 'create_student', class_id: classRow.id, username, password: form.password, language })
      setForm({ username: '', password: '', language: form.language })
      onStudentsChange()
    }, `${username} can log in now with that username and the password you chose.`)
  }

  return (
    <div className="cp-stack" style={{ gap: '22px' }}>
      {renameTo === null ? (
        <div className="cp-row">
          <h2 style={{ fontSize: '20px', fontWeight: 'normal', margin: 0 }}>{classRow.name}</h2>
          <span className="cp-muted">{students.length} student{students.length === 1 ? '' : 's'}</span>
          <button className="cp-btn small" onClick={() => setRenameTo(classRow.name)}>RENAME</button>
          <button className="cp-btn small danger" disabled={busy} onClick={() => {
            if (window.confirm(`Delete "${classRow.name}" with its chat and assignments? Its students keep their accounts but leave the class, and you can't manage them any more.`)) {
              run(async () => { await deleteClass(classRow.id); onClassDeleted() }, 'Class deleted.')
            }
          }}>DELETE CLASS</button>
        </div>
      ) : (
        <form className="cp-row" onSubmit={e => {
          e.preventDefault()
          const name = renameTo.trim()
          run(async () => { await updateClass(classRow.id, { name }); onClassChange({ ...classRow, name }); setRenameTo(null) }, 'Class renamed.')
        }}>
          <input autoFocus className="cp-field" aria-label="Class name" value={renameTo} maxLength={60} onChange={e => setRenameTo(e.target.value)} />
          <button className="cp-btn primary" disabled={busy || !renameTo.trim()}>SAVE</button>
          <button type="button" className="cp-btn" onClick={() => setRenameTo(null)}>CANCEL</button>
        </form>
      )}

      <section className="cp-card">
        <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: '0 0 10px' }}>[ ADD A STUDENT ]</h2>
        <form className="cp-row" style={{ gap: '8px' }} onSubmit={addStudent}>
          <input className="cp-field" style={{ flex: '1 1 170px' }} aria-label="Student username" placeholder="username (e.g. ahmed.k)" autoCapitalize="none" autoComplete="off" value={form.username} maxLength={30} onChange={e => setForm({ ...form, username: e.target.value })} />
          <input className="cp-field" style={{ flex: '1 1 170px' }} aria-label="Student password" placeholder="password (8+ characters)" autoCapitalize="none" autoComplete="off" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          <PathSelect label="Student path" value={language} onChange={id => setForm({ ...form, language: id })} />
          <button className="cp-btn primary" disabled={busy || !form.username.trim() || form.password.length < MIN_PASSWORD}>{busy ? 'WORKING...' : '+ ADD STUDENT'}</button>
        </form>
      </section>
      {note}

      {!students.length ? <p className="cp-muted">No students yet. Add the first one above.</p> : (
        <section>
          <h2 className="cp-kicker" style={{ fontWeight: 'normal' }}>[ STUDENTS ]</h2>
          <div className="cp-scroll">
            <table className="cp-table">
              <thead><tr><th scope="col">STUDENT</th><th scope="col">PROGRESS</th><th scope="col" className="cp-hide-phone">LAST ACTIVE</th><th scope="col">NEEDS HELP?</th></tr></thead>
              <tbody>
                {students.map(s => {
                  const path = languages[s.language]
                  const progress = path && pathProgress(path, s.completed_levels ?? [])
                  const own = stats.students.find(x => x.id === s.id)
                  const flags = flagsFor(s, own, work.assignments, work.submissions)
                  return (
                    <tr key={s.id}>
                      <td>
                        <a {...linkTo(`/classes/${s.id}`)} style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}><Avatar name={s.username} url={s.avatar_url} size={32} />{s.username}</a>
                      </td>
                      <td style={{ minWidth: '120px' }}>
                        {progress && <>
                          <div>{progress.doneLevels}/{progress.totalLevels} <span className="cp-muted cp-hide-phone">{path.firstLanguage}</span></div>
                          <div className="cp-bar" style={{ height: '4px', marginTop: '4px' }}><div style={{ width: `${progress.percent}%` }} /></div>
                        </>}
                      </td>
                      <td className="cp-muted cp-hide-phone">{own?.last_at ? formatWhen(own.last_at) : 'never'}</td>
                      <td>{flags.length ? <Flags flags={flags.slice(0, 2)} /> : <span className="cp-muted">✓ on track</span>}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="cp-muted" style={{ marginTop: '8px' }}>Open a student to see every level, change their path or password, or remove them.</p>
        </section>
      )}
    </div>
  )
}

function StudentPage({ student, stats, work, onStudentsChange }: Props & { student: User }) {
  const { busy, run, note } = useAction()
  const [password, setPassword] = useState('')
  const own = stats.students.find(x => x.id === student.id)
  const flags = flagsFor(student, own, work.assignments, work.submissions)
  const path = languages[student.language]
  const levels = levelReports(student, own)
  const level = levelInfo(student.xp ?? 0)
  const timed = levels.flatMap(l => (l.done && l.minutes !== undefined ? [l.minutes] : [])).sort((a, b) => a - b)

  const tiles = [
    ['LEVELS DONE', `${levels.filter(l => l.done).length}/${levels.length}`],
    // The median: one level left open over a weekend would make an average meaningless.
    ['USUAL TIME PER LEVEL', formatMinutes(timed.length ? timed[Math.floor((timed.length - 1) / 2)] : undefined)],
    ['CODE RUNS', String(own?.runs ?? 0)],
    ['QUESTIONS TO EDUBOT', String(own?.tutor ?? 0)],
  ]

  return (
    <div className="cp-stack" style={{ gap: '22px' }}>
      <div>
        <a {...linkTo('/classes')} className="cp-muted" style={{ display: 'inline-block', padding: '4px 0', marginBottom: '8px' }}>← All students</a>
        <div className="cp-row">
          <Avatar name={student.username} url={student.avatar_url} size={48} />
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 'normal', margin: 0 }}>{student.username}</h2>
            <div className="cp-muted">{path?.field} · level {level.level} {level.title} · {student.xp ?? 0} XP · {student.streak ?? 0}-day streak · last active {own?.last_at ? formatWhen(own.last_at) : 'never'}</div>
          </div>
        </div>
      </div>

      {flags.length > 0 && <section className="cp-card" style={{ borderColor: '#ffb02e66' }}><h3 className="cp-kicker" style={{ fontWeight: 'normal', marginTop: 0 }}>[ NEEDS HELP? ]</h3><Flags flags={flags} /></section>}

      <div className="cp-tiles">
        {tiles.map(([name, value]) => <div key={name} className="cp-card"><div className="cp-muted">{name}</div><div style={{ fontSize: '24px' }}>{value}</div></div>)}
      </div>

      <section className="cp-card cp-stack">
        <h3 className="cp-kicker" style={{ fontWeight: 'normal', margin: 0 }}>[ ACCOUNT ]</h3>
        <div className="cp-row">
          <PathSelect label={`Path for ${student.username}`} value={student.language} disabled={busy}
            onChange={language => run(async () => { await classAdmin({ action: 'update_student', student_id: student.id, language }); onStudentsChange() }, 'Path changed. Progress on the earlier path is kept.')} />
          <form className="cp-row" style={{ gap: '8px' }} onSubmit={e => {
            e.preventDefault()
            run(async () => { await classAdmin({ action: 'update_student', student_id: student.id, password }); setPassword('') }, 'Password changed.')
          }}>
            <input className="cp-field" aria-label={`New password for ${student.username}`} placeholder="new password (8+ characters)" autoCapitalize="none" autoComplete="off" value={password} onChange={e => setPassword(e.target.value)} />
            <button className="cp-btn" disabled={busy || password.length < MIN_PASSWORD}>CHANGE PASSWORD</button>
          </form>
          <button className="cp-btn danger" disabled={busy} onClick={() => {
            if (!window.confirm(`Remove ${student.username}? Their account and all their progress are deleted for good.`)) return
            run(async () => { await classAdmin({ action: 'remove_student', student_id: student.id }); onStudentsChange(); navigate('/classes') }, 'Removed.')
          }}>REMOVE STUDENT</button>
        </div>
        {note}
      </section>

      {path?.steps.map((step, si) => (
        <section key={step.name}>
          <h3 style={{ fontSize: '15px', fontWeight: 'normal', margin: '0 0 6px' }}>{si + 1}. {step.name}</h3>
          <div className="cp-scroll">
            <table className="cp-table">
              <thead><tr><th scope="col" style={{ width: '40%' }}>LEVEL</th><th scope="col">STATUS</th><th scope="col">QUIZ</th><th scope="col">FAILED CHECKS</th><th scope="col">HINTS</th><th scope="col">START TO PASS</th></tr></thead>
              <tbody>
                {levels.filter(l => l.stepIndex === si).map(l => (
                  <tr key={l.levelId} style={{ opacity: l.done || l.stats ? 1 : 0.6 }}>
                    <td>{l.title}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{l.done ? `✓ ${l.stats?.passed_at ? formatWhen(l.stats.passed_at) : 'done'}` : l.stats ? '◐ started' : '○ not started'}</td>
                    <td>{l.stats?.quiz ? `${l.stats.quiz_ok}/${l.stats.quiz}` : '–'}</td>
                    <td>{l.stats ? l.stats.fails : '–'}</td>
                    <td>{l.stats ? l.stats.hints : '–'}</td>
                    <td>{l.done ? formatMinutes(l.minutes) : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  )
}
