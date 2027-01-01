import { useEffect, useRef, useState } from 'react'

// Loads data when a screen opens, and again when the key changes or reload() is called. While it
// reloads, the old data stays, so nothing flickers.
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [state, setState] = useState<{ key?: string; data?: T; failed?: boolean }>({})
  const [attempt, setAttempt] = useState(0)
  const latest = useRef(load)
  useEffect(() => { latest.current = load })
  useEffect(() => {
    let current = true
    latest.current().then(
      data => { if (current) setState({ key, data }) },
      e => {
        console.error('Loading failed:', e)
        if (current) setState(s => ({ key, data: s.key === key ? s.data : undefined, failed: true }))
      },
    )
    return () => { current = false }
  }, [key, attempt])
  const mine = state.key === key
  return {
    data: mine ? state.data : undefined,
    failed: mine && !!state.failed,
    reload: () => { setState(s => ({ ...s, failed: false })); setAttempt(n => n + 1) },
    change: (update: (data: T) => T) => setState(s => (s.data === undefined ? s : { ...s, data: update(s.data) })),
  }
}
