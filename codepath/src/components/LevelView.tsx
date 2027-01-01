import { useEffect, useState } from 'react'
import { type EditorKind, type Language, editorFor } from '../data/languages'
import { preloadEditor } from '../lib/editor'
import { lessonFor, loadLessons } from '../lib/lessons'
import { tutorPrompt, type LevelContext } from '../lib/levelAI'
import { type LearningEvent, levelAfter, levelKey, levelUrl, stepUrl } from '../lib/progress'
import { linkTo } from '../lib/router'
import { preloadPython } from '../lib/runner'
import { store, stored } from '../lib/storage'
import { useLoad } from '../lib/useLoad'
import type { LevelResult } from '../lib/xp'
import Burst from './Burst'
import EduBot, { Thinking } from './EduBot'
import LevelCode from './LevelCode'
import LevelLearn from './LevelLearn'
import LevelQuiz from './LevelQuiz'
import RichText from './RichText'
import TutorChat from './TutorChat'

type Props = {
  path: Language
  stepIndex: number
  levelIndex: number
  userId: string
  completed: string[]
  log: (e: LearningEvent) => void
  // Saves the finished level. Fails when it can't be saved, so the learner can try again.
  onPassed: (result: LevelResult) => Promise<void>
}

const PHASES = ['LEARN', 'QUIZ', 'CHALLENGE']
const PASSED = 3

const COMMENT: Partial<Record<EditorKind, string>> = { python: '# ', shell: '# ', html: '<!-- ' }

// Starter text must be a valid comment in the editor's language, or running it fails.
function starterCode(challenge: string, editor: EditorKind) {
  if (editor === 'text') return ''
  const start = COMMENT[editor] ?? '// '
  const end = editor === 'html' ? ' -->' : ''
  return `${start}${challenge}${end}\n${start}Write your solution here${end}\n\n`
}

// One level: read the lesson, answer three questions, solve the challenge.
export default function LevelView({ path, stepIndex, levelIndex, userId, completed, log, onPassed }: Props) {
  const step = path.steps[stepIndex]
  const level = step.levels[levelIndex]
  const editor = editorFor(path, stepIndex, level)
  const key = levelKey(path.id, stepIndex, level.id)
  const draftKey = `codepath_code_${userId}_${key}`
  const starter = starterCode(level.challenge, editor)

  const { data: book, failed, reload } = useLoad(path.id, () => loadLessons(path.id))
  const lesson = book && lessonFor(book, stepIndex, level.id)
  const [alreadyDone] = useState(() => completed.includes(key))
  const [phase, setPhase] = useState(0)
  const [reached, setReached] = useState(0) // the furthest part opened; earlier parts stay as they were
  const [allRight, setAllRight] = useState(false)
  const [code, setCode] = useState(() => stored(draftKey) ?? starter)
  const [feedback, setFeedback] = useState('')
  const [result, setResult] = useState<LevelResult | null>(null)
  const [saving, setSaving] = useState<'saving' | 'saved' | 'failed'>('saving')

  // Fetch what the challenge needs while the lesson is being read.
  useEffect(() => {
    if (!lesson) return
    if (editor !== 'text') preloadEditor()
    if (editor === 'python') preloadPython(lesson.code)
  }, [lesson, editor])

  function go(to: number) {
    setPhase(to)
    setReached(r => Math.max(r, to))
    window.scrollTo(0, 0)
  }

  function changeCode(next: string) {
    setCode(next)
    store(draftKey, next === starter ? null : next)
  }

  async function save(r: LevelResult) {
    setSaving('saving')
    try { await onPassed(r); setSaving('saved') } catch { setSaving('failed') }
  }

  function passed(text: string, hintsUsed: number) {
    const r = { quizFirstTry: allRight, hintsUsed }
    setFeedback(text)
    setResult(r)
    go(PASSED)
    save(r)
  }

  const next = levelAfter(path, stepIndex, levelIndex)
  const context: LevelContext | undefined = lesson && { path, stepIndex, level, lesson, editor, completed }

  return (
    // The space at the end keeps the last buttons clear of the floating ASK EDUBOT button.
    <div style={{ paddingBottom: '48px' }}>
      <div style={{ marginBottom: '22px' }}>
        <a {...linkTo(stepUrl(stepIndex))} className="cp-muted" style={{ display: 'inline-block', padding: '4px 0', marginBottom: '8px' }}>← Step {stepIndex + 1}: {step.name}</a>
        <div className="cp-row" style={{ justifyContent: 'space-between' }}>
          <h1 className="cp-title" style={{ margin: 0 }}>{level.title}</h1>
          <div className="cp-muted">Level {levelIndex + 1} of {step.levels.length}</div>
        </div>
        <div className="cp-tabs" style={{ marginTop: '14px' }}>
          {PHASES.map((name, i) => (
            <button key={name} className={`cp-tab ${phase === i ? 'active' : ''}`} aria-current={phase === i ? 'step' : undefined}
              disabled={!lesson || i > reached || phase === PASSED} onClick={() => go(i)}>{i < reached ? '✓' : i + 1} {name}</button>
          ))}
        </div>
      </div>

      {failed && (
        <div className="cp-note bad" role="alert">
          The lesson could not be loaded. Check your connection. <button className="cp-btn small" style={{ marginLeft: '10px' }} onClick={reload}>TRY AGAIN</button>
        </div>
      )}
      {!failed && !lesson && <div className="cp-late" role="status"><Thinking>Loading the lesson</Thinking></div>}

      {context && lesson && (
        <>
          <div hidden={phase !== 0}><LevelLearn context={context} log={log} onNext={() => go(1)} onSkip={alreadyDone ? () => go(2) : undefined} /></div>
          {reached >= 1 && <div hidden={phase !== 1}><LevelQuiz lesson={lesson} log={log} onDone={all => { setAllRight(all); go(2) }} /></div>}
          {reached >= 2 && <div hidden={phase !== 2}><LevelCode context={context} code={code} starter={starter} onCode={changeCode} log={log} onPassed={passed} /></div>}
          {phase === PASSED && result && <Burst big />}
          {phase === PASSED && result && (
            <div className="cp-lesson">
              <div className="cp-note ok cp-won">
                <EduBot size={96} mood="happy" />
                <div>
                  <div style={{ fontSize: 'clamp(18px, 5.2vw, 24px)', letterSpacing: '1px', marginBottom: '8px' }}>✓ {next?.stepIndex === stepIndex ? 'LEVEL COMPLETE' : next ? 'STEP COMPLETE 🎉' : 'PATH COMPLETE 🎓'}</div>
                  <RichText text={feedback || 'Well done!'} />
                </div>
              </div>
              <div role="status" className="cp-muted">
                {saving === 'saving' ? 'Saving your progress...' : saving === 'failed'
                  ? <span style={{ color: '#ff6b6b' }}>Your progress could not be saved. <button className="cp-btn small" style={{ marginLeft: '8px' }} onClick={() => save(result)}>SAVE AGAIN</button></span>
                  : next?.stepIndex !== stepIndex && <>Your certificate is ready in <a {...linkTo('/stats')}>your stats</a>.</>}
              </div>
              <div className="cp-row">
                {next ? <a className="cp-btn primary cp-shine" {...linkTo(levelUrl(next.stepIndex, next.level.id))}>NEXT: {next.level.title.toUpperCase()} →</a>
                  : <a className="cp-btn primary" {...linkTo('/stats')}>SEE YOUR CERTIFICATE →</a>}
                <a className="cp-btn" {...linkTo(stepUrl(stepIndex))}>ALL LEVELS</a>
              </div>
            </div>
          )}
          {phase !== PASSED && (
            <TutorChat topic={level.title} system={() => tutorPrompt(context, code)} onAsked={() => log({ kind: 'tutor' })}
              hello={`Stuck or curious? Ask anything about this lesson.\ne.g. "What does this line do?" · "ezay a3mel loop?" · "ليه الكود ده بيطلع error؟"\nI'll explain and give hints, but I won't solve the challenge for you.`} />
          )}
        </>
      )}
    </div>
  )
}
