import { useEffect, useRef, useState } from 'react'
import { moving } from '../lib/motion'

const MS = 900

// A number that runs up to its value, and on to the next one when it changes.
export default function CountUp({ to }: { to: number }) {
  const [shown, setShown] = useState(() => (moving() ? 0 : to))
  const at = useRef(shown)

  useEffect(() => {
    const from = at.current
    const start = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const part = moving() ? Math.min(1, Math.max(0, now - start) / MS) : 1
      at.current = Math.round(from + (to - from) * (1 - (1 - part) ** 3))
      setShown(at.current)
      if (part < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [to])

  return <>{shown.toLocaleString('en')}</>
}
