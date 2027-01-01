// The small rules around a lesson: progress, quiz order, daily quests, XP levels, and the code preview.
import { describe, expect, it, vi } from 'vitest'
import { languages } from '../data/languages'
import { localDate } from './dates'
import { shuffled } from './lessons'
import { levelAfter, nextLevel, pathProgress, type XpEvent } from './progress'
import { findSyntaxError, previewDocument, usesPage } from './runner'
import { tipOfTheDay, today } from './today'
import { levelInfo, xpForLevel } from './xp'

vi.mock('./supabase', () => ({ supabase: {} }))

const web = languages.javascript
const step0 = web.steps[0].levels.map(l => `javascript:0:${l.id}`)

describe('progress', () => {
  it('goes from level to level, across steps, to the end of the path', () => {
    expect(nextLevel(web, [])).toMatchObject({ stepIndex: 0, levelIndex: 0 })
    expect(nextLevel(web, step0)).toMatchObject({ stepIndex: 1, levelIndex: 0 })
    expect(levelAfter(web, 0, step0.length - 1)).toMatchObject({ stepIndex: 1, level: { id: 1 } })
    expect(levelAfter(web, web.steps.length - 1, web.steps.at(-1)!.levels.length - 1)).toBeNull()
    expect(nextLevel(web, web.steps.flatMap((s, i) => s.levels.map(l => `javascript:${i}:${l.id}`)))).toBeNull()
  })

  it('counts only the levels of this path', () => {
    const p = pathProgress(web, [...step0, 'python:0:1'])
    expect(p).toMatchObject({ doneLevels: step0.length, totalLevels: 24, completedSteps: 1 })
    expect(p.statuses.slice(0, 3)).toEqual(['DONE', 'IN PROGRESS', 'PENDING'])
  })

  it('reaches learner levels at 100, 300 and 600 XP', () => {
    expect([2, 3, 4].map(xpForLevel)).toEqual([100, 300, 600])
    expect([0, 99, 100, 299, 300].map(xp => levelInfo(xp).level)).toEqual([1, 1, 2, 2, 3])
  })
})

it('shuffles quiz options without losing one or the right answer', () => {
  const question = { q: '?', options: ['right', 'a', 'b', 'c'] as [string, string, string, string], why: '' }
  const places = new Set<number>()
  for (let i = 0; i < 200; i++) {
    const shown = shuffled(question)
    expect([...shown.options].sort()).toEqual(['a', 'b', 'c', 'right'])
    expect(shown.options[shown.correct]).toBe('right')
    places.add(shown.correct)
  }
  expect(places.size).toBe(4)
})

describe('today', () => {
  const now = new Date(2027, 0, 5, 15)
  const event = (reason: string, amount: number, at: Date): XpEvent => ({ reason, amount, ref: '', created_at: at.toISOString() })

  it('counts what was earned since midnight where the learner is', () => {
    const t = today([event('level', 50, new Date(2027, 0, 5, 0, 5)), event('practice', 12, new Date(2027, 0, 4, 23, 55))], 50, false, now)
    expect(t.xp).toBe(50)
    expect(t.quests.map(q => [q.id, q.done])).toEqual([['level', true], ['practice', false], ['goal', true]])
  })

  it('swaps the level quest for an interview once the path is finished', () => {
    expect(today([], 20, true, now).quests[0]).toMatchObject({ id: 'interview', done: false })
  })

  it('writes dates as the learner sees them, and keeps one tip for the whole day', () => {
    expect(localDate(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05')
    expect(tipOfTheDay(new Date(2027, 0, 5, 0, 1))).toBe(tipOfTheDay(new Date(2027, 0, 5, 23, 59)))
    expect(tipOfTheDay(new Date(2027, 0, 6, 0, 1))).not.toBe(tipOfTheDay(now))
  })
})

describe('the code preview', () => {
  it('keeps every line of a page where the learner wrote it, so error lines are right', async () => {
    const code = '<!doctype html>\n<html>\n<head><title>Hi</title></head>\n<body>\n<script>boom()</script>\n</body>\n</html>'
    const lines = (await previewDocument(code, 'html')).split('\n')
    expect(lines).toHaveLength(code.split('\n').length)
    expect(lines[4]).toBe('<script>boom()</script>')
    expect((await previewDocument('document.title = "x"\nboom()', 'javascript')).split('\n')[1]).toBe('boom()')
  })

  it('cannot be closed early by code that contains a script tag', async () => {
    const doc = await previewDocument('document.body.innerHTML = "</script><b>"', 'javascript')
    expect(doc).toContain('<\\/script><b>')
    const react = await previewDocument('export default function App() { return <p>{"</script>"}</p> }', 'react')
    expect(react).not.toContain('"</script>"')
  })

  it('compiles React code and reports where a mistake is', async () => {
    expect(await previewDocument('function App() { return <h1>Hi</h1> }', 'react')).toContain('React.createElement')
    const wrongTag = 'function App() {\n  return <h1>Hi</h2>\n}'
    expect(await findSyntaxError(wrongTag, true)).toEqual({ message: 'SyntaxError: Expected corresponding JSX closing tag for <h1>', line: 2 })
    expect(await previewDocument(wrongTag, 'react')).toMatch(/"message":"SyntaxError: [^}]*"line":2/)
  })

  it('finds the line of a syntax error in JavaScript', async () => {
    expect(await findSyntaxError('let a = 1\nlet b = \n}')).toMatchObject({ line: 3 })
    expect(await findSyntaxError('const text = await Promise.resolve("top level await works")')).toBeUndefined()
  })

  it('knows which code needs a page', () => {
    expect(usesPage('document.title')).toBe(true)
    expect(usesPage('const documents = 1')).toBe(false)
  })
})
