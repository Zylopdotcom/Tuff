// Classrooms: classes and the students in them.
import { supabase } from './supabase'
import type { User } from './profile'
import { languages } from '../data/languages'

export type ClassRow = { id: string; name: string; created_at: string; leaderboard: boolean }
const CLASS_COLUMNS = 'id, name, created_at, leaderboard'

export async function listClasses(teacherId: string): Promise<ClassRow[]> {
  const { data, error } = await supabase.from('classes').select(CLASS_COLUMNS).eq('teacher_id', teacherId).order('created_at')
  if (error) throw error
  return data ?? []
}

export async function createClass(teacherId: string, name: string): Promise<ClassRow> {
  const { data, error } = await supabase.from('classes').insert({ teacher_id: teacherId, name: name.trim() }).select(CLASS_COLUMNS).single()
  if (error) throw error
  return data
}

export async function updateClass(id: string, changes: Partial<Pick<ClassRow, 'name' | 'leaderboard'>>) {
  const { error } = await supabase.from('classes').update(changes).eq('id', id)
  if (error) throw error
}

export type Rank = { student_id: string; username: string; avatar_url: string | null; xp: number; week_xp: number; streak: number }

export async function classLeaderboard(classId: string): Promise<Rank[]> {
  const { data, error } = await supabase.rpc('class_leaderboard', { p_class: classId })
  if (error) throw error
  return data ?? []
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

// The path most of the class is on, so a teacher usually doesn't have to pick one.
export function commonPath(students: User[]) {
  const counts = new Map<string, number>()
  students.forEach(s => languages[s.language] && counts.set(s.language, (counts.get(s.language) ?? 0) + 1))
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'javascript'
}

export const PATH_OPTIONS = Object.values(languages).map(p => ({ id: p.id, label: `${p.field} (${p.firstLanguage})` }))

export function formatMinutes(m?: number) {
  if (m === undefined) return '–'
  if (m < 1) return 'under a minute'
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  return h < 24 ? `${h} h ${m % 60} min` : `${Math.floor(h / 24)} d ${h % 24} h`
}

export function formatWhen(iso?: string | null) {
  if (!iso) return '–'
  return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}
