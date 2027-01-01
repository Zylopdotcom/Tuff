// Whether the page moves. People whose system asks for less motion get a still page, and everyone can
// choose for themselves. CSS looks at the data-still attribute; code that animates asks moving().
const KEY = 'codepath_motion'
const wantsLess = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const moving = () => !document.documentElement.hasAttribute('data-still')

export function applyMotion(choice?: 'on' | 'off') {
  let saved: string | null = null
  try {
    if (choice) localStorage.setItem(KEY, choice)
    saved = localStorage.getItem(KEY)
  } catch { /* storage unavailable */ }
  document.documentElement.toggleAttribute('data-still', (choice ?? saved ?? (wantsLess() ? 'off' : 'on')) === 'off')
}
