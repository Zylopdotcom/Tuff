import type { ReactNode } from 'react'
import type { Language } from '../data/languages'
import { resourceUrl } from '../data/resources'
import { type LearningEvent, levelKey, levelUrl, pathProgress, stepUrl } from '../lib/progress'
import { linkTo, usePath } from '../lib/router'
import type { LevelResult } from '../lib/xp'
import EduBot from './EduBot'
import LevelView from './LevelView'
import Redirect from './Redirect'

type Props = {
  path: Language
  userId: string
  completed: string[]
  log: (e: LearningEvent) => void
  onPassed: (stepIndex: number, levelId: number, result: LevelResult) => Promise<void>
}

// /learn shows the whole path, /learn/2 one step, /learn/2/3 one level.
export default function Learn({ path, userId, completed, log, onPassed }: Props) {
  const [, , stepPart, levelPart] = usePath().split('/')
  const progress = pathProgress(path, completed)
  if (!stepPart) return <Roadmap path={path} progress={progress} />

  const stepIndex = Number(stepPart) - 1
  const step = path.steps[stepIndex]
  if (!step) return <Redirect to="/learn" />
  const isDone = (i: number) => completed.includes(levelKey(path.id, stepIndex, step.levels[i].id))
  const isLocked = (i: number) => i > 0 && !isDone(i) && !isDone(i - 1)

  if (levelPart) {
    const levelIndex = step.levels.findIndex(l => l.id === Number(levelPart))
    if (levelIndex < 0 || isLocked(levelIndex)) return <Redirect to={stepUrl(stepIndex)} />
    const level = step.levels[levelIndex]
    return (
      <LevelView key={levelKey(path.id, stepIndex, level.id)} path={path} stepIndex={stepIndex} levelIndex={levelIndex} userId={userId} completed={completed}
        log={e => log({ ...e, stepIndex, levelId: level.id })}
        onPassed={result => onPassed(stepIndex, level.id, result)} />
    )
  }

  const { done, total, percent } = progress.steps[stepIndex]
  const current = step.levels.findIndex((_, i) => !isDone(i))
  return (
    <div style={{ maxWidth: '860px' }}>
      <a {...linkTo('/learn')} className="cp-muted" style={{ display: 'inline-block', padding: '4px 0', marginBottom: '8px' }}>← All steps</a>
      <h1 className="cp-title">Step {stepIndex + 1}: {step.name}</h1>
      <p className="cp-muted">{step.detail}</p>
      <div className="cp-row" style={{ margin: '18px 0' }}>
        <div className="cp-bar" style={{ flex: 1 }}><div style={{ width: `${percent}%` }} /></div>
        <span className="cp-muted">{done}/{total} levels</span>
      </div>
      <ol className="cp-trail">
        {step.levels.map((level, i) => {
          const locked = isLocked(i)
          const state = isDone(i) ? 'DONE ✓' : locked ? 'LOCKED' : 'START →'
          const body = (
            <span style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', color: 'var(--primary)', fontSize: '15px' }}>{i + 1}. {level.title}</span>
                <span className="cp-muted">{level.concept}</span>
              </span>
              <span style={{ color: i === current ? 'var(--primary)' : 'var(--secondary)', fontSize: '12px', letterSpacing: '1px', whiteSpace: 'nowrap' }}>{state}</span>
            </span>
          )
          return (
            <li key={level.id} className={isDone(i) ? 'done' : ''}>
              <Stop done={isDone(i)} here={i === current}>{locked ? '🔒' : i + 1}</Stop>
              {locked ? <div className="cp-card" style={{ opacity: 0.6 }} title="Finish the level above first">{body}</div>
                : <a className="cp-card link" {...linkTo(levelUrl(stepIndex, level.id))} style={{ borderColor: i === current ? 'var(--primary)' : undefined }}>{body}</a>}
            </li>
          )
        })}
      </ol>
      {current < 0 && progress.steps[stepIndex + 1] && <a className="cp-btn primary cp-shine" style={{ marginTop: '18px' }} {...linkTo(stepUrl(stepIndex + 1))}>NEXT STEP: {path.steps[stepIndex + 1].name.toUpperCase()} →</a>}
    </div>
  )
}

// A stop on the path: a tick once it is done, and EduBot at the one to do now.
function Stop({ done, here, children }: { done: boolean; here: boolean; children: ReactNode }) {
  return <span className={`cp-stop ${here ? 'here' : ''}`} aria-hidden="true">{done ? '✓' : here ? <EduBot size={42} /> : children}</span>
}

function Roadmap({ path, progress }: { path: Language; progress: ReturnType<typeof pathProgress> }) {
  const here = progress.statuses.findIndex(s => s !== 'DONE')
  return (
    <ol className="cp-trail" style={{ maxWidth: '980px' }}>
      {path.steps.map((step, i) => {
        const open = progress.statuses[i] !== 'PENDING'
        const { done, total, percent } = progress.steps[i]
        return (
          <li key={step.name} className={progress.statuses[i] === 'DONE' ? 'done' : ''}>
            <Stop done={progress.statuses[i] === 'DONE'} here={i === here}>{i + 1}</Stop>
            <div className="cp-card cp-stretch">
              <div className="cp-row" style={{ justifyContent: 'space-between', gap: '8px' }}>
                <a className="cover" {...linkTo(stepUrl(i))} style={{ color: 'var(--primary)', fontSize: '16px', textDecoration: 'none' }}>{i + 1}. {step.name}</a>
                <span className="cp-chip" style={{ color: open ? 'var(--primary)' : undefined }}>{progress.statuses[i]} · {done}/{total}</span>
              </div>
              <div className="cp-muted" style={{ margin: '4px 0 12px' }}>{step.detail}</div>
              <div className="cp-bar"><div style={{ width: `${percent}%` }} /></div>
              <div className="cp-row" style={{ gap: '8px', marginTop: '12px' }}>
                {step.resources.map(r => <a key={r} className="cp-chip" href={resourceUrl(r)} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>{r} ↗</a>)}
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
