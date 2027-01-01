// A tiny router: the address bar says which page is open, so refresh, Back and links work.
import { useSyncExternalStore, type MouseEvent } from 'react'

const listeners = new Set<() => void>()
const notify = () => listeners.forEach(l => l())
window.addEventListener('popstate', notify)

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export const usePath = () => useSyncExternalStore(subscribe, () => window.location.pathname)

export function navigate(to: string, replace = false) {
  if (to !== window.location.pathname) {
    window.history[replace ? 'replaceState' : 'pushState'](null, '', to)
    notify()
  }
  window.scrollTo(0, 0)
}

// Props for a real link that opens inside the app (and still works with "open in new tab").
export const linkTo = (to: string) => ({
  href: to,
  onClick: (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    navigate(to)
  },
})
