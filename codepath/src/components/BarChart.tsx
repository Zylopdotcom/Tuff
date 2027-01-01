export type Bar = { key: string; label: string; value: number; title: string }

// The next round number that splits nicely in two for the axis.
function roundUp(n: number) {
  const power = 10 ** Math.floor(Math.log10(Math.max(n, 1)))
  return [2, 4, 6, 8, 10].map(x => x * power).find(x => x >= n)!
}

// One value per day as thin columns, with an optional goal line. The title says what is shown, every
// bar has a tooltip (also by keyboard), and the same numbers are available as a table.
export default function BarChart({ title, bars, unit, goal }: { title: string; bars: Bar[]; unit: string; goal?: number }) {
  const top = roundUp(Math.max(goal ?? 0, ...bars.map(b => b.value)))
  const most = Math.max(...bars.map(b => b.value))
  return (
    <figure className="cp-chart">
      <figcaption className="cp-muted">{title}</figcaption>
      <div className="plot">
        {[top, top / 2, 0].map(v => <div key={v} className="grid" style={{ bottom: `${(v / top) * 100}%` }}><span>{v.toLocaleString('en')}</span></div>)}
        <div className="bars">
          {bars.map((b, i) => (
            <div key={b.key} className="slot" tabIndex={0} aria-label={`${b.title}: ${b.value} ${unit}`}>
              {b.value > 0 && (b.value === most || i === bars.length - 1) && <span className="cap" style={{ bottom: `calc(${(b.value / top) * 100}% + 3px)` }}>{b.value}</span>}
              <div className="bar" style={{ height: `${(b.value / top) * 100}%`, animationDelay: `${i * 60}ms` }} />
              <div className={`tip ${i > bars.length / 2 ? 'left' : ''}`} role="presentation"><b>{b.value} {unit}</b><span>{b.title}</span></div>
            </div>
          ))}
        </div>
        {goal !== undefined && <div className="goal" style={{ bottom: `${(goal / top) * 100}%` }}><span>goal {goal}</span></div>}
      </div>
      <div className="labels" aria-hidden="true">{bars.map(b => <span key={b.key}>{b.label}</span>)}</div>
      <details className="cp-muted">
        <summary>Show as a table</summary>
        <table className="cp-table" style={{ marginTop: '6px' }}>
          <thead><tr><th scope="col">Day</th><th scope="col">{unit}</th></tr></thead>
          <tbody>{bars.map(b => <tr key={b.key}><td>{b.title}</td><td>{b.value}</td></tr>)}</tbody>
        </table>
        {goal !== undefined && <div>Goal: {goal} {unit} a day</div>}
      </details>
    </figure>
  )
}
