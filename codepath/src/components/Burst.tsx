import type { CSSProperties } from 'react'

const BITS = ['{ }', '</>', ';', '0', '1', '( )', '=>', '#', '+', '[ ]']
const COLORS = ['#00fff7', '#00ff88', '#ffb02e', '#ff6b81', '#b98cff', '#5aa9ff']

// Code characters flying apart, for a moment worth celebrating. It starts from the middle of the
// element around it; "big" fills the whole screen.
export default function Burst({ big = false }: { big?: boolean }) {
  return (
    <span className={`cp-burst ${big ? 'big' : ''}`} aria-hidden="true">
      {Array.from({ length: big ? 54 : 16 }, (_, i) => {
        const angle = i * 2.4 // the golden angle: every direction, without a visible pattern
        const far = 0.4 + ((i * 37) % 61) / 100
        return (
          <i key={i} style={{ '--x': Math.cos(angle) * far, '--y': Math.sin(angle) * far, '--turn': `${(i % 2 ? 1 : -1) * (90 + ((i * 53) % 270))}deg`, color: COLORS[i % COLORS.length], animationDelay: `${(i % 6) * 35}ms` } as CSSProperties}>
            {BITS[i % BITS.length]}
          </i>
        )
      })}
    </span>
  )
}
