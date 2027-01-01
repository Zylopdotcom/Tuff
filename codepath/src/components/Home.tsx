import type { Language } from '../data/languages'
import { shortWeekday } from '../lib/dates'
import type { User } from '../lib/profile'
import { type XpEvent, levelUrl, nextLevel, pathProgress } from '../lib/progress'
import { linkTo } from '../lib/router'
import { tipOfTheDay, today, xpByDay } from '../lib/today'
import { GOALS } from '../lib/xp'
import BarChart from './BarChart'
import Leaderboard from './Leaderboard'

type Props = {
  user: User
  path: Language
  completed: string[]
  week: XpEvent[] // XP earned in the last 7 days
  fading: number // finished topics that are due for practice
  openAssignments: number
  onGoal: (goal: number) => void
}

const RING = 2 * Math.PI * 42

function GoalRing({ xp, goal }: { xp: number; goal: number }) {
  return (
    <svg viewBox="0 0 100 100" width="116" height="116" role="img" aria-label={`${xp} of ${goal} XP today`} style={{ flexShrink: 0 }}>
      <circle cx="50" cy="50" r="42" fill="none" stroke="var(--border-2)" strokeWidth="8" />
      <circle cx="50" cy="50" r="42" fill="none" stroke="var(--primary)" strokeWidth="8" strokeLinecap="round" transform="rotate(-90 50 50)"
        strokeDasharray={RING} strokeDashoffset={RING * (1 - Math.min(1, xp / goal))} style={{ transition: 'stroke-dashoffset 0.6s', opacity: xp ? 1 : 0 }} />
      <text x="50" y="50" textAnchor="middle" fill="var(--primary)" fontSize="24">{xp}</text>
      <text x="50" y="66" textAnchor="middle" fill="var(--secondary)" fontSize="11">of {goal} XP</text>
    </svg>
  )
}

// The first page of every day: what to do now, how the week is going, and the path.
export default function Home({ user, path, completed, week, fading, openAssignments, onGoal }: Props) {
  const goal = user.daily_goal ?? GOALS[1]
  const next = nextLevel(path, completed)
  const { xp, quests } = today(week, goal, !next)
  const progress = pathProgress(path, completed)
  const streak = user.streak ?? 0
  const freezes = user.streak_freezes ?? 0
  const allDone = quests.every(q => q.done)

  return (
    <div className="cp-stack" style={{ gap: '16px' }}>
      {openAssignments > 0 && (
        <a className="cp-card link" {...linkTo('/assignments')} style={{ borderColor: '#ffb02e88', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span aria-hidden="true" style={{ fontSize: '20px' }}>✎</span>
          <span style={{ flex: 1 }}>You have {openAssignments} assignment{openAssignments === 1 ? '' : 's'} from your teacher to do.</span>
          <span style={{ color: '#ffb02e' }}>OPEN →</span>
        </a>
      )}

      <div className="cp-grid-side">
        <div className="cp-stack" style={{ gap: '16px' }}>
          <section className="cp-card">
            <div className="cp-row" style={{ justifyContent: 'space-between', marginBottom: '14px' }}>
              <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: 0 }}>[ TODAY ]</h2>
              <div className="cp-row" style={{ gap: '14px', fontSize: '14px' }}>
                <span style={{ color: streak > 0 ? '#ffb02e' : 'var(--secondary)' }}>{streak > 0 ? '🔥' : '💤'} {streak} day{streak === 1 ? '' : 's'} in a row</span>
                <span title="A streak freeze covers a day you miss. You earn one every 7 days in a row and can keep 2." style={{ color: 'var(--secondary)' }}>🧊 {freezes} freeze{freezes === 1 ? '' : 's'}</span>
              </div>
            </div>
            <div className="cp-row" style={{ gap: '24px', alignItems: 'center' }}>
              <GoalRing xp={xp} goal={goal} />
              <div style={{ flex: 1, minWidth: '220px' }}>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  {quests.map(q => (
                    <li key={q.id} style={{ display: 'flex', gap: '10px', padding: '6px 0', fontSize: '15px', color: q.done ? '#00ff88' : 'var(--primary)' }}>
                      <span aria-hidden="true">{q.done ? '✓' : '○'}</span>
                      <span>{q.text}{q.done && <span className="cp-sr"> (done)</span>}{q.id === 'practice' && !q.done && fading > 0 && <span className="cp-muted"> · {fading} topic{fading === 1 ? ' is' : 's are'} fading</span>}</span>
                    </li>
                  ))}
                </ul>
                {allDone && <div style={{ color: '#00ff88', fontSize: '14px', marginTop: '4px' }}>🎉 All three done. See you tomorrow!</div>}
                <label className="cp-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                  Daily goal
                  <select className="cp-field" value={goal} onChange={e => onGoal(Number(e.target.value))} style={{ padding: '4px 8px', fontSize: '13px' }}>
                    {GOALS.map((g, i) => <option key={g} value={g}>{g} XP · {['easy', 'regular', 'serious'][i]}</option>)}
                  </select>
                </label>
              </div>
            </div>
            <div className="cp-row" style={{ marginTop: '18px' }}>
              {next && <a className="cp-btn primary" {...linkTo(levelUrl(next.stepIndex, next.level.id))}>{progress.doneLevels ? 'CONTINUE' : 'START'}: {next.level.title.toUpperCase()} →</a>}
              {completed.length > 0 && <a className={`cp-btn ${next ? '' : 'primary'}`} {...linkTo('/practice')}>PRACTISE</a>}
              {!next && <a className="cp-btn" {...linkTo('/interview')}>MOCK INTERVIEW</a>}
            </div>
          </section>

          {user.role === 'student' && user.class_id && <Leaderboard classId={user.class_id} userId={user.id} refresh={String(user.xp)} />}

          <section className="cp-card">
            <h2 className="cp-kicker" style={{ fontWeight: 'normal', marginTop: 0 }}>[ YOUR PATH ]</h2>
            <div className="cp-row" style={{ justifyContent: 'space-between' }}>
              <div style={{ fontSize: '22px', letterSpacing: '1px' }}><span aria-hidden="true">{path.emoji} </span>{path.field}</div>
              <span className="cp-chip">{progress.doneLevels}/{progress.totalLevels} levels · {progress.percent}%</span>
            </div>
            <p className="cp-muted" style={{ margin: '6px 0 16px' }}>First language: {path.firstLanguage}. {path.desc}</p>
            <div className="cp-stack" style={{ gap: '10px' }}>
              {path.steps.map((step, i) => (
                <div key={step.name}>
                  <div className="cp-muted" style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}><span>{i + 1}. {step.name}</span><span>{progress.steps[i].percent}%</span></div>
                  <div className="cp-bar" style={{ height: '4px' }}><div style={{ width: `${progress.steps[i].percent}%` }} /></div>
                </div>
              ))}
            </div>
            <a className="cp-btn" {...linkTo('/learn')} style={{ marginTop: '16px' }}>ALL STEPS →</a>
          </section>
        </div>

        <div className="cp-stack" style={{ gap: '16px' }}>
          <section className="cp-card">
            <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: 0 }}>[ THIS WEEK ]</h2>
            <BarChart title="XP per day" unit="XP" goal={goal} bars={xpByDay(week).map(d => ({ key: d.day, label: shortWeekday(d.day)[0], value: d.xp, title: shortWeekday(d.day, true) }))} />
          </section>
          <section className="cp-card">
            <h2 className="cp-kicker" style={{ fontWeight: 'normal', marginTop: 0 }}>[ TIP OF THE DAY ]</h2>
            <p className="cp-muted">{tipOfTheDay()}</p>
          </section>
        </div>
      </div>
    </div>
  )
}
