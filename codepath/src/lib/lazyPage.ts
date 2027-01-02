import { createElement, useEffect, useState, type ComponentType, type ReactNode } from 'react'

// A page whose code is downloaded when it is first opened, or earlier with load(). React's own lazy()
// keeps its loading message up for at least 0.3 seconds, which made every page change stutter.
export function lazyPage<P extends object>(get: () => Promise<{ default: ComponentType<P> }>, waiting: ReactNode) {
  let ready: ComponentType<P> | undefined
  // No module comes back while main.tsx reloads a page that is out of date.
  const load = () => get().then(m => { ready = m?.default })

  function Page(props: P) {
    const [Shown, show] = useState(() => ready)
    useEffect(() => {
      // A failed download is thrown while rendering, so ErrorBoundary shows it.
      if (!Shown) load().then(() => show(() => ready), e => show(() => { throw e }))
    }, [Shown])
    return Shown ? createElement(Shown, props) : waiting
  }
  return Object.assign(Page, { load })
}

// Downloads things before they are needed. Nobody waits for them yet, so a failure is ignored, and
// main.tsx doesn't reload the page for it.
let early = 0
export const fetchingEarly = () => early > 0
export function fetchEarly(downloads: Promise<unknown>[]) {
  early++
  Promise.allSettled(downloads).then(() => { early-- })
}
