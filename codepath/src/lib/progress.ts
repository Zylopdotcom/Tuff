import type { Language } from '../data/languages'
import type { User } from './profile'
import type { LevelResult } from './xp'
import { localDate, startOfToday } from './dates'
import { supabase } from './supabase'

// Completed levels are stored as "<pathId>:<stepIndex>:<levelId>" so each path keeps its own progress.
export const levelKey = (pathId: string, stepIndex: number, levelId: number) => `${pathId}:${stepIndex}:${levelId}`

export type StepStatus = 'DONE' | 'IN PROGRESS' | 'PENDING'

export function stepProgress(path: Language, stepIndex: number, completed: string[]) {
  const levels = path.steps[stepIndex].levels
  const done = levels.filter(l => completed.includes(levelKey(path.id, stepIndex, l.id))).length
  return { done, total: levels.length, percent: Math.round((done / levels.length) * 100) }
}

export function pathProgress(path: Language, completed: string[]) {
  const steps = path.steps.map((_, i) => stepProgress(path, i, completed))
  const doneLevels = steps.reduce((a, s) => a + s.done, 0)
  const totalLevels = steps.reduce((a, s) => a + s.total, 0)
  // The current step is the first one not finished; it counts as in progress even before any level is done.
  const current = steps.findIndex(s => s.done < s.total)
  const statuses: StepStatus[] = steps.map((s, i) =>
    s.done === s.total ? 'DONE' : s.done > 0 || i === current ? 'IN PROGRESS' : 'PENDING')
  return {
    steps,
    statuses,
    doneLevels,
    totalLevels,
    completedSteps: statuses.filter(s => s === 'DONE').length,
    inProgressSteps: statuses.filter(s => s === 'IN PROGRESS').length,
    percent: totalLevels ? Math.round((doneLevels / totalLevels) * 100) : 0,
  }
}

// The next level to do: the first one not finished, in path order.
export function nextLevel(path: Language, completed: string[]) {
  for (const [stepIndex, step] of path.steps.entries()) {
    const levelIndex = step.levels.findIndex(l => !completed.includes(levelKey(path.id, stepIndex, l.id)))
    if (levelIndex >= 0) return { stepIndex, levelIndex, step, level: step.levels[levelIndex] }
  }
  return null
}

// Addresses of the learning pages: steps are counted from 1, as people see them.
export const stepUrl = (stepIndex: number) => `/learn/${stepIndex + 1}`
export const levelUrl = (stepIndex: number, levelId: number) => `/learn/${stepIndex + 1}/${levelId}`

// The level that follows this one, also across steps; null at the end of the path.
export function levelAfter(path: Language, stepIndex: number, levelIndex: number) {
  if (path.steps[stepIndex].levels[levelIndex + 1]) return { stepIndex, level: path.steps[stepIndex].levels[levelIndex + 1] }
  const next = path.steps[stepIndex + 1]
  return next ? { stepIndex: stepIndex + 1, level: next.levels[0] } : null
}

export type LearningEvent = {
  kind: 'quiz' | 'review' | 'hint' | 'error_explained' | 'interview' | 'run' | 'tutor' | 'assignment' | 'practice'
  stepIndex?: number
  levelId?: number
  correct?: boolean
  detail?: Record<string, unknown>
}

// Records one learning attempt for the knowledge tracing dataset. Never blocks or breaks the UI.
export async function logEvent(userId: string, pathId: string, e: LearningEvent) {
  const { error } = await supabase.from('learning_events').insert({
    user_id: userId,
    path: pathId,
    step_index: e.stepIndex ?? null,
    level_id: e.levelId ?? null,
    kind: e.kind,
    correct: e.correct ?? null,
    detail: e.detail ?? {},
  })
  if (error) console.error('Failed to log learning event:', error.message)
}

// ---------- Progress decided by the database ----------
// XP, levels, badges, streaks and certificates are awarded by database functions, so they can't be
// edited from the browser and two open tabs never overwrite each other's progress.

export type Certificate = { id: string; key: string; earned_at: string }
export type Progress = { user: User; xp: number; badges: string[]; certificates: Certificate[]; freezes_used?: number }

async function award(fn: string, args: Record<string, unknown>): Promise<Progress> {
  // A short network drop must not cost anyone their progress, so try a few times.
  for (let attempt = 0; ; attempt++) {
    const { data, error } = await supabase.rpc(fn, args)
    if (!error) return data as Progress
    if (attempt === 2) throw new Error(error.message)
    await new Promise(r => setTimeout(r, 800 * 2 ** attempt))
  }
}

export const recordVisit = () => award('record_visit', { p_today: localDate() })
export const completeLevel = (pathId: string, stepIndex: number, levelId: number, r: LevelResult) =>
  award('complete_level', { p_path: pathId, p_step: stepIndex, p_level: levelId, p_quiz_first_try: r.quizFirstTry, p_hints: r.hintsUsed })
export const finishInterview = (score: number) => award('finish_interview', { p_score: Math.round(score) })
export const finishPractice = (correct: number, total: number) => award('finish_practice', { p_correct: correct, p_total: total })

export async function myCertificates(): Promise<Certificate[]> {
  const { data, error } = await supabase.from('certificates').select('id, key, earned_at').order('earned_at')
  if (error) throw error
  return data ?? []
}

// ---------- XP over the last week ----------

export type XpEvent = { amount: number; reason: string; ref: string; created_at: string }

export async function recentXp(days = 7): Promise<XpEvent[]> {
  const since = startOfToday()
  since.setDate(since.getDate() - (days - 1))
  const { data, error } = await supabase.from('xp_events').select('amount, reason, ref, created_at')
    .gte('created_at', since.toISOString()).order('created_at').limit(1000)
  if (error) throw error
  return data ?? []
}
