import { classLeaderboard } from '../lib/classroom'
import { useLoad } from '../lib/useLoad'
import { levelInfo } from '../lib/xp'
import Avatar from './Avatar'

const PLACES = ['🥇', '🥈', '🥉']

// The class ranked by XP earned in the last 7 days, so anyone can reach the top in any week.
// Shows nothing to students when their teacher has switched it off (the database returns no rows).
export default function Leaderboard({ classId, userId, refresh = '' }: { classId: string; userId: string; refresh?: string }) {
  const { data: rows, failed, reload } = useLoad(`${classId}:${refresh}`, () => classLeaderboard(classId))
  if (failed) return <div className="cp-muted">The class ranking could not be loaded. <button className="cp-btn small" onClick={reload}>TRY AGAIN</button></div>
  if (!rows?.length) return null
  const place = (i: number) => rows.findIndex(r => r.week_xp === rows[i].week_xp) // equal XP shares a place

  return (
    <section className="cp-card">
      <h2 className="cp-kicker" style={{ fontWeight: 'normal', margin: 0 }}>[ CLASS RANKING · LAST 7 DAYS ]</h2>
      <div className="cp-scroll">
        <table className="cp-table">
          <thead><tr><th scope="col">PLACE</th><th scope="col">STUDENT</th><th scope="col">XP</th><th scope="col">STREAK</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.student_id} className={r.student_id === userId ? 'me' : ''}>
                <td>{r.week_xp > 0 && PLACES[place(i)] ? <span aria-hidden="true">{PLACES[place(i)]} </span> : null}{r.week_xp > 0 ? place(i) + 1 : '–'}</td>
                <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}><Avatar name={r.username} url={r.avatar_url} size={26} />{r.username}{r.student_id === userId && ' (you)'}<span className="cp-muted cp-hide-phone">level {levelInfo(r.xp).level}</span></span></td>
                <td>{r.week_xp}</td>
                <td>{r.streak > 0 ? `🔥 ${r.streak}` : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
