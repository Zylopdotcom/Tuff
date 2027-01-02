import { useState } from 'react'
import type { Lesson } from '../data/lessons/types'
import { shuffled } from '../lib/lessons'
import type { LearningEvent } from '../lib/progress'
import Burst from './Burst'
import EduBot from './EduBot'
import QuestionCard from './QuestionCard'

type Props = { lesson: Lesson; log: (e: LearningEvent) => void; onDone: (allRight: boolean) => void }

// Three questions about the lesson. Missed ones come back in Practice.
export default function LevelQuiz({ lesson, log, onDone }: Props) {
  const [questions] = useState(() => lesson.quiz.map(q => shuffled(q)))
  const [n, setN] = useState(0)
  const [right, setRight] = useState(0)

  if (n >= questions.length) {
    const all = right === questions.length
    return (
      <div className="cp-lesson">
        <div className={`cp-note cp-won ${all ? 'ok' : ''}`} role="status">
          <EduBot size={72} mood={all ? 'happy' : 'idle'} />
          <div>
            <div style={{ fontSize: '20px', marginBottom: '4px' }}>{right} of {questions.length} right</div>
            <span style={{ color: 'var(--primary)' }}>{all ? 'Everything right the first time: +10 XP when you finish the level.' : 'The ones you missed will come back in Practice, so they stick.'}</span>
          </div>
          {all && <Burst />}
        </div>
        <div><button className="cp-btn primary" autoFocus onClick={() => onDone(all)}>GO TO THE CHALLENGE →</button></div>
      </div>
    )
  }

  return (
    <QuestionCard key={n} shown={questions[n]} label={`[ QUESTION ${n + 1} OF ${questions.length} ]`} nextLabel={n + 1 < questions.length ? 'NEXT QUESTION' : 'SEE YOUR RESULT'}
      onAnswer={correct => {
        if (correct) setRight(r => r + 1)
        log({ kind: 'quiz', correct, detail: { q: n } })
      }}
      onNext={() => setN(n + 1)} />
  )
}
