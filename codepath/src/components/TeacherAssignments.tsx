import { Fragment, useState } from 'react'
import { EDITOR_NAMES, languages } from '../data/languages'
import { type Assignment, type Submission, deleteAssignment, dueLabel, isLate } from '../lib/assignments'
import { type ClassRow, formatWhen } from '../lib/classroom'
import type { User } from '../lib/profile'
import { linkTo, navigate, usePath } from '../lib/router'
import { similarWork } from '../lib/similarity'
import AssignmentBuilder, { type BuilderRequest } from './AssignmentBuilder'
import Redirect from './Redirect'
import RichText from './RichText'

type Work = { assignments: Assignment[]; submissions: Submission[] }

type Props = {
  classRow: ClassRow
  students: User[]
  teacherId: string
  work: Work
  onChange: (update: (w: Work) => Work) => void
  request: BuilderRequest | null // what the builder should start with, when it was opened from Insights
  onRequestUsed: () => void
}

// Students on the assignment's path, plus anyone who submitted before their path changed.
const studentsFor = (a: Assignment, students: User[], subs: Submission[]) => students.filter(s => s.language === a.path || subs.some(x => x.student_id === s.id))

function statusOf(a: Assignment, sub?: Submission) {
  if (!sub) return dueLabel(a.due_at).overdue ? { text: '✗ MISSING', color: '#ff6b6b' } : { text: '○ NOT STARTED', color: 'var(--secondary)' }
  if (sub.passed) return { text: isLate(a, sub) ? '✓ PASSED LATE' : '✓ PASSED', color: '#00ff88' }
  return { text: '↻ NEEDS WORK', color: '#ffb02e' }
}

// A class's assignments: the list, one assignment with everyone's work (/assignments/<id>), and the
// builder (/assignments/new).
export default function TeacherAssignments({ classRow, students, teacherId, work, onChange, request, onRequestUsed }: Props) {
  const sub = usePath().split('/')[2]
  const [message, setMessage] = useState<{ bad?: boolean; text: string } | null>(null)
  const note = <div role="status">{message && <div className={`cp-note ${message.bad ? 'bad' : 'ok'}`}>{message.text}</div>}</div>

  async function remove(a: Assignment) {
    if (!window.confirm(`Delete "${a.title}"? Your students' submissions to it are deleted too.`)) return
    try {
      await deleteAssignment(a.id)
      onChange(w => ({ assignments: w.assignments.filter(x => x.id !== a.id), submissions: w.submissions.filter(s => s.assignment_id !== a.id) }))
      setMessage({ text: 'Assignment deleted.' })
      navigate('/assignments')
    } catch { setMessage({ bad: true, text: 'The assignment could not be deleted. Try again.' }) }
  }

  if (sub === 'new') {
    return (
      <AssignmentBuilder classRow={classRow} students={students} teacherId={teacherId} request={request}
        onPublished={(a, n) => {
          onRequestUsed()
          onChange(w => ({ ...w, assignments: [a, ...w.assignments] }))
          setMessage({ text: n ? `Published. ${n} student${n === 1 ? '' : 's'} can see it now.` : 'Published. Students you add to this path will see it.' })
          navigate(`/assignments/${a.id}`, true)
        }} />
    )
  }

  if (sub) {
    const a = work.assignments.find(x => x.id === sub)
    return a ? <Results a={a} students={students} submissions={work.submissions.filter(s => s.assignment_id === a.id)} note={note} onRemove={() => remove(a)} /> : <Redirect to="/assignments" />
  }

  return (
    <div className="cp-stack" style={{ gap: '18px' }}>
      <div><a className="cp-btn primary" {...linkTo('/assignments/new')}>+ NEW ASSIGNMENT WITH EDUBOT</a></div>
      {note}
      {!work.assignments.length && (
        <p className="cp-say" style={{ maxWidth: '680px' }}>No assignments yet. Describe what you want and EduBot writes it for you. It knows what your students have finished, and tells you when something hasn&apos;t been taught yet.</p>
      )}
      <div className="cp-stack">
        {work.assignments.map(a => {
          const subs = work.submissions.filter(s => s.assignment_id === a.id)
          const passed = subs.filter(s => s.passed).length
          const due = dueLabel(a.due_at)
          const count = { passed, needsWork: subs.length - passed, notStarted: studentsFor(a, students, subs).filter(s => !subs.some(x => x.student_id === s.id)).length }
          return (
            <a key={a.id} className="cp-card link" {...linkTo(`/assignments/${a.id}`)}>
              <span className="cp-row" style={{ justifyContent: 'space-between' }}>
                <span>
                  <span style={{ display: 'block', fontSize: '16px' }}>{a.title}</span>
                  <span className="cp-muted">{languages[a.path]?.field ?? a.path} · <span style={{ color: due.overdue ? '#ff6b6b' : undefined }}>{due.text}</span></span>
                </span>
                <span style={{ display: 'flex', gap: '14px', fontSize: '13px', flexWrap: 'wrap' }}>
                  <span style={{ color: '#00ff88' }}>✓ {count.passed} passed</span>
                  <span style={{ color: '#ffb02e' }}>↻ {count.needsWork} need work</span>
                  <span className="cp-muted">○ {count.notStarted} not started</span>
                </span>
              </span>
            </a>
          )
        })}
      </div>
    </div>
  )
}

function Results({ a, students, submissions, note, onRemove }: { a: Assignment; students: User[]; submissions: Submission[]; note: React.ReactNode; onRemove: () => void }) {
  const [open, setOpen] = useState<string | null>(null)
  const due = dueLabel(a.due_at)
  const rows = studentsFor(a, students, submissions)
  const similar = similarWork(submissions, a.starter_code)
  const nameOf = (id: string) => students.find(s => s.id === id)?.username ?? 'another student'

  return (
    <div className="cp-stack" style={{ gap: '18px' }}>
      <div>
        <a {...linkTo('/assignments')} className="cp-muted" style={{ display: 'inline-block', padding: '4px 0', marginBottom: '8px' }}>← All assignments</a>
        <div className="cp-row" style={{ justifyContent: 'space-between' }}>
          <h2 className="cp-title" style={{ margin: 0 }}>{a.title}</h2>
          <button className="cp-btn small danger" onClick={onRemove}>DELETE</button>
        </div>
        <div className="cp-muted">
          {languages[a.path]?.field ?? a.path} · {EDITOR_NAMES[a.editor] ?? a.editor} · created {formatWhen(a.created_at)} · <span style={{ color: due.overdue ? '#ff6b6b' : undefined }}>{a.due_at ? `due ${formatWhen(a.due_at)} (${due.text})` : 'no due date'}</span>
        </div>
      </div>
      {note}

      <details className="cp-card">
        <summary style={{ cursor: 'pointer' }}>Instructions and checks</summary>
        <div style={{ marginTop: '12px' }}>
          <RichText text={a.instructions} />
          <ol style={{ fontSize: '14px', lineHeight: 1.8, paddingLeft: '22px', margin: '12px 0 0' }}>{a.checks.map((c, i) => <li key={i}>{c}</li>)}</ol>
          {a.topics.length > 0 && <div className="cp-muted" style={{ marginTop: '10px' }}>Uses: {a.topics.join(', ')}</div>}
        </div>
      </details>

      <section>
        <h3 className="cp-kicker" style={{ fontWeight: 'normal' }}>[ STUDENTS ]</h3>
        {!rows.length ? <p className="cp-muted">No students on this path in the class yet.</p> : (
          <div className="cp-scroll">
            <table className="cp-table">
              <thead><tr><th scope="col">STUDENT</th><th scope="col">STATUS</th><th scope="col">CHECKS</th><th scope="col">TRIES</th><th scope="col" className="cp-hide-phone">LAST SUBMITTED</th><th scope="col"><span className="cp-sr">Work</span></th></tr></thead>
              <tbody>
                {rows.map(s => {
                  const sub = submissions.find(x => x.student_id === s.id)
                  const status = statusOf(a, sub)
                  const like = similar.get(s.id)
                  return (
                    <Fragment key={s.id}>
                      <tr>
                        <td>{s.username}{like && <div className="cp-muted" title="How alike the two answers are, ignoring names, comments and the starter code">◎ very similar to {nameOf(like.other)}</div>}</td>
                        <td style={{ color: status.color, whiteSpace: 'nowrap' }}>{status.text}</td>
                        <td style={{ letterSpacing: '2px' }}>{sub ? a.checks.map((c, i) => <span key={i} title={c} style={{ color: sub.check_results[i] ? '#00ff88' : '#ff6b6b' }}>{sub.check_results[i] ? '✓' : '✗'}</span>) : '–'}</td>
                        <td>{sub?.attempts ?? 0}</td>
                        <td className="cp-muted cp-hide-phone">{sub ? formatWhen(sub.submitted_at) : '–'}</td>
                        <td style={{ textAlign: 'right' }}>{sub && <button className="cp-btn small" aria-expanded={open === s.id} onClick={() => setOpen(open === s.id ? null : s.id)}>{open === s.id ? 'HIDE' : 'VIEW WORK'}</button>}</td>
                      </tr>
                      {open === s.id && sub && (
                        <tr>
                          <td colSpan={6}>
                            <div className="cp-muted">{sub.passed ? `Passed ${formatWhen(sub.first_passed_at)}` : 'Latest submission'}</div>
                            <pre className="cp-code" dir="ltr" tabIndex={0} aria-label={`Code of ${s.username}`} style={{ maxHeight: '340px', overflow: 'auto', margin: '6px 0' }}>{sub.code}</pre>
                            {like && <div className="cp-note">◎ {Math.round(like.score * 100)}% of the code patterns match {nameOf(like.other)}&apos;s answer. Short exercises often look alike, so this is a reason to ask, not proof of copying.</div>}
                            <div className="cp-muted" style={{ marginTop: '8px' }}>EduBot&apos;s feedback</div>
                            <RichText text={sub.feedback || '–'} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
