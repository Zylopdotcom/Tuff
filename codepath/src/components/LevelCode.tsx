import { useEffect, useState } from 'react'
import { aiErrorText } from '../lib/ai'
import { type ErrorExplanation, type LevelContext, MAX_HINTS, explainError, getHint, reviewWork } from '../lib/levelAI'
import type { LearningEvent } from '../lib/progress'
import type { Run } from '../lib/runner'
import CodeEditor from './CodeEditor'
import { Thinking } from './EduBot'
import RichText from './RichText'
import RunPanel from './RunPanel'

type Props = {
  context: LevelContext
  code: string
  starter: string
  onCode: (code: string) => void
  log: (e: LearningEvent) => void
  onPassed: (feedback: string, hintsUsed: number) => void
}

type Busy = 'review' | 'hint' | 'error' | null

// The coding challenge: editor, RUN, hints, help with errors, and EduBot's check.
export default function LevelCode({ context, code, starter, onCode, log, onPassed }: Props) {
  const { level, editor } = context
  const words = editor === 'text'
  const [run, setRun] = useState<Run | null>(null)
  const [busy, setBusy] = useState<Busy>(null)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('') // from a check that didn't pass
  const [hints, setHints] = useState<string[]>([])
  const [errorHelp, setErrorHelp] = useState(false)
  const [errorText, setErrorText] = useState('')
  const [explanation, setExplanation] = useState<ErrorExplanation | null>(null)
  const untouched = !code.trim() || code.trim() === starter.trim()

  // One request at a time, with its error shown in one place.
  async function ask(kind: Busy, work: () => Promise<void>, failed: string) {
    if (busy) return
    setBusy(kind)
    setError('')
    try { await work() } catch (e) { setError(aiErrorText(e, failed)) }
    setBusy(null)
  }

  const submit = () => ask('review', async () => {
    setFeedback('')
    const r = await reviewWork(context, code, run)
    log({ kind: 'review', correct: r.passed, detail: { hintsUsed: hints.length } })
    if (r.passed) onPassed(r.feedback, hints.length)
    else setFeedback(r.feedback)
  }, 'EduBot could not check your work. Try again.')

  const hint = () => ask('hint', async () => {
    const next = await getHint(context, code, hints)
    setHints([...hints, next])
    log({ kind: 'hint', detail: { hintNumber: hints.length + 1 } })
  }, 'Could not get a hint. Try again.')

  const explain = (text: string) => ask('error', async () => {
    setExplanation(null)
    setExplanation(await explainError(context, code, text))
    log({ kind: 'error_explained' })
  }, 'Could not explain the error. Try again.')

  // A check can take a few seconds; its result appears above the editor, so bring it into view.
  useEffect(() => { if (feedback) document.getElementById('level-feedback')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [feedback])

  return (
    <div className="cp-stack" style={{ maxWidth: '980px', gap: '16px', animation: 'fadeIn 0.3s ease' }}>
      <div>
        <div className="cp-kicker">[ {words ? 'YOUR CHALLENGE' : 'CODING CHALLENGE'} ]</div>
        <h2 className="cp-say" style={{ fontSize: '18px', fontWeight: 'normal', margin: 0 }}>{level.challenge}</h2>
        <details className="cp-muted" style={{ marginTop: '8px' }}>
          <summary style={{ cursor: 'pointer' }}>Show the lesson&apos;s example and tip</summary>
          <pre className="cp-code" style={{ margin: '8px 0', maxWidth: '760px' }}>{context.lesson.code}</pre>
          <div style={{ maxWidth: '760px' }}>{context.lesson.tip}</div>
        </details>
      </div>

      <div id="level-feedback" role="status">
        {feedback && <div className="cp-note warn"><div style={{ letterSpacing: '1.5px', marginBottom: '4px' }}>NOT YET. CHANGE YOUR {words ? 'ANSWER' : 'CODE'} AND SUBMIT AGAIN</div><RichText text={feedback} /></div>}
      </div>

      <CodeEditor lang={editor} value={code} onChange={onCode} height={words ? 240 : undefined}
        placeholder={words ? 'Write your answer in your own words. If you did this outside CodePath, say what you did and what happened.' : undefined} />
      <RunPanel code={code} lang={editor}
        onResult={(latest, isNew) => {
          setRun(latest)
          if (isNew) log({ kind: 'run', correct: !latest.result.error, detail: { language: editor, timedOut: latest.result.timedOut } })
        }}
        onExplainError={text => { setErrorHelp(true); setErrorText(text); explain(text) }} />

      <div className="cp-row">
        <button className="cp-btn primary" onClick={submit} disabled={!!busy || untouched} title={untouched ? 'Write your solution first' : undefined}>{busy === 'review' ? <Thinking>EDUBOT IS CHECKING</Thinking> : 'SUBMIT FOR REVIEW →'}</button>
        <button className="cp-btn" onClick={hint} disabled={!!busy || hints.length >= MAX_HINTS}>{busy === 'hint' ? <Thinking>THINKING</Thinking> : hints.length >= MAX_HINTS ? 'NO HINTS LEFT' : `HINT ${hints.length + 1}/${MAX_HINTS}`}</button>
        {!words && <button className="cp-btn" aria-expanded={errorHelp} onClick={() => setErrorHelp(v => !v)}>{errorHelp ? 'HIDE ERROR HELP' : 'EXPLAIN AN ERROR'}</button>}
        {!untouched && starter && <button className="cp-btn" onClick={() => { if (window.confirm('Clear your code and start again?')) onCode(starter) }}>RESET</button>}
      </div>
      {error && <div role="alert" className="cp-note bad">{error}</div>}

      {hints.length > 0 && (
        <div className="cp-stack" style={{ maxWidth: '760px', gap: '8px' }} role="status">
          {hints.map((h, i) => <div key={i} className="cp-note"><div className="cp-kicker" style={{ marginBottom: '4px' }}>HINT {i + 1}</div><RichText text={h} /></div>)}
        </div>
      )}

      {errorHelp && (
        <div className="cp-card cp-stack" style={{ maxWidth: '760px' }}>
          <label className="cp-muted" htmlFor="error-text">Got an error somewhere else? Paste the message and EduBot explains it in plain words.</label>
          <textarea id="error-text" className="cp-field" value={errorText} onChange={e => setErrorText(e.target.value)} rows={3}
            placeholder="e.g. TypeError: Cannot read properties of undefined (reading 'length')" style={{ resize: 'vertical' }} />
          <div><button className="cp-btn" onClick={() => explain(errorText)} disabled={!!busy || !errorText.trim()}>{busy === 'error' ? 'EXPLAINING...' : 'EXPLAIN'}</button></div>
          <div role="status">
            {explanation && ([['WHAT IT MEANS', explanation.meaning], ['LIKELY CAUSE', explanation.cause], ['HOW TO FIX IT', explanation.fix]] as const)
              .filter(([, text]) => text.trim())
              .map(([title, text]) => <div key={title} style={{ marginTop: '8px' }}><div className="cp-kicker" style={{ marginBottom: '2px' }}>{title}</div><RichText text={text} /></div>)}
          </div>
        </div>
      )}
    </div>
  )
}
