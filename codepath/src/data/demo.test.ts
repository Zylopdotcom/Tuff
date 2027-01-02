import { expect, test } from 'vitest'
import { LAST_LINE, STORIES, after, type Moment } from './demo'
import { PATH_CARDS } from './landing'

test('the demo types every story to its end and starts again', () => {
  let now: Moment = { story: 0, line: 0, chars: 0 }
  let time = 0
  const finished: number[] = []
  for (let i = 0; i < 2000 && finished.length < STORIES.length; i++) {
    const [next, wait] = after(now)
    if (now.line === 3 && next.line === 4) expect(now.chars).toBe(STORIES[now.story].code.length)
    if (now.line === LAST_LINE) finished.push(now.story)
    time += wait
    now = next
  }
  expect(finished).toEqual(STORIES.map((_, i) => i))
  expect(now).toEqual({ story: 0, line: 0, chars: 0 })
  expect(time / STORIES.length).toBeLessThan(15_000) // a visitor sees a whole story before scrolling on
})

test('every story leads to a path we have, with its field and language', () => {
  for (const s of STORIES) {
    const card = PATH_CARDS.find(p => p.id === s.path)!
    expect(s.answer).toContain(`${card.field} with ${card.language}`)
  }
})
