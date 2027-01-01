import { describe, expect, it, vi } from 'vitest'
import { languages } from '../data/languages'
import { type AnswerEvent, afterAnswer, choosePractice, DUE_BELOW, recall, topicsFor, trace } from './mastery'

vi.mock('./supabase', () => ({ supabase: {} }))

const DAY = 86_400_000
const START = Date.parse('2027-01-01T12:00:00Z')
const answer = (day: number, correct: boolean, level = 1, q = 0): AnswerEvent =>
  ({ kind: 'quiz', correct, step_index: 0, level_id: level, created_at: new Date(START + day * DAY).toISOString(), detail: { q } })

describe('knowledge tracing', () => {
  it('raises the estimate after a right answer and lowers it after a wrong one', () => {
    expect(afterAnswer(0.5, true, 'quiz')).toBeGreaterThan(0.5)
    expect(afterAnswer(0.9, false, 'quiz')).toBeLessThan(0.9)
  })

  it('trusts a passed code check more than a quiz answer, which can be a lucky guess', () => {
    expect(afterAnswer(0.3, true, 'review')).toBeGreaterThan(afterAnswer(0.3, true, 'quiz'))
  })

  it('ignores entries that are not answers', () => {
    expect(trace([{ ...answer(0, true), correct: null }, { ...answer(0, true), kind: 'hint' }])).toBeNull()
  })
})

describe('forgetting', () => {
  it('halves the estimated recall after one half-life', () => {
    const memory = trace([answer(0, true)])!
    const later = recall(memory, memory.lastAt + memory.halfLife * DAY)
    expect(later).toBeCloseTo(recall(memory, memory.lastAt) / 2)
  })

  it('remembers for longer after recalling something days later than after repeating it at once', () => {
    const spaced = trace([answer(0, true), answer(2, true), answer(6, true)])!
    const crammed = trace([answer(0, true), answer(0, true), answer(0, true)])!
    expect(spaced.halfLife).toBeGreaterThan(crammed.halfLife * 2)
  })

  it('brings a topic back sooner after a mistake', () => {
    expect(trace([answer(0, true), answer(2, false)])!.halfLife).toBeLessThan(trace([answer(0, true)])!.halfLife)
  })
})

describe('choosing what to practise', () => {
  const path = languages.python
  const done = [1, 2, 3].map(id => `python:0:${id}`)
  const events = [1, 2, 3].flatMap(level => [0, 1, 2].map(q => answer(level, level !== 2, level, q)))
  const now = START + 4 * DAY

  it('covers finished levels only, and marks the faded ones', () => {
    const topics = topicsFor(path, done, events, now)
    expect(topics.map(t => t.key)).toEqual(done)
    for (const t of topics) expect(t.due).toBe(t.recall < DUE_BELOW)
    expect(topicsFor(path, [], events, now)).toEqual([])
  })

  it('starts with the weakest topic and never asks the same question twice', () => {
    const picks = choosePractice(topicsFor(path, done, events, now), events, 3)
    expect(picks[0].topic.levelId).toBe(2)
    expect(new Set(picks.map(p => `${p.topic.key}/${p.question}`)).size).toBe(picks.length)
  })

  it('asks at most two questions per topic when there are enough topics, and stays within its size', () => {
    const topics = topicsFor(path, path.steps.flatMap((s, i) => s.levels.map(l => `python:${i}:${l.id}`)), events, now)
    const picks = choosePractice(topics, events, 3, 8)
    expect(picks).toHaveLength(8)
    const counts = new Map<string, number>()
    picks.forEach(p => counts.set(p.topic.key, (counts.get(p.topic.key) ?? 0) + 1))
    expect(Math.max(...counts.values())).toBeLessThanOrEqual(2)
  })
})
