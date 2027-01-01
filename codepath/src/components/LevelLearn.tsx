import { useState } from 'react'
import { aiErrorText } from '../lib/ai'
import { EXPLANATIONS, explainLesson, type LevelContext } from '../lib/levelAI'
import type { LearningEvent } from '../lib/progress'
import { runnableLanguage } from '../lib/runner'
import CopyButton from './CopyButton'
import RichText from './RichText'
import RunPanel from './RunPanel'

type Props = { context: LevelContext; log: (e: LearningEvent) => void; onNext: () => void; onSkip?: () => void }

// The lesson: explanation, an example to run, a tip, and EduBot for another way of explaining it.
export default function LevelLearn({ context, log, onNext, onSkip }: Props) {
  const { lesson, editor } = context
  const [texts, setTexts] = useState<Record<string, string>>({})
  const [shown, setShown] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function explain(id: string, ask: string) {
    setShown(id)
    setError('')
    if (texts[id] || busy) return
    setBusy(true)
    try {
      await explainLesson(context, ask, text => setTexts(t => ({ ...t, [id]: text })))
      log({ kind: 'tutor', detail: { explain: id } })
    } catch (e) {
      setError(aiErrorText(e, 'EduBot could not answer. Try again.'))
      setTexts(t => ({ ...t, [id]: '' }))
    }
    setBusy(false)
  }

  return (
    <div className="cp-lesson">
      <div className="cp-say">{lesson.say}</div>

      <div className="cp-stack" style={{ gap: '10px' }}>
        <div className="cp-editor">
          <div className="cp-editor-bar"><span>EXAMPLE</span><CopyButton text={lesson.code} /></div>
          <pre className="cp-code" style={{ border: 'none' }} dir="ltr" tabIndex={0} aria-label="Example">{lesson.code}</pre>
        </div>
        {runnableLanguage(editor) && <RunPanel code={lesson.code} lang={editor} label="RUN THIS EXAMPLE" />}
      </div>

      <div className="cp-note"><span style={{ color: 'var(--secondary)' }}>TIP · </span>{lesson.tip}</div>

      <div className="cp-stack" style={{ gap: '10px' }}>
        <div className="cp-muted">Not clear yet? EduBot can explain it another way:</div>
        <div className="cp-tabs">
          {EXPLANATIONS.map(x => <button key={x.id} className="cp-tab" aria-pressed={shown === x.id} disabled={busy && shown !== x.id} onClick={() => explain(x.id, x.ask)}>{x.label}</button>)}
        </div>
        <div role="status" aria-busy={busy}>
          {error ? <div className="cp-note bad">{error}</div>
            : shown && <div className="cp-note">{texts[shown] ? <RichText text={texts[shown]} /> : <span className="cp-muted">EduBot is thinking...</span>}</div>}
        </div>
      </div>

      <div className="cp-row">
        <button className="cp-btn primary" onClick={onNext}>TAKE THE QUIZ →</button>
        {onSkip && <button className="cp-btn" onClick={onSkip}>GO TO THE CHALLENGE</button>}
      </div>
    </div>
  )
}
