import type { Flag } from '../lib/insights'

const LOOK: Record<Flag['kind'], [icon: string, color: string]> = {
  stuck: ['⚠', '#ff6b6b'], overdue: ['⏰', '#ffb02e'], quiz: ['✗', '#ffb02e'], quiet: ['💤', 'var(--secondary)'],
}

// The reasons a student may need help, each with an icon and words.
export default function Flags({ flags }: { flags: Flag[] }) {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, fontSize: '14px', lineHeight: 1.7 }}>
      {flags.map(f => <li key={f.text} style={{ display: 'flex', gap: '8px' }}><span aria-hidden="true" style={{ color: LOOK[f.kind][1] }}>{LOOK[f.kind][0]}</span>{f.text}</li>)}
    </ul>
  )
}
