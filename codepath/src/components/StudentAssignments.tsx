import { useEffect, useState, type CSSProperties } from 'react'
import Editor from '@monaco-editor/react'
import type { Theme } from '../lib/themes'
import type { User } from '../lib/profile'
import { askAI, clip } from '../lib/ai'
import { runnableLanguage, type RunResult } from '../lib/runner'
import { formatWhen } from '../lib/classroom'
import {
  type Assignment, type Submission, type AssignmentStatus, LIMITS, EDITOR_NAMES, REVIEW_SYSTEM, reviewPrompt, readReview, saveSubmission,
  dueLabel, assignmentStatus,
} from '../lib/assignments'
import { XP } from '../lib/xp'
import RunPanel from './RunPanel'
import RichText from './RichText'

type Props = {
  user: User
  t: Theme
  assignments: Assignment[]
  submissions: Submission[]
  // Called after every check of the student's work, with the saved submission.
  onSubmitted: (s: Submission, a: Assignment) => void
}

const STATUS_COLORS: Record<AssignmentStatus, string> = { NEW: '#4af', 'NEEDS WORK': '#ffb02e', PASSED: '#00ff88' }

// Open assignments first (soonest due date first), then the passed ones.
function sortForStudent(assignments: Assignment[], submissions: Submission[]) {
  const rank = (a: Assignment) => (assignmentStatus(a, submissions) === 'PASSED' ? 1 : 0)
  const due = (a: Assignment) => (a.due_at ? Date.parse(a.due_at) : Infinity)
  return [...assignments].sort((x, y) => rank(x) - rank(y) || due(x) - due(y) || Date.parse(y.created_at) - Date.parse(x.created_at))
}

// A student's assignments from their teacher: the list, and the editor for doing one.
export default function StudentAssignments({ user, t, assignments, submissions, onSubmitted }: Props) {
  const [openId, setOpenId] = useState<string | null>(null)
  const open = assignments.find(a => a.id === openId)

  if (open) {
    return (
      <AssignmentWork
        key={open.id}
        a={open}
        sub={submissions.find(s => s.assignment_id === open.id)}
        user={user}
        t={t}
        onBack={() => setOpenId(null)}
        onSubmitted={onSubmitted}
      />
    )
  }

  return (
    <div>
      <div style={{ color: t.secondary, fontSize: '10px', letterSpacing: '3px', marginBottom: '8px' }}>&gt;&gt; FROM YOUR TEACHER</div>
      <div style={{ color: t.primary, fontSize: '24px', letterSpacing: '2px', marginBottom: '24px' }}>Assignments</div>
      {assignments.length === 0 && (
        <div style={{ color: t.secondary, fontSize: '12px', lineHeight: 1.8 }}>&gt;&gt; No assignments yet. When your teacher gives you one, it shows up here.</div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {sortForStudent(assignments, submissions).map(a => {
          const status = assignmentStatus(a, submissions)
          const due = dueLabel(a.due_at)
          return (
            <div key={a.id} role="button" tabIndex={0} onClick={() => setOpenId(a.id)} onKeyDown={e => e.key === 'Enter' && setOpenId(a.id)}
              style={{ background: t.bgSecondary, border: `1px solid ${status === 'PASSED' ? t.border : t.borderSecondary}`, padding: '16px 20px', cursor: 'pointer', display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: t.primary, fontSize: '14px', letterSpacing: '1px' }}>{a.title}</div>
                <div style={{ color: t.secondary, fontSize: '11px', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.instructions.replace(/\s+/g, ' ')}</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ color: STATUS_COLORS[status], fontSize: '11px', letterSpacing: '1px' }}>{status === 'PASSED' ? '✓ PASSED' : status}</div>
                <div style={{ color: due.overdue && status !== 'PASSED' ? '#ff4444' : t.secondary, fontSize: '10px', marginTop: '4px' }}>{due.text}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

type Review = { passed: boolean; feedback: string; results: boolean[] }

function AssignmentWork({ a, sub, user, t, onBack, onSubmitted }: {
  a: Assignment; sub?: Submission; user: User; t: Theme; onBack: () => void; onSubmitted: Props['onSubmitted']
}) {
  // Unsent work is kept in this browser, so leaving the page doesn't lose it.
  const draftKey = `codepath_assignment_${user.id}_${a.id}`
  const [code, setCode] = useState(() => {
    try { const saved = localStorage.getItem(draftKey); if (saved !== null) return saved } catch { /* storage unavailable */ }
    return sub?.code ?? a.starter_code
  })
  const [lastRun, setLastRun] = useState<{ result: RunResult; code: string } | null>(null)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const [review, setReview] = useState<Review | null>(sub ? { passed: sub.passed, feedback: sub.feedback, results: sub.check_results } : null)
  const [dots, setDots] = useState('')
  const passed = review?.passed === true
  const due = dueLabel(a.due_at)

  useEffect(() => {
    try { localStorage.setItem(draftKey, code) } catch { /* storage unavailable */ }
  }, [draftKey, code])

  useEffect(() => {
    if (!checking) return
    const timer = setInterval(() => setDots(d => (d.length >= 3 ? '' : d + '.')), 400)
    return () => clearInterval(timer)
  }, [checking])

  // What actually happened when this exact code was run, for EduBot's check.
  function runSummary() {
    if (!runnableLanguage(a.editor)) return `${EDITOR_NAMES[a.editor] ?? a.editor} can't run in the browser, so judge the code by reading it.\n`
    if (!lastRun || lastRun.code !== code) return 'The code was not run before submitting.\n'
    const r = lastRun.result
    const out = r.lines.map(l => l.text).join('\n') || '(no output)'
    return `When run in the browser, it printed:\n\`\`\`\n${clip(out, 1500)}\n\`\`\`\n${r.error ? `It stopped with this error: ${r.error.message}\n` : 'It ran without errors.\n'}`
  }

  async function submit() {
    if (checking || passed || !code.trim()) return
    setChecking(true)
    setError('')
    let result: Review
    try {
      result = readReview(await askAI(REVIEW_SYSTEM, [{ role: 'user', content: reviewPrompt(a, code, runSummary()) }], 600), a.checks)
    } catch {
      setError('[ ERROR ] EduBot could not check your work. Try again.')
      setChecking(false)
      return
    }
    try {
      const saved = await saveSubmission({
        assignment_id: a.id, student_id: user.id, code: code.slice(0, LIMITS.code),
        passed: result.passed, feedback: result.feedback, check_results: result.results,
      })
      setReview(result)
      if (result.passed) { try { localStorage.removeItem(draftKey) } catch { /* storage unavailable */ } }
      onSubmitted(saved, a)
    } catch {
      setError('[ ERROR ] Your work was checked but could not be saved. Try again.')
    }
    setChecking(false)
  }

  const box: CSSProperties = { background: t.bgSecondary, border: `1px solid ${t.border}`, padding: '16px 18px', marginBottom: '16px' }
  const label: CSSProperties = { color: t.secondary, fontSize: '10px', letterSpacing: '3px', marginBottom: '8px' }

  return (
    <div style={{ maxWidth: '980px' }}>
      <button onClick={onBack} style={{ background: 'transparent', border: `1px solid ${t.border}`, color: t.secondary, padding: '8px 16px', fontFamily: t.font, fontSize: '11px', letterSpacing: '2px', cursor: 'pointer', marginBottom: '20px' }}>← ALL ASSIGNMENTS</button>
      <div style={{ color: t.secondary, fontSize: '10px', letterSpacing: '3px', marginBottom: '6px' }}>ASSIGNMENT · {(EDITOR_NAMES[a.editor] ?? a.editor).toUpperCase()}</div>
      <div style={{ color: t.primary, fontSize: '22px', letterSpacing: '1px', marginBottom: '4px' }}>{a.title}</div>
      <div style={{ color: due.overdue && !passed ? '#ff4444' : t.secondary, fontSize: '11px', marginBottom: '20px' }}>
        {a.due_at ? `Due ${formatWhen(a.due_at)} · ${due.text}` : 'No due date'}
      </div>

      <div style={box}>
        <div style={label}>[ INSTRUCTIONS ]</div>
        <RichText text={a.instructions} t={t} />
        <div style={{ ...label, marginTop: '14px' }}>[ TO PASS, YOUR CODE MUST ]</div>
        {a.checks.map((c, i) => {
          const r = review?.results[i]
          return (
            <div key={i} style={{ display: 'flex', gap: '8px', fontSize: '12px', lineHeight: 1.7, color: t.primary }}>
              <span style={{ color: r === undefined ? t.secondary : r ? '#00ff88' : '#ff6b6b', width: '14px', flexShrink: 0 }}>{r === undefined ? '·' : r ? '✓' : '✗'}</span>
              <span>{c}</span>
            </div>
          )
        })}
      </div>

      {review && (
        <div role="status" style={{ ...box, borderColor: passed ? '#00ff8866' : '#ffb02e66' }}>
          <div style={{ color: passed ? '#00ff88' : '#ffb02e', fontSize: passed ? '18px' : '14px', letterSpacing: '2px', marginBottom: '8px' }}>
            {passed ? `✓ ASSIGNMENT PASSED · +${XP.assignment} XP` : `NOT YET · ${review.results.filter(Boolean).length}/${a.checks.length} CHECKS PASSED`}
          </div>
          <RichText text={review.feedback} t={t} color={passed ? '#00ff88' : '#ffb02e'} />
          {passed && sub?.first_passed_at && <div style={{ color: t.secondary, fontSize: '10px', marginTop: '8px' }}>Passed {formatWhen(sub.first_passed_at)}. Your teacher can see your work.</div>}
        </div>
      )}

      {passed ? (
        <div>
          <div style={label}>[ YOUR CODE ]</div>
          <pre style={{ background: t.bgTertiary, border: `1px solid ${t.border}`, padding: '12px 14px', margin: 0, whiteSpace: 'pre-wrap', fontFamily: "'Share Tech Mono', monospace", fontSize: '12px', color: t.primary }}>{sub?.code ?? code}</pre>
        </div>
      ) : (
        <>
          <div style={{ border: `1px solid ${t.border}`, marginBottom: '16px', overflow: 'hidden' }}>
            <div style={{ background: t.bgTertiary, padding: '8px 16px', borderBottom: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: t.secondary, fontSize: '10px', letterSpacing: '2px' }}>CODE EDITOR</span>
              <span style={{ color: t.secondary, fontSize: '10px' }}>{a.editor}</span>
            </div>
            <Editor
              height="340px"
              defaultLanguage={a.editor}
              value={code}
              onChange={v => setCode(v ?? '')}
              theme="vs-dark"
              options={{ fontSize: 14, minimap: { enabled: false }, lineNumbers: 'on', scrollBeyondLastLine: false, fontFamily: 'Share Tech Mono, monospace' }}
            />
          </div>
          <RunPanel code={code} editorLang={a.editor} languageName={EDITOR_NAMES[a.editor] ?? a.editor} t={t} onResult={(result, ranCode) => setLastRun({ result, code: ranCode })} />
          {error && <div role="alert" style={{ color: '#ff4444', fontSize: '12px', marginBottom: '12px' }}>{error}</div>}
          <button
            onClick={submit}
            disabled={checking || !code.trim()}
            style={{ background: t.border, border: `1px solid ${t.primary}`, color: t.primary, padding: '14px 32px', fontFamily: t.font, fontSize: '13px', letterSpacing: '3px', cursor: checking ? 'wait' : 'pointer', opacity: checking || !code.trim() ? 0.6 : 1 }}
          >
            {checking ? `EDUBOT IS CHECKING${dots}` : review ? '[ SUBMIT AGAIN ] →' : '[ SUBMIT ] →'}
          </button>
          <div style={{ color: t.secondary, fontSize: '10px', marginTop: '8px' }}>EduBot checks your code against the list above. Your teacher sees the result.</div>
        </>
      )}
    </div>
  )
}
