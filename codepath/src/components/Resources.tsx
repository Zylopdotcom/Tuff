import type { Language } from '../data/languages'
import { resourceUrl } from '../data/resources'

// Good places to learn more, per step of the path.
export default function Resources({ path }: { path: Language }) {
  return (
    <div className="cp-stack" style={{ gap: '24px' }}>
      {path.steps.map((step, i) => (
        <section key={step.name}>
          <h2 style={{ fontSize: '16px', fontWeight: 'normal', margin: '0 0 10px' }}><span className="cp-muted">{i + 1}.</span> {step.name}</h2>
          <div className="cp-cards">
            {step.resources.map(r => (
              <a key={r} className="cp-card link" href={resourceUrl(r)} target="_blank" rel="noopener noreferrer">{r} <span className="cp-muted">↗</span></a>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
