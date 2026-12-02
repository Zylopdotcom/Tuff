// class-admin: lets a teacher manage the student accounts in their own classes.
// Runs on Supabase Edge Functions with the service role, which must never reach the browser.
//
// POST JSON with an "action":
//   create_student { class_id, username, password, language }
//   update_student { student_id, language?, password? }
//   remove_student { student_id }
import { createClient } from 'npm:@supabase/supabase-js@2.106.1'

// Students log in with a username; Supabase Auth needs an email, so each gets an internal
// address that never receives mail. Keep in sync with STUDENT_EMAIL_DOMAIN in src/lib/profile.ts.
const STUDENT_EMAIL_DOMAIN = 'students.codepath.app'
const PATHS = ['javascript', 'python', 'swift', 'csharp', 'kotlin', 'cybersecurity', 'cpp']
const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,29}$/
const MIN_PASSWORD = 8

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return reply(405, { error: 'Method not allowed' })

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  // 1. Who is calling? They must be a signed-in teacher.
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  const { data: auth } = await admin.auth.getUser(token)
  const caller = auth?.user
  if (!caller) return reply(401, { error: 'Please sign in again.' })
  const { data: me } = await admin.from('users').select('id, role').eq('id', caller.id).maybeSingle()
  if (me?.role !== 'teacher') return reply(403, { error: 'Only teachers can manage students.' })

  let body: Record<string, unknown>
  try { body = await req.json() } catch { return reply(400, { error: 'Invalid request.' }) }

  const ownsClass = async (classId: unknown) => {
    if (typeof classId !== 'string') return false
    const { data } = await admin.from('classes').select('id').eq('id', classId).eq('teacher_id', caller.id).maybeSingle()
    return !!data
  }
  // A student the caller may manage: role 'student' in one of the caller's classes.
  const ownStudent = async (studentId: unknown) => {
    if (typeof studentId !== 'string') return null
    const { data } = await admin.from('users').select('id, username, class_id, role').eq('id', studentId).maybeSingle()
    if (!data || data.role !== 'student' || !(await ownsClass(data.class_id))) return null
    return data
  }

  // 2. The action.
  if (body.action === 'create_student') {
    const username = String(body.username ?? '').trim().toLowerCase()
    const password = String(body.password ?? '')
    const language = String(body.language ?? '')
    if (!(await ownsClass(body.class_id))) return reply(403, { error: 'That class is not yours.' })
    if (!USERNAME_RE.test(username)) return reply(400, { error: 'Username: 3-30 characters, letters, numbers, dot, dash or underscore, starting with a letter or number.' })
    if (password.length < MIN_PASSWORD) return reply(400, { error: `Password must be at least ${MIN_PASSWORD} characters.` })
    if (!PATHS.includes(language)) return reply(400, { error: 'Unknown path.' })

    const email = `${username}@${STUDENT_EMAIL_DOMAIN}`
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email, password, email_confirm: true, user_metadata: { username },
    })
    if (createError || !created?.user) {
      const taken = /already|registered|exists/i.test(createError?.message ?? '')
      return reply(taken ? 409 : 500, { error: taken ? 'That username is already taken.' : `Could not create the account: ${createError?.message}` })
    }
    const { error: profileError } = await admin.from('users').insert({
      id: created.user.id, username, email, language, role: 'student', class_id: body.class_id,
    })
    if (profileError) {
      await admin.auth.admin.deleteUser(created.user.id) // no half-created accounts
      return reply(500, { error: `Could not create the profile: ${profileError.message}` })
    }
    return reply(200, { student: { id: created.user.id, username, language, class_id: body.class_id } })
  }

  if (body.action === 'update_student') {
    const student = await ownStudent(body.student_id)
    if (!student) return reply(403, { error: 'That student is not in your classes.' })
    if (body.language !== undefined) {
      if (!PATHS.includes(String(body.language))) return reply(400, { error: 'Unknown path.' })
      const { error } = await admin.from('users').update({ language: String(body.language) }).eq('id', student.id)
      if (error) return reply(500, { error: error.message })
    }
    if (body.password !== undefined) {
      const password = String(body.password)
      if (password.length < MIN_PASSWORD) return reply(400, { error: `Password must be at least ${MIN_PASSWORD} characters.` })
      const { error } = await admin.auth.admin.updateUserById(student.id, { password })
      if (error) return reply(500, { error: error.message })
    }
    return reply(200, { ok: true })
  }

  if (body.action === 'remove_student') {
    const student = await ownStudent(body.student_id)
    if (!student) return reply(403, { error: 'That student is not in your classes.' })
    const { error } = await admin.auth.admin.deleteUser(student.id) // profile, events and messages follow
    if (error) return reply(500, { error: error.message })
    return reply(200, { ok: true })
  }

  return reply(400, { error: 'Unknown action.' })
})
