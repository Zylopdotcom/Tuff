// Classrooms: classes, the students in them, and how long students take per level.
import { supabase } from './supabase'
import type { User } from './profile'
import { languages } from '../data/languages'
import { levelKey } from './progress'

export type ClassRow = { id: string; name: string; created_at: string }
export type LearningEventRow = { kind: string; correct: boolean | null; step_index: number | null; level_id: number | null; created_at: string; path: string }

export async function listClasses(teacherId: string): Promise<ClassRow[]> {
  const { data, error } = await supabase.from('classes').select('id, name, created_at').eq('teacher_id', teacherId).order('created_at')
  if (error) throw error
  return data ?? []
}

export async function createClass(teacherId: string, name: string): Promise<ClassRow> {
  const { data, error } = await supabase.from('classes').insert({ teacher_id: teacherId, name: name.trim() }).select('id, name, created_at').single()
  if (error) throw error
  return data
}

export async function renameClass(id: string, name: string) {
  const { error } = await supabase.from('classes').update({ name: name.trim() }).eq('id', id)
  if (error) throw error
}

export async function deleteClass(id: string) {
  const { error } = await supabase.from('classes').delete().eq('id', id)
  if (error) throw error
}

// Row level security only returns students in the caller's own classes.
export async function listStudents(classId: string): Promise<User[]> {
  const { data, error } = await supabase.from('users').select('*').eq('class_id', classId).eq('role', 'student').order('username')
  if (error) throw error
  return (data ?? []) as User[]
}

export async function studentEvents(studentId: string): Promise<LearningEventRow[]> {
  const { data, error } = await supabase
    .from('learning_events').select('kind, correct, step_index, level_id, created_at, path')
    .eq('user_id', studentId).order('created_at')
  if (error) throw error
  return data ?? []
}

// Calls the class-admin Edge Function, which creates and manages student accounts server-side.
export async function classAdmin(body: Record<string, unknown>): Promise<Record<string, unknown>> {
  const { data, error } = await supabase.functions.invoke('class-admin', { body })
  if (error) {
    // The function explains what went wrong in its JSON body.
    let message = error.message
    try {
      const ctx = (error as { context?: Response }).context
      if (ctx) message = (await ctx.json()).error ?? message
    } catch { /* keep the generic message */ }
    throw new Error(message)
  }
  return data
}

export type LevelTiming = {
  stepIndex: number
  levelId: number
  title: string
  done: boolean
  startedAt?: string // first recorded activity in the level
  reachedAt?: string // when the code review passed
  minutes?: number // time from first activity to passing
}

// For every level of the student's path: whether it is done, when it was reached and how long it took.
export function levelTimings(student: User, events: LearningEventRow[]): LevelTiming[] {
  const path = languages[student.language]
  if (!path) return []
  const completed = student.completed_levels ?? []
  return path.steps.flatMap((step, stepIndex) => step.levels.map(level => {
    const mine = events.filter(e => e.path === path.id && e.step_index === stepIndex && e.level_id === level.id)
    const pass = mine.find(e => e.kind === 'review' && e.correct)
    const start = mine[0]
    const minutes = start && pass ? Math.max(0, Math.round((Date.parse(pass.created_at) - Date.parse(start.created_at)) / 60000)) : undefined
    return {
      stepIndex, levelId: level.id, title: level.title,
      done: completed.includes(levelKey(path.id, stepIndex, level.id)),
      startedAt: start?.created_at, reachedAt: pass?.created_at, minutes,
    }
  }))
}

export function formatMinutes(m?: number) {
  if (m === undefined) return '—'
  if (m < 1) return 'under a minute'
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  return h < 24 ? `${h} h ${m % 60} min` : `${Math.floor(h / 24)} d ${h % 24} h`
}

export function formatWhen(iso?: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}
