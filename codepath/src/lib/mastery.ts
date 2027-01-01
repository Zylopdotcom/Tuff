// What a learner knows, estimated from their answers (knowledge tracing), and what to practise next.
//
// Two ideas are combined for every topic (a topic is one level of the path):
// 1. Bayesian Knowledge Tracing (Corbett & Anderson, 1995): the chance that the topic is known goes
//    up after a right answer and down after a wrong one, allowing for lucky guesses and slips.
// 2. Forgetting: without practice the memory fades. Each topic has a half-life in days that grows
//    when it is recalled after a pause and shrinks after a mistake (spaced repetition).
import type { Language } from '../data/languages'
import { levelKey } from './progress'
import { supabase } from './supabase'

export const BKT = { prior: 0.35, learn: 0.25 }
// How often an answer misleads: a guess is right without knowing, a slip is wrong despite knowing.
const EVIDENCE: Record<string, { guess: number; slip: number }> = {
  quiz: { guess: 0.25, slip: 0.1 }, // four options
  practice: { guess: 0.25, slip: 0.1 },
  review: { guess: 0.1, slip: 0.3 }, // working code is hard to guess, but easy to get slightly wrong
}
export const DUE_BELOW = 0.6 // practise a topic once its estimated recall drops under 60%

const DAY = 86_400_000
const MIN_HALF_LIFE = 0.5
const MAX_HALF_LIFE = 60

export type AnswerEvent = { kind: string; correct: boolean | null; step_index: number | null; level_id: number | null; created_at: string; detail?: { q?: number } | null }

const MAX_ANSWERS = 1000 // the newest ones; the database returns at most this many rows at a time

export async function myAnswers(userId: string, pathId: string): Promise<AnswerEvent[]> {
  const { data, error } = await supabase.from('learning_events').select('kind, correct, step_index, level_id, created_at, detail')
    .eq('user_id', userId).eq('path', pathId).in('kind', Object.keys(EVIDENCE)).order('created_at', { ascending: false }).limit(MAX_ANSWERS)
  if (error) throw error
  return ((data ?? []) as AnswerEvent[]).reverse()
}

export type Memory = { known: number; halfLife: number; lastAt: number; answers: number; right: number }

export function afterAnswer(known: number, correct: boolean, kind: string) {
  const { guess, slip } = EVIDENCE[kind] ?? EVIDENCE.quiz
  const posterior = correct
    ? (known * (1 - slip)) / (known * (1 - slip) + (1 - known) * guess)
    : (known * slip) / (known * slip + (1 - known) * (1 - guess))
  return posterior + (1 - posterior) * BKT.learn
}

// Replays the answers on one topic, oldest first.
export function trace(events: AnswerEvent[]): Memory | null {
  let m: Memory | null = null
  for (const e of events) {
    if (e.correct === null || !(e.kind in EVIDENCE)) continue
    const at = Date.parse(e.created_at)
    const before: Memory = m ?? { known: BKT.prior, halfLife: 1, lastAt: at, answers: 0, right: 0 }
    const pause = (at - before.lastAt) / DAY
    // Remembering after a real pause strengthens the memory most; repeating at once barely does.
    const growth: number = pause >= before.halfLife / 2 && before.answers > 0 ? 2.3 : 1.1
    m = {
      known: afterAnswer(before.known, e.correct, e.kind),
      halfLife: Math.min(MAX_HALF_LIFE, Math.max(MIN_HALF_LIFE, before.halfLife * (e.correct ? growth : 0.4))),
      lastAt: at,
      answers: before.answers + 1,
      right: before.right + (e.correct ? 1 : 0),
    }
  }
  return m
}

// The chance (0 to 1) that the learner could recall the topic right now.
export const recall = (m: Memory, now = Date.now()) => m.known * 2 ** (-Math.max(0, now - m.lastAt) / DAY / m.halfLife)

export type Topic = { key: string; stepIndex: number; levelId: number; title: string; memory: Memory | null; recall: number; due: boolean }

// Every finished level of the path, with its estimated recall.
export function topicsFor(path: Language, completed: string[], events: AnswerEvent[], now = Date.now()): Topic[] {
  return path.steps.flatMap((step, stepIndex) => step.levels.flatMap(level => {
    const key = levelKey(path.id, stepIndex, level.id)
    if (!completed.includes(key)) return []
    const memory = trace(events.filter(e => e.step_index === stepIndex && e.level_id === level.id))
    const r = memory ? recall(memory, now) : 0.4 // finished before answers were recorded: assume it has faded
    return [{ key, stepIndex, levelId: level.id, title: level.title, memory, recall: r, due: r < DUE_BELOW }]
  }))
}

export type Pick = { topic: Topic; question: number }

// Chooses a practice session: the weakest topics first, at most two questions each, preferring the
// questions this learner has seen least (and got wrong).
export function choosePractice(topics: Topic[], events: AnswerEvent[], questionsPerTopic: number, size = 8): Pick[] {
  const weakest = [...topics].sort((a, b) => a.recall - b.recall)
  const perTopic = weakest.map(topic => {
    const seen = (q: number) => events.reduce((n, e) =>
      n + (e.step_index === topic.stepIndex && e.level_id === topic.levelId && e.detail?.q === q ? (e.correct ? 1 : -0.5) : 0), 0)
    return { topic, order: Array.from({ length: questionsPerTopic }, (_, q) => q).sort((a, b) => seen(a) - seen(b) || a - b) }
  })
  const picks: Pick[] = []
  for (let round = 0; round < questionsPerTopic && picks.length < size; round++) {
    // With few topics, more rounds are needed to fill a session; otherwise stop at two per topic.
    if (round >= 2 && picks.length >= Math.min(size, 4)) break
    for (const { topic, order } of perTopic) {
      if (picks.length >= size) break
      picks.push({ topic, question: order[round] })
    }
  }
  return picks
}

export function strengthLabel(r: number) {
  return r >= 0.8 ? 'STRONG' : r >= DUE_BELOW ? 'GOOD' : r >= 0.35 ? 'FADING' : 'WEAK'
}
