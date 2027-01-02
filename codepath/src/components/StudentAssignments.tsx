import { useState } from 'react'
import { EDITOR_NAMES } from '../data/languages'
import { aiErrorText, askAI } from '../lib/ai'
import {
  type Assignment, type AssignmentStatus, type Submission, LIMITS, REVIEW_SYSTEM, assignmentStatus, dueLabel, readReview, reviewPrompt, saveSubmission,
} from '../lib/assignments'
import { formatWhen } from '../lib/classroom'
import type { User } from '../lib/profile'
import { linkTo, usePath } from '../lib/router'
import { type Run, describeRun, runnableLanguage } from '../lib/runner'
import { store, stored } from '../lib/storage'
import { XP } from '../lib/xp'
import Burst from './Burst'
import CodeEditor from './CodeEditor'
import { Thinking } from './EduBot'
import Redirect from './Redirect'
import RichText from './RichText'
import RunPanel from './RunPanel'

type Props = {
  user: User
  assignments: Assignment[]
  submissions: Submission[]
  // Called after every check of the student's work, with the saved submission.
  onSubmitted: (s: Submission, a: Assignment) => void
}

const STATUS: Record<AssignmentStatus, [icon: string, color: string]> = { NEW: ['●', 'var(--secondary)'], 'NEEDS WORK': ['↻', '#ffb02e'], PASSED: ['✓', '#00ff88'] }

// Open assignments first (soonest due date first), then the passed ones.
function sortForStudent(assignments: Assignment[], submissions: Submission[]) {
  const rank = (a: Assignment) => (assignmentStatus(a, submissions) === 'PASSED' ? 1 : 0)
  const due = (a: Assignment) => (a.due_at ? Date.parse(a.due_at) : Infinity)
  return [...assignments].sort((x, y) => rank(x) - rank(y) || due(x) - due(y) || Date.parse(y.created_at) - Date.parse(x.created_at))
}

// A student's assignments from their teacher: the list, and the editor for doing one (/assignments/<id>).
export default function StudentAssignments({ user, assignments, submissions, onSubmitted }: Props) {
  const openId = usePath().split('/')[2]
  if (openId) {
    const open = assignments.find(a => a.id === openId)
    return open
      ? <AssignmentWork key={open.id} a={open} sub={submissions.find(s => s.assignment_id === open.id)} user={user} onSubmitted={onSubmitted} />
      : <Redirect to="/assignments" />
  }
  if (!assignments.length) return <p className="cp-say">No assignments yet. When your teacher gives you one, it shows up here.</p>

  return (
    <div className="cp-stack">
      {sortForStudent(assignments, submissions).map(a => {
        const status = assignmentStatus(a, submissions)
        const due = dueLabel(a.due_at)
        return (
          <a key={a.id} className="cp-card link" {...linkTo(`/assignments/${a.id}`)}>
            <span style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: '16px' }}>{a.title}</span>
                <span className="cp-muted" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.instructions.replace(/\s+/g, ' ')}</span>
              </span>
              <span style={{ textAlign: 'right', flexShrink: 0, fontSize: '13px' }}>
                <span style={{ display: 'block', color: STATUS[status][1] }}>{STATUS[status][0]} {status}</span>
                {status !== 'PASSED' && <span className={due.overdue ? '' : 'cp-muted'} style={{ color: due.overdue ? '#ff6b6b' : undefined }}>{due.text}</span>}
              </span>
            </span>
          </a>
        )
      })}
    </div>
  )
}

type Review = { passed: boolean; feedback: string; results: boolean[] }

function AssignmentWork({ a, sub, user, onSubmitted }: { a: Assignment; sub?: Submission; user: User; onSubmitted: Props['onSubmitted'] }) {
  const draftKey = `codepath_assignment_${user.id}_${a.id}` // unsent work stays on this device
  const [code, setCode] = useState(() => stored(draftKey) ?? sub?.code ?? a.starter_code)
  const [run, setRun] = useState<Run | null>(null)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const [review, setReview] = useState<Review | null>(sub ? { passed: sub.passed, feedback: sub.feedback, results: sub.check_results } : null)
  const [justPassed, setJustPassed] = useState(false)
  const passed = review?.passed === true
  const due = dueLabel(a.due_at)
  const untouched = !code.trim() || code.trim() === a.starter_code.trim()

  function change(next: string) {
    setCode(next)
    store(draftKey, next)
  }

  async function submit() {
    setChecking(true)
    setError('')
    const ran = runnableLanguage(a.editor) ? describeRun(run, code) : `${EDITOR_NAMES[a.editor] ?? a.editor} can't run in the browser, so judge the code by reading it.\n`
    try {
      const result = readReview(await askAI(REVIEW_SYSTEM, [{ role: 'user', content: reviewPrompt(a, code, ran) }], 600), a.checks)
      const saved = await saveSubmission({
        assignment_id: a.id, student_id: user.id, code: code.slice(0, LIMITS.code), passed: result.passed, feedback: result.feedback, check_results: result.results,
      })
      setReview(result)
      setJustPassed(result.passed)
      if (result.passed) store(draftKey, null)
      onSubmitted(saved, a)
    } catch (e) {
      console.error('Checking failed:', e)
      setError(aiErrorText(e, 'Your work could not be checked and saved. Try again.'))
    }
    setChecking(false)
  }

  return (
    <div className="cp-stack" style={{ maxWidth: '980px', gap: '16px' }}>
      <div>
        <a {...linkTo('/assignments')} className="cp-muted" style={{ display: 'inline-block', padding: '4px 0', marginBottom: '8px' }}>← All assignments</a>
        <h1 className="cp-title">{a.title}</h1>
        <div className="cp-muted" style={{ color: due.overdue && !passed ? '#ff6b6b' : undefined }}>
          {EDITOR_NAMES[a.editor] ?? a.editor} · {a.due_at ? `due ${formatWhen(a.due_at)}${passed ? '' : ` (${due.text})`}` : 'no due date'}
        </div>
      </div>

      <section className="cp-card">
        <RichText text={a.instructions} />
        <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: '16px 0 6px' }}>[ TO PASS, YOUR CODE MUST ]</h2>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, fontSize: '14px', lineHeight: 1.8 }}>
          {a.checks.map((c, i) => {
            const ok = review?.results[i]
            return (
              <li key={i} style={{ display: 'flex', gap: '10px' }}>
                <span aria-hidden="true" style={{ color: ok === undefined ? 'var(--secondary)' : ok ? '#00ff88' : '#ff6b6b' }}>{ok === undefined ? '○' : ok ? '✓' : '✗'}</span>
                <span>{c}{ok !== undefined && <span className="cp-sr">{ok ? ' (done)' : ' (not yet)'}</span>}</span>
              </li>
            )
          })}
        </ul>
      </section>

      <div role="status">
        {justPassed && <Burst big />}
        {review && (
          <div className={`cp-note ${passed ? 'ok' : 'warn'}`}>
            <div style={{ fontSize: '16px', marginBottom: '4px' }}>{passed ? `✓ Passed · +${XP.assignment} XP` : `↻ Not yet · ${review.results.filter(Boolean).length} of ${a.checks.length} checks passed`}</div>
            <RichText text={review.feedback} />
            {passed && sub?.first_passed_at && <div className="cp-muted">Passed {formatWhen(sub.first_passed_at)}. Your teacher can see your work.</div>}
          </div>
        )}
      </div>

      {passed ? (
        <section>
          <h2 className="cp-kicker" style={{ fontWeight: 'normal' }}>[ YOUR CODE ]</h2>
          <pre className="cp-code" dir="ltr" tabIndex={0} aria-label="Your code">{sub?.code ?? code}</pre>
        </section>
      ) : (
        <>
          <CodeEditor lang={a.editor} value={code} onChange={change} />
          <RunPanel code={code} lang={a.editor} onResult={setRun} />
          {error && <div role="alert" className="cp-note bad">{error}</div>}
          <div>
            <button className="cp-btn primary" onClick={submit} disabled={checking || untouched} title={untouched ? 'Write your solution first' : undefined}>{checking ? <Thinking>EDUBOT IS CHECKING</Thinking> : review ? 'SUBMIT AGAIN →' : 'SUBMIT →'}</button>
            <p className="cp-muted" style={{ marginTop: '8px' }}>EduBot checks your code against the list above. Your teacher sees the result.</p>
          </div>
        </>
      )}
    </div>
  )
}
