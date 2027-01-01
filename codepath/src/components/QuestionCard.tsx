import { useEffect, useRef, useState } from 'react'
import type { ShownQuestion } from '../lib/lessons'
import Burst from './Burst'

type Props = { shown: ShownQuestion; label: string; nextLabel: string; onAnswer: (correct: boolean) => void; onNext: () => void }

// A question about code has the code under a blank line, or above its last line.
function splitCode(text: string) {
  const [first, second] = text.split('\n\n')
  if (second) return { ask: first, code: second }
  const lines = text.split('\n')
  return { ask: lines.pop()!, code: lines.join('\n') }
}

// One multiple choice question: pick an answer, see why it is right or wrong, go on.
// Give it a new key for every question.
export default function QuestionCard({ shown, label, nextLabel, onAnswer, onNext }: Props) {
  const [chosen, setChosen] = useState<number | null>(null)
  const next = useRef<HTMLButtonElement>(null)
  const answered = chosen !== null
  const right = chosen === shown.correct
  const { ask, code } = splitCode(shown.question.q)

  useEffect(() => { if (answered) next.current?.focus() }, [answered])

  function choose(i: number) {
    if (answered) return
    setChosen(i)
    onAnswer(i === shown.correct)
  }

  return (
    <div className="cp-lesson" style={{ gap: '12px' }}>
      <div className="cp-kicker" style={{ margin: 0 }}>{label}</div>
      <h2 dir="auto" style={{ color: 'var(--primary)', fontSize: '18px', fontWeight: 'normal', lineHeight: 1.6, margin: 0, overflowWrap: 'anywhere' }}>{ask}</h2>
      {code && <pre className="cp-code" dir="ltr" style={{ margin: 0 }}>{code}</pre>}
      {shown.options.map((option, i) => {
        const state = !answered ? '' : i === shown.correct ? 'right' : i === chosen ? 'wrong' : ''
        return (
          <button key={i} className={`cp-option ${state}`} disabled={answered} onClick={() => choose(i)}>
            <span className="mark">{state === 'right' ? '✓' : state === 'wrong' ? '✗' : String.fromCharCode(65 + i)}</span>
            <span style={{ whiteSpace: 'pre-wrap' }}>{option}</span>
            {state === 'right' && right && <Burst />}
          </button>
        )
      })}
      <div role="status">
        {answered && <div className={`cp-note ${right ? 'ok' : 'warn'}`}>{right ? 'Right! ' : 'Not quite. '}<span style={{ color: 'var(--primary)' }}>{shown.question.why}</span></div>}
      </div>
      {answered && <div><button ref={next} className="cp-btn primary" onClick={onNext}>{nextLabel} →</button></div>}
    </div>
  )
}
