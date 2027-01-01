// Turns a class's activity into what a teacher can act on: who needs help, why, and which levels
// the class finds hardest. The numbers come from the database function class_insights.
import { languages } from '../data/languages'
import type { Assignment, Submission } from './assignments'
import type { User } from './profile'
import { levelKey } from './progress'
import { supabase } from './supabase'

export type TopicStats = {
  path: string; step_index: number; level_id: number
  started_at: string; last_at: string; passed_at: string | null
  quiz: number; quiz_ok: number; fails: number; hints: number
}
export type StudentStats = { id: string; last_at: string | null; runs: number; tutor: number; topics: TopicStats[] }
export type ClassStats = { students: StudentStats[]; days: { day: string; students: number; actions: number }[] }

export async function classStats(classId: string): Promise<ClassStats> {
  const { data, error } = await supabase.rpc('class_insights', { p_class: classId, p_tz: Intl.DateTimeFormat().resolvedOptions().timeZone })
  if (error) throw error
  return data as ClassStats
}

const DAY = 86_400_000
const QUIET_DAYS = 7
const STUCK_TRIES = 3
const MIN_ANSWERS = 6

export const levelTitle = (path: string, stepIndex: number, levelId: number) =>
  languages[path]?.steps[stepIndex]?.levels.find(l => l.id === levelId)?.title ?? 'a level'

export type Flag = { kind: 'stuck' | 'quiet' | 'quiz' | 'overdue'; text: string; topic?: string; path?: string }

// Why a student may need help, most urgent first. Empty when all is well.
export function flagsFor(student: User, stats: StudentStats | undefined, assignments: Assignment[], submissions: Submission[], now = Date.now()): Flag[] {
  const flags: Flag[] = []
  const topics = stats?.topics ?? []

  for (const t of topics) {
    if (t.passed_at || t.fails < STUCK_TRIES || now - Date.parse(t.last_at) > 14 * DAY) continue
    const topic = levelTitle(t.path, t.step_index, t.level_id)
    flags.push({ kind: 'stuck', topic, path: t.path, text: `Stuck on "${topic}": ${t.fails} tries without passing${t.hints ? `, ${t.hints} hints used` : ''}` })
  }

  const missing = assignments.filter(a => a.path === student.language && a.due_at && Date.parse(a.due_at) < now
    && !submissions.some(s => s.assignment_id === a.id && s.student_id === student.id && s.passed))
  if (missing.length) flags.push({ kind: 'overdue', text: `${missing.length} overdue assignment${missing.length === 1 ? '' : 's'}: ${missing.map(a => a.title).slice(0, 2).join(', ')}${missing.length > 2 ? '...' : ''}` })

  const answers = topics.reduce((n, t) => n + t.quiz, 0)
  const right = topics.reduce((n, t) => n + t.quiz_ok, 0)
  if (answers >= MIN_ANSWERS && right / answers < 0.5) flags.push({ kind: 'quiz', text: `Only ${Math.round((right / answers) * 100)}% of quiz answers right (${right} of ${answers})` })

  if (!stats?.last_at) flags.push({ kind: 'quiet', text: "Hasn't started learning yet" })
  else {
    const days = Math.floor((now - Date.parse(stats.last_at)) / DAY)
    if (days >= QUIET_DAYS) flags.push({ kind: 'quiet', text: `No activity for ${days} days` })
  }
  return flags
}

export type LevelReport = {
  stepIndex: number
  levelId: number
  title: string
  done: boolean
  stats?: TopicStats
  minutes?: number // from the first activity in the level to passing it
}

// Every level of the student's path: whether it is done, and how it went.
export function levelReports(student: User, stats: StudentStats | undefined): LevelReport[] {
  const path = languages[student.language]
  return (path?.steps ?? []).flatMap((step, stepIndex) => step.levels.map(level => {
    const t = stats?.topics.find(x => x.path === path.id && x.step_index === stepIndex && x.level_id === level.id)
    return {
      stepIndex, levelId: level.id, title: level.title, stats: t,
      done: (student.completed_levels ?? []).includes(levelKey(path.id, stepIndex, level.id)),
      minutes: t?.passed_at ? Math.max(0, Math.round((Date.parse(t.passed_at) - Date.parse(t.started_at)) / 60_000)) : undefined,
    }
  }))
}

export type HardTopic = { path: string; title: string; students: number; struggled: number; quizPercent: number | null; fails: number; hints: number }

// The levels where the largest share of students struggled: failed the code check, needed two or
// more hints, or got under half of the quiz right.
export function hardestTopics(stats: StudentStats[], limit = 5): HardTopic[] {
  const map = new Map<string, { t: TopicStats; rows: TopicStats[] }>()
  for (const s of stats) for (const t of s.topics) {
    const key = `${t.path}:${t.step_index}:${t.level_id}`
    map.set(key, { t, rows: [...(map.get(key)?.rows ?? []), t] })
  }
  const struggling = (r: TopicStats) => r.fails > 0 || r.hints >= 2 || (r.quiz > 0 && r.quiz_ok / r.quiz < 0.5)
  return [...map.values()].map(({ t, rows }) => {
    const sum = (f: (r: TopicStats) => number) => rows.reduce((n, r) => n + f(r), 0)
    const quiz = sum(r => r.quiz)
    return {
      path: t.path, title: levelTitle(t.path, t.step_index, t.level_id), students: rows.length, struggled: rows.filter(struggling).length,
      quizPercent: quiz ? Math.round((sum(r => r.quiz_ok) / quiz) * 100) : null, fails: sum(r => r.fails), hints: sum(r => r.hints),
    }
  }).filter(x => x.struggled > 0)
    .sort((a, b) => b.struggled / b.students - a.struggled / a.students || b.struggled - a.struggled || b.fails - a.fails)
    .slice(0, limit)
}
