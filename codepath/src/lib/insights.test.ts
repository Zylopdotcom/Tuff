import { describe, expect, it, vi } from 'vitest'
import type { Assignment, Submission } from './assignments'
import { flagsFor, hardestTopics, levelReports, type StudentStats, type TopicStats } from './insights'
import type { User } from './profile'

vi.mock('./supabase', () => ({ supabase: {} }))

const NOW = Date.parse('2027-01-10T12:00:00Z')
const daysAgo = (n: number) => new Date(NOW - n * 86_400_000).toISOString()
const student = { id: 's1', username: 'sara', email: '', language: 'python', completed_levels: ['python:0:1'] } as User
const topic = (over: Partial<TopicStats> = {}): TopicStats =>
  ({ path: 'python', step_index: 0, level_id: 2, started_at: daysAgo(1), last_at: daysAgo(1), passed_at: null, quiz: 3, quiz_ok: 3, fails: 0, hints: 0, ...over })
const stats = (topics: TopicStats[], last_at: string | null = daysAgo(1)): StudentStats => ({ id: 's1', last_at, runs: 0, tutor: 0, topics })
const kinds = (...args: Parameters<typeof flagsFor>) => flagsFor(...args).map(f => f.kind)

describe('who may need help', () => {
  it('leaves a student alone who is doing fine', () => {
    expect(kinds(student, stats([topic({ fails: 2 })]), [], [], NOW)).toEqual([])
  })

  it('notices someone stuck, until the level is passed or long forgotten', () => {
    expect(kinds(student, stats([topic({ fails: 3 })]), [], [], NOW)).toEqual(['stuck'])
    expect(kinds(student, stats([topic({ fails: 3, passed_at: daysAgo(0) })]), [], [], NOW)).toEqual([])
    expect(kinds(student, stats([topic({ fails: 3, last_at: daysAgo(20) })]), [], [], NOW)).toEqual([])
  })

  it('counts overdue assignments on the student\'s own path that were not passed', () => {
    const due = { id: 'a1', path: 'python', title: 'Loops', due_at: daysAgo(1) } as Assignment
    expect(kinds(student, stats([]), [due], [], NOW)).toEqual(['overdue'])
    expect(kinds(student, stats([]), [due], [{ assignment_id: 'a1', student_id: 's1', passed: true } as Submission], NOW)).toEqual([])
    expect(kinds(student, stats([]), [{ ...due, path: 'swift' }, { ...due, due_at: null }, { ...due, due_at: daysAgo(-1) }], [], NOW)).toEqual([])
  })

  it('notices weak quiz results, but not after only a few answers', () => {
    expect(kinds(student, stats([topic({ quiz: 6, quiz_ok: 2 })]), [], [], NOW)).toEqual(['quiz'])
    expect(kinds(student, stats([topic({ quiz: 3, quiz_ok: 0 })]), [], [], NOW)).toEqual([])
  })

  it('notices silence: a week without activity, or never started', () => {
    expect(kinds(student, stats([], daysAgo(7)), [], [], NOW)).toEqual(['quiet'])
    expect(kinds(student, stats([], daysAgo(6)), [], [], NOW)).toEqual([])
    expect(flagsFor(student, undefined, [], [], NOW)[0].text).toMatch(/started/)
  })
})

it('lists the topics where the largest share of the class struggled', () => {
  const easy = topic({ level_id: 1 }), hard = topic({ level_id: 3, fails: 2, quiz_ok: 1 }), fine = topic({ level_id: 3 })
  const list = hardestTopics([stats([easy, hard, topic({ hints: 2 })]), stats([easy, fine, topic()]), stats([easy, hard, topic()])])
  expect(list.map(t => [t.struggled, t.students, t.quizPercent])).toEqual([[2, 3, 56], [1, 3, 100]])
})

it('reports every level of the path, with the minutes a passed one took', () => {
  const reports = levelReports(student, stats([topic({ level_id: 1, started_at: '2027-01-09T10:00:00Z', passed_at: '2027-01-09T10:25:00Z' })]))
  expect(reports).toHaveLength(24)
  expect(reports[0]).toMatchObject({ levelId: 1, done: true, minutes: 25 })
  expect(reports[1]).toMatchObject({ levelId: 2, done: false, minutes: undefined })
})
