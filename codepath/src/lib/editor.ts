// The code editor (Monaco) is a 1 MB download from a CDN, so pages that will need it start it early.
import { loader } from '@monaco-editor/react'

// Monaco doesn't work well on touch screens, which get a plain text box instead (see CodeEditor).
export const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches

const GIVE_UP_MS = 15_000
let ready: Promise<unknown> | undefined

export function preloadEditor() {
  if (TOUCH) return Promise.resolve()
  ready ??= Promise.race([
    loader.init(),
    new Promise((_, reject) => setTimeout(() => reject(new Error('The editor took too long to load')), GIVE_UP_MS)),
  ])
  ready.catch(() => { /* CodeEditor shows the plain text box */ })
  return ready
}
