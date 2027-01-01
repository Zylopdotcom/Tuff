import { strengthLabel } from '../lib/mastery'

const LOOK = { STRONG: ['●●●●', '#00ff88'], GOOD: ['●●●○', 'var(--primary)'], FADING: ['●●○○', '#ffb02e'], WEAK: ['●○○○', '#ff6b6b'] } as const

// How well a topic is remembered: dots, a word and a color, so it never depends on color alone.
export default function Strength({ value }: { value: number }) {
  const label = strengthLabel(value)
  const [dots, color] = LOOK[label]
  return <span style={{ whiteSpace: 'nowrap', fontSize: '12px', letterSpacing: '1px' }}><span aria-hidden="true" style={{ color }}>{dots}</span> {label}</span>
}
