import { useState } from 'react'
import { languages } from '../data/languages'
import type { Assignment, Submission } from '../lib/assignments'
import { type ClassRow, updateClass } from '../lib/classroom'
import { lastDays, shortWeekday } from '../lib/dates'
import { type ClassStats, flagsFor, hardestTopics } from '../lib/insights'
import type { User } from '../lib/profile'
import { linkTo } from '../lib/router'
import type { BuilderRequest } from './AssignmentBuilder'
import Avatar from './Avatar'
import BarChart from './BarChart'
import Flags from './Flags'
import Leaderboard from './Leaderboard'

type Props = {
  classRow: ClassRow
  userId: string
  students: User[]
  stats: ClassStats
  work: { assignments: Assignment[]; submissions: Submission[] }
  onAssign: (r: BuilderRequest) => void
  onClassChange: (c: ClassRow) => void
}

const practise = (topic: string, path: string, who = ''): BuilderRequest => ({
  path, text: `A short, easy exercise to practise "${topic}" again${who && ` (${who} found it hard)`}. Use only that topic and the ones before it.`,
})

// What a teacher can act on: who needs help and why, the topics the class finds hardest, and how
// active the class is.
export default function Insights({ classRow, userId, students, stats, work, onAssign, onClassChange }: Props) {
  const [failed, setFailed] = useState(false)
  if (!students.length) return <p className="cp-say">Add students to this class first. What they do shows up here.</p>

  const urgency = { stuck: 0, overdue: 1, quiz: 2, quiet: 3 }
  const flagged = students
    .map(s => ({ student: s, flags: flagsFor(s, stats.students.find(x => x.id === s.id), work.assignments, work.submissions) }))
    .filter(x => x.flags.length)
    .sort((a, b) => urgency[a.flags[0].kind] - urgency[b.flags[0].kind])
  const hard = hardestTopics(stats.students)
  const active = new Map(stats.days.map(d => [d.day, d.students]))

  async function showRanking(leaderboard: boolean) {
    setFailed(false)
    onClassChange({ ...classRow, leaderboard })
    try { await updateClass(classRow.id, { leaderboard }) } catch {
      onClassChange(classRow)
      setFailed(true)
    }
  }

  return (
    <div className="cp-stack" style={{ gap: '26px' }}>
      <section>
        <h2 className="cp-kicker" style={{ fontWeight: 'normal' }}>[ WHO MAY NEED HELP · {flagged.length} OF {students.length} ]</h2>
        {!flagged.length ? <div className="cp-note ok">✓ Everyone is on track: nobody is stuck, overdue or quiet.</div> : (
          <div className="cp-cards">
            {flagged.map(({ student, flags }) => {
              const stuck = flags.find(f => f.kind === 'stuck')
              return (
                <div key={student.id} className="cp-card cp-stack">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '16px' }}><Avatar name={student.username} url={student.avatar_url} size={32} />{student.username}</div>
                  <Flags flags={flags} />
                  <div className="cp-row" style={{ gap: '8px', marginTop: 'auto' }}>
                    <a className="cp-btn small" {...linkTo(`/classes/${student.id}`)}>VIEW</a>
                    {stuck && <button className="cp-btn small" onClick={() => onAssign(practise(stuck.topic!, stuck.path!, student.username))}>MAKE AN ASSIGNMENT</button>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="cp-kicker" style={{ fontWeight: 'normal' }}>[ HARDEST TOPICS FOR THIS CLASS ]</h2>
        {!hard.length ? <p className="cp-muted">Nothing stands out yet. Topics appear here once students fail a check, use hints or miss quiz questions.</p> : (
          <div className="cp-scroll">
            <table className="cp-table">
              <thead><tr><th scope="col">TOPIC</th><th scope="col">STRUGGLED</th><th scope="col">QUIZ RIGHT</th><th scope="col">FAILED CHECKS</th><th scope="col">HINTS</th><th scope="col"><span className="cp-sr">Action</span></th></tr></thead>
              <tbody>
                {hard.map(h => (
                  <tr key={`${h.path}:${h.title}`}>
                    <td>{h.title}<div className="cp-muted">{languages[h.path]?.field ?? h.path}</div></td>
                    <td>{h.struggled} of {h.students}</td>
                    <td>{h.quizPercent === null ? '–' : `${h.quizPercent}%`}</td>
                    <td>{h.fails}</td>
                    <td>{h.hints}</td>
                    <td style={{ textAlign: 'right' }}><button className="cp-btn small" onClick={() => onAssign(practise(h.title, h.path))}>MAKE AN ASSIGNMENT</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="cp-pair">
        <section className="cp-card">
          <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: 0 }}>[ ACTIVITY · LAST 14 DAYS ]</h2>
          <BarChart title="Students who learned something, per day" unit="students"
            bars={lastDays(14).map(d => ({ key: d, label: shortWeekday(d)[0], value: active.get(d) ?? 0, title: shortWeekday(d, true) }))} />
        </section>
        <div className="cp-stack">
          <Leaderboard classId={classRow.id} userId={userId} refresh={students.map(s => s.xp).join()} />
          <label className="cp-muted" style={{ display: 'flex', gap: '10px', alignItems: 'center', cursor: 'pointer' }}>
            <input type="checkbox" checked={classRow.leaderboard} onChange={e => showRanking(e.target.checked)} style={{ accentColor: 'var(--primary)', width: '18px', height: '18px' }} />
            Students see this ranking on their home page
          </label>
          {failed && <div role="alert" className="cp-note bad">That could not be saved. Try again.</div>}
        </div>
      </div>
    </div>
  )
}
