import { useEffect, useState, type CSSProperties } from 'react'
import type { Theme } from '../lib/themes'
import type { User } from '../lib/profile'
import { type ClassRow, formatWhen } from '../lib/classroom'
import { languages } from '../data/languages'
import {
  type Assignment, type Submission, EDITOR_NAMES, listAssignments, listSubmissions, deleteAssignment, dueLabel, isLate,
} from '../lib/assignments'
import AssignmentBuilder from './AssignmentBuilder'
import RichText from './RichText'

type Props = { classRow: ClassRow; students: User[]; studentsLoaded: boolean; teacherId: string; t: Theme }

type View = { kind: 'list' } | { kind: 'build' } | { kind: 'detail'; id: string }

async function loadClass(classId: string) {
  const list = await listAssignments(classId)
  const subs = await listSubmissions(list.map(a => a.id))
  return { list, subs }
}

// A class's assignments: create them with EduBot, then follow who has passed, who needs work and who hasn't started.
export default function TeacherAssignments({ classRow, students, studentsLoaded, teacherId, t }: Props) {
  const [view, setView] = useState<View>({ kind: 'list' })
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [openWork, setOpenWork] = useState<string | null>(null)

  useEffect(() => {
    let current = true
    loadClass(classRow.id)
      .then(({ list, subs }) => { if (current) { setAssignments(list); setSubmissions(subs); setLoaded(true) } })
      .catch(() => current && setError('[ ERROR ] Could not load the assignments.'))
    return () => { current = false }
  }, [classRow.id])

  async function refresh() {
    setError(''); setInfo('')
    try {
      const { list, subs } = await loadClass(classRow.id)
      setAssignments(list); setSubmissions(subs)
    } catch { setError('[ ERROR ] Could not load the assignments.') }
  }

  async function remove(a: Assignment) {
    if (!window.confirm(`Delete "${a.title}"? Your students' submissions to it are deleted too.`)) return
    setError(''); setInfo('')
    try {
      await deleteAssignment(a.id)
      setAssignments(prev => prev.filter(x => x.id !== a.id))
      setSubmissions(prev => prev.filter(s => s.assignment_id !== a.id))
      setView({ kind: 'list' })
      setInfo('Assignment deleted.')
    } catch { setError('[ ERROR ] Could not delete the assignment.') }
  }

  const button = (primary = false): CSSProperties => ({
    background: primary ? t.border : 'transparent', border: `1px solid ${primary ? t.primary : t.secondary}`,
    color: primary ? t.primary : t.secondary, padding: '8px 14px', fontFamily: t.font, fontSize: '11px', letterSpacing: '1px', cursor: 'pointer',
  })
  const label: CSSProperties = { color: t.secondary, fontSize: '10px', letterSpacing: '3px', margin: '18px 0 10px' }

  // Students on the assignment's path, plus anyone who submitted before their path changed.
  function studentsFor(a: Assignment) {
    const subs = submissions.filter(s => s.assignment_id === a.id)
    return students.filter(s => s.language === a.path || subs.some(x => x.student_id === s.id))
  }

  function status(a: Assignment, sub?: Submission) {
    if (!sub) return dueLabel(a.due_at).overdue ? { text: 'MISSING', color: '#ff4444' } : { text: 'NOT STARTED', color: t.secondary }
    if (sub.passed) return { text: isLate(a, sub) ? 'PASSED · LATE' : 'PASSED', color: '#00ff88' }
    return { text: 'NEEDS WORK', color: '#ffb02e' }
  }

  if (view.kind === 'build') {
    return (
      <AssignmentBuilder
        classRow={classRow} students={students} teacherId={teacherId} t={t}
        onCancel={() => setView({ kind: 'list' })}
        onPublished={(a, n) => {
          setAssignments(prev => [a, ...prev])
          setView({ kind: 'detail', id: a.id })
          setInfo(n ? `Published. ${n} student${n === 1 ? '' : 's'} can see it now.` : 'Published. Students you add to this path will see it.')
        }}
      />
    )
  }

  const notices = (
    <>
      {error && <div role="alert" style={{ color: '#ff4444', fontSize: '12px', marginBottom: '12px' }}>{error}</div>}
      {info && <div role="status" style={{ color: '#00ff88', fontSize: '12px', marginBottom: '12px' }}>{info}</div>}
    </>
  )

  const selected = view.kind === 'detail' ? assignments.find(a => a.id === view.id) : undefined
  if (selected) {
    const a = selected
    const due = dueLabel(a.due_at)
    const rows = studentsFor(a)
    return (
      <div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
          <button style={button()} onClick={() => { setView({ kind: 'list' }); setInfo(''); setOpenWork(null) }}>← ALL ASSIGNMENTS</button>
          <button style={button()} onClick={refresh}>↻ REFRESH</button>
          <button style={{ ...button(), borderColor: '#ff4444', color: '#ff4444' }} onClick={() => remove(a)}>DELETE</button>
        </div>
        {notices}
        <div style={{ color: t.primary, fontSize: '20px', letterSpacing: '1px' }}>{a.title}</div>
        <div style={{ color: t.secondary, fontSize: '11px', margin: '4px 0 14px' }}>
          {languages[a.path]?.field ?? a.path} · {EDITOR_NAMES[a.editor] ?? a.editor} · created {formatWhen(a.created_at)} · <span style={{ color: due.overdue ? '#ff4444' : t.secondary }}>{a.due_at ? `due ${formatWhen(a.due_at)} (${due.text})` : 'no due date'}</span>
        </div>
        <div style={{ background: t.bgSecondary, border: `1px solid ${t.border}`, padding: '14px 16px' }}>
          <RichText text={a.instructions} t={t} />
          <div style={{ color: t.secondary, fontSize: '10px', letterSpacing: '2px', margin: '12px 0 6px' }}>CHECKS</div>
          {a.checks.map((c, i) => <div key={i} style={{ color: t.primary, fontSize: '12px', lineHeight: 1.7 }}>{i + 1}. {c}</div>)}
          {a.topics.length > 0 && <div style={{ color: t.secondary, fontSize: '11px', marginTop: '10px' }}>Uses: {a.topics.join(', ')}</div>}
        </div>

        <div style={label}>[ STUDENTS ]</div>
        {rows.length === 0 ? (
          <div style={{ color: t.secondary, fontSize: '12px' }}>&gt;&gt; No students on this path in the class yet.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', color: t.primary, minWidth: '640px' }}>
              <thead>
                <tr style={{ color: t.secondary, fontSize: '10px', letterSpacing: '1px', textAlign: 'left' }}>
                  {['STUDENT', 'STATUS', 'CHECKS', 'ATTEMPTS', 'LAST SUBMITTED', ''].map(h => <th key={h} style={{ padding: '8px', borderBottom: `1px solid ${t.border}`, fontWeight: 'normal' }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map(s => {
                  const sub = submissions.find(x => x.assignment_id === a.id && x.student_id === s.id)
                  const st = status(a, sub)
                  const open = openWork === s.id
                  return [
                    <tr key={s.id} style={{ borderBottom: open ? 'none' : `1px solid ${t.border}` }}>
                      <td style={{ padding: '10px 8px' }}>{s.username}</td>
                      <td style={{ padding: '10px 8px', color: st.color }}>{st.text}</td>
                      <td style={{ padding: '10px 8px', letterSpacing: '2px' }}>
                        {sub ? a.checks.map((_, i) => <span key={i} title={a.checks[i]} style={{ color: sub.check_results[i] ? '#00ff88' : '#ff6b6b' }}>{sub.check_results[i] ? '✓' : '✗'}</span>) : <span style={{ color: t.secondary }}>—</span>}
                      </td>
                      <td style={{ padding: '10px 8px' }}>{sub?.attempts ?? 0}</td>
                      <td style={{ padding: '10px 8px', color: t.secondary }}>{sub ? formatWhen(sub.submitted_at) : '—'}</td>
                      <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                        {sub && <button style={{ ...button(true), padding: '5px 10px' }} onClick={() => setOpenWork(open ? null : s.id)}>{open ? 'HIDE' : 'VIEW WORK'}</button>}
                      </td>
                    </tr>,
                    open && sub && (
                      <tr key={`${s.id}-work`} style={{ borderBottom: `1px solid ${t.border}` }}>
                        <td colSpan={6} style={{ padding: '0 8px 14px' }}>
                          <div style={{ color: t.secondary, fontSize: '10px', letterSpacing: '2px', margin: '4px 0 6px' }}>
                            {sub.passed ? `PASSED ${formatWhen(sub.first_passed_at)}` : 'LATEST SUBMISSION'}
                          </div>
                          <pre style={{ background: t.bgTertiary, border: `1px solid ${t.border}`, padding: '10px 12px', margin: 0, maxHeight: '320px', overflow: 'auto', fontFamily: "'Share Tech Mono', monospace", fontSize: '12px', color: t.primary, whiteSpace: 'pre-wrap' }}>{sub.code}</pre>
                          <div style={{ color: t.secondary, fontSize: '10px', letterSpacing: '2px', margin: '10px 0 4px' }}>EDUBOT'S FEEDBACK</div>
                          <RichText text={sub.feedback || '—'} t={t} />
                        </td>
                      </tr>
                    ),
                  ]
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ color: t.primary, fontSize: '18px', letterSpacing: '2px' }}>Assignments · {classRow.name}</div>
        {/* EduBot needs the class's students to know what they have learned. */}
        <button style={{ ...button(true), opacity: studentsLoaded ? 1 : 0.5 }} disabled={!studentsLoaded} onClick={() => { setView({ kind: 'build' }); setInfo('') }}>
          {studentsLoaded ? '+ NEW ASSIGNMENT WITH EDUBOT' : 'LOADING CLASS...'}
        </button>
        {assignments.length > 0 && <button style={button()} onClick={refresh}>↻ REFRESH</button>}
      </div>
      {notices}
      {loaded && assignments.length === 0 && (
        <div style={{ color: t.secondary, fontSize: '12px', lineHeight: 1.8 }}>
          &gt;&gt; No assignments yet. Click <b>+ NEW ASSIGNMENT WITH EDUBOT</b> and describe what you want; EduBot writes it for you and warns you if it needs something your students haven't learned yet.
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {assignments.map(a => {
          const rows = studentsFor(a)
          const subs = submissions.filter(s => s.assignment_id === a.id)
          const passed = subs.filter(s => s.passed).length
          const needsWork = subs.filter(s => !s.passed).length
          const notStarted = rows.filter(s => !subs.some(x => x.student_id === s.id)).length
          const due = dueLabel(a.due_at)
          return (
            <div key={a.id} role="button" tabIndex={0} onClick={() => { setView({ kind: 'detail', id: a.id }); setInfo('') }}
              onKeyDown={e => e.key === 'Enter' && setView({ kind: 'detail', id: a.id })}
              style={{ background: t.bgSecondary, border: `1px solid ${t.border}`, padding: '14px 18px', cursor: 'pointer', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '220px' }}>
                <div style={{ color: t.primary, fontSize: '14px', letterSpacing: '1px' }}>{a.title}</div>
                <div style={{ color: t.secondary, fontSize: '11px', marginTop: '3px' }}>
                  {languages[a.path]?.field ?? a.path} · <span style={{ color: due.overdue ? '#ff4444' : t.secondary }}>{due.text}</span>
                </div>
              </div>
              <div style={{ fontSize: '11px', letterSpacing: '1px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ color: '#00ff88' }}>{passed} passed</span>
                <span style={{ color: '#ffb02e' }}>{needsWork} need work</span>
                <span style={{ color: t.secondary }}>{notStarted} not started</span>
              </div>
              <span style={{ color: t.secondary }}>→</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
