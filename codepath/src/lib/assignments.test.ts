import { beforeEach, expect, test, vi } from 'vitest'

// A stand-in for the database that, like the real one, returns at most 1000 rows at a time.
const db = vi.hoisted(() => ({ rows: 0, requests: 0 }))
vi.mock('./supabase', () => {
  const query = {
    select: () => query, in: () => query, order: () => query,
    range: async (from: number, to: number) => {
      db.requests++
      const size = Math.max(0, Math.min(db.rows, to + 1, from + 1000) - from)
      return { data: Array.from({ length: size }, (_, i) => ({ student_id: String(from + i) })), error: null }
    },
  }
  return { supabase: { from: () => query } }
})
import { listSubmissions } from './assignments'

beforeEach(() => { db.requests = 0 })

test.each([[0, 1], [1, 1], [999, 1], [1000, 2], [1001, 2], [2500, 3]])('reads all %i submissions', async (rows, requests) => {
  db.rows = rows
  const all = await listSubmissions(['a'])
  expect(all.length).toBe(rows)
  expect(new Set(all.map(s => s.student_id)).size).toBe(rows)
  expect(db.requests).toBe(requests)
})

test('asks the database nothing when there are no assignments', async () => {
  db.rows = 5
  expect(await listSubmissions([])).toEqual([])
  expect(db.requests).toBe(0)
})
