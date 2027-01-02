import type { ReactNode } from 'react'
import type { Language } from '../data/languages'
import { describeCertificate } from '../data/certificates'
import { BADGES } from '../lib/badges'
import { downloadCertificate } from '../lib/certificate'
import { lastDays, localDate, shortDate, shortWeekday } from '../lib/dates'
import { type AnswerEvent, topicsFor } from '../lib/mastery'
import type { User } from '../lib/profile'
import { type XpEvent, myCertificates, pathProgress } from '../lib/progress'
import { linkTo } from '../lib/router'
import { xpByDay } from '../lib/today'
import { useLoad } from '../lib/useLoad'
import { levelInfo } from '../lib/xp'
import BarChart from './BarChart'
import CopyButton from './CopyButton'
import CountUp from './CountUp'
import Strength from './Strength'

type Props = { user: User; path: Language; completed: string[]; week: XpEvent[]; answers: AnswerEvent[] }

const DAYS = 91 // 13 full weeks

export default function Stats({ user, path, completed, week, answers }: Props) {
  const { data: certificates, failed, reload } = useLoad(`${user.id}:${completed.length}`, myCertificates)
  const progress = pathProgress(path, completed)
  const level = levelInfo(user.xp ?? 0)
  const earned = user.badges ?? []
  const topics = topicsFor(path, completed, answers)
  const active = new Set(user.login_dates ?? [])
  const days = lastDays(DAYS)
  const today = localDate()

  const tiles: [string, ReactNode, string][] = [
    ['LEVEL', <CountUp to={level.level} />, `${level.title} · ${level.into}/${level.needed} XP to the next`],
    ['XP', <CountUp to={user.xp ?? 0} />, 'in total'],
    ['STREAK', <CountUp to={user.streak ?? 0} />, user.streak === 1 ? 'day in a row' : 'days in a row'],
    ['LEVELS DONE', <><CountUp to={progress.doneLevels} />/{progress.totalLevels}</>, `${progress.completedSteps} of ${path.steps.length} steps`],
  ]

  return (
    <div className="cp-stack" style={{ gap: '28px' }}>
      <div className="cp-tiles">
        {tiles.map(([label, value, note]) => (
          <div className="cp-card" key={label}>
            <div className="cp-muted">{label}</div>
            <div style={{ fontSize: '30px', lineHeight: 1.3 }}>{value}</div>
            <div className="cp-muted">{note}</div>
          </div>
        ))}
      </div>

      <div className="cp-pair">
        <section className="cp-card">
          <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: 0 }}>[ THIS WEEK ]</h2>
          <BarChart title="XP per day" unit="XP" bars={xpByDay(week).map(d => ({ key: d.day, label: shortWeekday(d.day)[0], value: d.xp, title: shortWeekday(d.day, true) }))} />
        </section>
        <section className="cp-card">
          <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: 0 }}>[ ACTIVE DAYS ]</h2>
          <p className="cp-muted" style={{ marginBottom: '12px' }}>{days.filter(d => active.has(d)).length} of the last {DAYS} days</p>
          <div className="cp-days" role="img" aria-label={`Active on ${days.filter(d => active.has(d)).length} of the last ${DAYS} days`}>
            {days.map(d => <span key={d} className={`${active.has(d) ? 'on' : ''} ${d === today ? 'today' : ''}`} title={`${shortDate(d)}: ${active.has(d) ? 'active' : 'no visit'}`} />)}
          </div>
          <p className="cp-muted" style={{ marginTop: '10px', fontSize: '12px' }}>Oldest on the left. Filled squares are days you visited; the outlined one is today.</p>
        </section>
      </div>

      <section>
        <h2 className="cp-kicker" style={{ fontWeight: 'normal' }}>[ CERTIFICATES ]</h2>
        {failed ? <div className="cp-muted">They could not be loaded. <button className="cp-btn small" onClick={reload}>TRY AGAIN</button></div>
          : !certificates ? <div className="cp-muted">Loading...</div>
            : !certificates.length ? <p className="cp-muted">Finish every level in a step to earn its certificate.</p>
              : (
                <div className="cp-cards">
                  {certificates.map(c => {
                    const about = describeCertificate(c.key)
                    return (
                      <div key={c.id} className="cp-card">
                        <div style={{ display: 'flex', gap: '12px' }}>
                          <span aria-hidden="true" style={{ fontSize: '24px' }}>📜</span>
                          <div><div style={{ fontSize: '15px' }}>{about?.title ?? c.key}</div><div className="cp-muted">{about?.subtitle}<br />Earned {shortDate(c.earned_at)}</div></div>
                        </div>
                        <div className="cp-row" style={{ gap: '8px', marginTop: '12px' }}>
                          <button className="cp-btn primary small" onClick={() => downloadCertificate(user.username, c)}>PDF ↓</button>
                          <CopyButton label="COPY LINK" text={`${window.location.origin}/verify/${c.id}`} />
                          <a className="cp-btn small" href={`/verify/${c.id}`} target="_blank" rel="noopener">OPEN ↗</a>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
      </section>

      <section>
        <h2 className="cp-kicker" style={{ fontWeight: 'normal' }}>[ BADGES · {BADGES.filter(b => earned.includes(b.id)).length}/{BADGES.length} ]</h2>
        <ul className="cp-cards" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {BADGES.map(b => {
            const has = earned.includes(b.id)
            return (
              <li key={b.id} className="cp-card" style={{ display: 'flex', gap: '12px', alignItems: 'center', borderColor: has ? 'var(--border-2)' : undefined }}>
                <span aria-hidden="true" style={{ fontSize: '24px', filter: has ? undefined : 'grayscale(1)', opacity: has ? 1 : 0.5 }}>{b.icon}</span>
                <div><div style={{ color: has ? 'var(--primary)' : 'var(--secondary)' }}>{b.name}</div><div className="cp-muted">{has ? '✓ Earned' : b.how}</div></div>
              </li>
            )
          })}
        </ul>
      </section>

      {topics.length > 0 && (
        <section>
          <h2 className="cp-kicker" style={{ fontWeight: 'normal' }}>[ WHAT YOU REMEMBER ]</h2>
          <p className="cp-muted" style={{ marginBottom: '8px' }}>Worked out from your answers and how long ago you gave them. <a {...linkTo('/practice')}>Practise the fading ones</a></p>
          <div className="cp-scroll">
            <table className="cp-table">
              <thead><tr><th scope="col">TOPIC</th><th scope="col">STEP</th><th scope="col">MEMORY</th></tr></thead>
              <tbody>{topics.map(t => <tr key={t.key}><td>{t.title}</td><td className="cp-muted">{path.steps[t.stepIndex].name}</td><td><Strength value={t.recall} /></td></tr>)}</tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
