import { useState } from 'react'
import type { Language } from '../data/languages'
import { QUESTIONS_PER_LESSON, type Question } from '../data/lessons/types'
import { aiErrorText } from '../lib/ai'
import { lessonFor, loadLessons, shuffled, type ShownQuestion } from '../lib/lessons'
import { type AnswerEvent, type Topic, choosePractice, topicsFor } from '../lib/mastery'
import { type LearningEvent, levelUrl } from '../lib/progress'
import { linkTo } from '../lib/router'
import { XP } from '../lib/xp'
import Burst from './Burst'
import EduBot from './EduBot'
import QuestionCard from './QuestionCard'
import Strength from './Strength'

type Props = {
  path: Language
  completed: string[]
  answers: AnswerEvent[] // every earlier answer on this path, kept up to date while practising
  log: (e: LearningEvent) => void
  onFinished: (right: number, total: number) => Promise<void>
}

type Card = { topic: Topic; q: number; question: Question; shown: ShownQuestion; again: boolean }
type Session = { cards: Card[]; at: number; right: number; total: number; before: Topic[] }

// A short daily session on the topics that are fading. Wrong answers come back at the end.
export default function Practice({ path, completed, answers, log, onFinished }: Props) {
  const [session, setSession] = useState<Session | null>(null)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const topics = topicsFor(path, completed, answers)
  const due = topics.filter(t => t.due).length

  async function start() {
    setStarting(true)
    setError('')
    try {
      const book = await loadLessons(path.id)
      const cards = choosePractice(topics, answers, QUESTIONS_PER_LESSON).flatMap(({ topic, question: q }) => {
        const question = lessonFor(book, topic.stepIndex, topic.levelId)?.quiz[q]
        return question ? [{ topic, q, question, shown: shuffled(question), again: false }] : []
      })
      setSession({ cards, at: 0, right: 0, total: cards.length, before: topics })
    } catch (e) {
      setError(aiErrorText(e, 'The questions could not be loaded. Check your connection and try again.'))
    }
    setStarting(false)
  }

  function answer(correct: boolean) {
    const card = session!.cards[session!.at]
    // Only the first answer to each question says something about memory.
    if (!card.again) log({ kind: 'practice', stepIndex: card.topic.stepIndex, levelId: card.topic.levelId, correct, detail: { q: card.q } })
    setSession(s => s && {
      ...s,
      right: s.right + (correct && !card.again ? 1 : 0),
      cards: correct ? s.cards : [...s.cards, { ...card, shown: shuffled(card.question), again: true }],
    })
  }

  function next() {
    const at = session!.at + 1
    setSession({ ...session!, at })
    if (at === session!.cards.length) onFinished(session!.right, session!.total).catch(() => setError('Your XP for this session could not be saved. Your answers were.'))
  }

  if (!topics.length) {
    return (
      <div className="cp-card" style={{ maxWidth: '640px' }}>
        <p className="cp-say">Practice brings back questions from levels you have finished, just before you would forget them. Finish your first level and it starts here.</p>
        <a className="cp-btn primary" style={{ marginTop: '16px' }} {...linkTo('/learn')}>GO TO YOUR PATH →</a>
      </div>
    )
  }

  if (session && session.at < session.cards.length) {
    const card = session.cards[session.at]
    return (
      <div style={{ maxWidth: '760px' }}>
        <div className="cp-bar" style={{ marginBottom: '20px' }} role="progressbar" aria-label="Session progress" aria-valuemin={0} aria-valuemax={session.cards.length} aria-valuenow={session.at}>
          <div style={{ width: `${(session.at / session.cards.length) * 100}%` }} />
        </div>
        <QuestionCard key={session.at} shown={card.shown} onAnswer={answer} onNext={next}
          label={`[ ${card.topic.title.toUpperCase()} · ${card.again ? 'ONCE MORE' : `${session.at + 1} OF ${session.total}`} ]`}
          nextLabel={session.at + 1 < session.cards.length ? 'NEXT' : 'FINISH'} />
      </div>
    )
  }

  const perfect = !!session && session.right === session.total
  const practised = session ? session.before.filter(b => session.cards.some(c => c.topic.key === b.key)) : []
  return (
    <div className="cp-stack" style={{ maxWidth: '760px', gap: '18px' }}>
      {perfect && <Burst big />}
      {session ? (
        <section className="cp-card" role="status">
          <h2 className="cp-title" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}><EduBot size={64} mood={perfect ? 'happy' : 'idle'} />{perfect ? 'Perfect session!' : `${session.right} of ${session.total} right the first time`}</h2>
          <p className="cp-muted">{session.right > 0 ? `${Math.min(20, session.right * XP.practicePerAnswer)} XP for a session, up to 3 sessions a day. ` : ''}Topics you get right stay away longer; the others come back sooner.</p>
          <div className="cp-scroll" style={{ marginTop: '12px' }}>
            <table className="cp-table">
              <thead><tr><th scope="col">TOPIC</th><th scope="col">BEFORE</th><th scope="col">NOW</th></tr></thead>
              <tbody>{practised.map(b => <tr key={b.key}><td>{b.title}</td><td><Strength value={b.recall} /></td><td><Strength value={topics.find(t => t.key === b.key)?.recall ?? b.recall} /></td></tr>)}</tbody>
            </table>
          </div>
        </section>
      ) : (
        <p className="cp-say" style={{ maxWidth: '640px' }}>
          {due ? `${due} of your ${topics.length} finished topics ${due === 1 ? 'is' : 'are'} fading. About 3 minutes of questions brings them back.` : 'Everything you finished is still fresh. A short session keeps it that way.'}
        </p>
      )}
      <div className="cp-row">
        <button className="cp-btn primary" onClick={start} disabled={starting}>{starting ? 'LOADING...' : session ? 'PRACTISE AGAIN →' : 'START PRACTICE →'}</button>
        {session && <a className="cp-btn" {...linkTo('/home')}>HOME</a>}
      </div>
      {error && <div role="alert" className="cp-note bad">{error}</div>}

      {!session && (
        <section>
          <h2 className="cp-kicker" style={{ fontWeight: 'normal' }}>[ YOUR TOPICS ]</h2>
          <div className="cp-scroll">
            <table className="cp-table">
              <thead><tr><th scope="col">TOPIC</th><th scope="col">MEMORY</th><th scope="col">RIGHT</th></tr></thead>
              <tbody>
                {[...topics].sort((a, b) => a.recall - b.recall).map(t => (
                  <tr key={t.key}>
                    <td><a {...linkTo(levelUrl(t.stepIndex, t.levelId))}>{t.title}</a></td>
                    <td><Strength value={t.recall} /></td>
                    <td>{t.memory ? `${t.memory.right}/${t.memory.answers}` : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
