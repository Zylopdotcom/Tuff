import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

// A learner's profile row in public.users. `id` is the Supabase Auth user id.
export type User = {
  id: string
  username: string
  email: string
  language: string
  avatar_url?: string
  streak?: number
  last_login?: string
  login_dates?: string[]
  badges?: string[]
  completed_levels?: string[]
  xp?: number
  streak_freezes?: number // each one covers a missed day (earned every 7 days in a row, at most 2)
  daily_goal?: number // XP per day: 20, 50 or 100
  role?: 'learner' | 'teacher' | 'student'
  class_id?: string | null // students only: the class their teacher put them in
}

// Students log in with a username; Supabase Auth needs an email, so the class-admin Edge Function
// gives each one an internal address that never receives mail. Keep in sync with that function.
export const STUDENT_EMAIL_DOMAIN = 'students.codepath.app'

// The login box accepts an email, or a student's username.
export function loginEmail(identifier: string) {
  const id = identifier.trim().toLowerCase()
  return id.includes('@') ? id : `${id}@${STUDENT_EMAIL_DOMAIN}`
}

// Signup can leave the page (Google sign-in, or confirming the email), so the chosen path, username
// and role are kept here until the profile is created.
const PENDING_KEY = 'codepath_pending_signup'
type Pending = { language: string; username?: string; role?: 'learner' | 'teacher' }

export function savePending(p: Pending) {
  try { localStorage.setItem(PENDING_KEY, JSON.stringify(p)) } catch { /* storage unavailable */ }
}

// What was chosen at signup. The account holds a copy too, for people who open the confirmation
// email on another device.
export function takePending(session: Session): Pending | null {
  try {
    const kept = JSON.parse(localStorage.getItem(PENDING_KEY) ?? 'null') as Pending | null
    localStorage.removeItem(PENDING_KEY)
    if (kept?.language) return kept
  } catch { /* storage unavailable */ }
  const { language, role } = session.user.user_metadata ?? {}
  return language ? { language: String(language), role: role === 'teacher' ? 'teacher' : 'learner' } : null
}

export async function loadProfile(userId: string): Promise<User | null> {
  const { data, error } = await supabase.from('users').select('*').eq('id', userId).maybeSingle()
  if (error) throw error
  return data as User | null
}

// The only columns people may change themselves; everything else is decided by the database.
export async function saveProfile(userId: string, changes: Partial<Pick<User, 'username' | 'avatar_url' | 'language' | 'daily_goal'>>) {
  const { error } = await supabase.from('users').update(changes).eq('id', userId)
  if (error) throw error
}

// A friendly default name: what the user typed, else their Google name, else the start of their email.
function defaultUsername(session: Session, typed?: string) {
  const meta = session.user.user_metadata || {}
  const name = typed || meta.username || meta.full_name || meta.name || session.user.email?.split('@')[0] || 'learner'
  return String(name).trim().slice(0, 40)
}

export async function createProfile(session: Session, language: string, typedUsername?: string, role: 'learner' | 'teacher' = 'learner'): Promise<User> {
  const { data, error } = await supabase
    .from('users')
    .insert({ id: session.user.id, email: session.user.email, username: defaultUsername(session, typedUsername), language, role })
    .select('*')
    .single()
  if (error) throw error
  return data as User
}

// The last known profile, kept on this device so the dashboard can open at once while a fresh
// copy loads. Cleared on logout.
const CACHE_KEY = 'codepath_profile'

export function cachedProfile(userId: string): User | null {
  try {
    const user = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') as User | null
    return user?.id === userId ? user : null
  } catch { return null }
}

export function cacheProfile(user: User | null) {
  try {
    if (user) localStorage.setItem(CACHE_KEY, JSON.stringify(user))
    else localStorage.removeItem(CACHE_KEY)
  } catch { /* storage unavailable */ }
}
