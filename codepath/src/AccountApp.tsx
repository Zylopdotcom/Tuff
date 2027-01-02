import { useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { Splash } from './components/EduBot'
import Landing from './components/Landing'
import Redirect from './components/Redirect'
import { supabase } from './lib/supabase'
import { type User, cachedProfile, cacheProfile, createProfile, loadProfile, saveProfile, takePending } from './lib/profile'
import { lazyPage } from './lib/lazyPage'
import { navigate, usePath } from './lib/router'

const ChatBot = lazyPage(() => import('./components/ChatBot'), <Splash />)
const Signup = lazyPage(() => import('./components/Signup'), <Splash />)
const Login = lazyPage(() => import('./components/Login'), <Splash />)
const ResetPassword = lazyPage(() => import('./components/ResetPassword'), <Splash />)
const Dashboard = lazyPage(() => import('./components/Dashboard'), <Splash />)
const TeacherDashboard = lazyPage(() => import('./components/TeacherDashboard'), <Splash />)

// Email links that failed (expired, already used) come back with the error in the URL.
function readLinkError() {
  const params = new URLSearchParams(window.location.hash.slice(1) || window.location.search.slice(1))
  if (!params.get('error') && !params.get('error_code')) return ''
  return params.get('error_code') === 'otp_expired'
    ? '[ ERROR ] That email link has expired or was already used. Log in below, or request a new confirmation email.'
    : `[ ERROR ] ${params.get('error_description') || 'The sign-in link did not work.'}`
}
const LINK_ERROR = readLinkError()

// The path EduBot chose, kept until signup so refreshing the signup page doesn't lose it.
const CHOSEN_KEY = 'codepath_chosen_path'
const chosenPath = () => { try { return sessionStorage.getItem(CHOSEN_KEY) ?? '' } catch { return '' } }

const REFRESH_AFTER_MS = 5 * 60_000
const TEACHER_PAGES = ['classes', 'assignments', 'insights', 'chat', 'settings']
const LEARNER_PAGES = ['home', 'learn', 'practice', 'playground', 'stats', 'resources', 'interview', 'assignments', 'class', 'settings']

type Auth =
  | { status: 'loading' } | { status: 'out' } | { status: 'recovering' }
  | { status: 'in'; session: Session; user: User | null } // no user: signed in, but no path chosen yet

// Everything that needs the account code: logging in, signing up, and the app itself.
export default function AccountApp() {
  const path = usePath()
  const page = path.split('/')[1]
  const [auth, setAuth] = useState<Auth>({ status: 'loading' })
  const [authError, setAuthError] = useState(LINK_ERROR)
  const loadedFor = useRef({ id: '', at: 0 })
  const recovering = useRef(false)

  const user = auth.status === 'in' ? auth.user : null
  useEffect(() => { if (user) cacheProfile(user) }, [user])

  useEffect(() => {
    // Accounts used to be kept only in the browser; that copy is no longer used.
    try { localStorage.removeItem('codepath_user') } catch { /* storage unavailable */ }
    if (LINK_ERROR) navigate('/login', true)

    // Supabase reports the session at the start, on login and logout, but also whenever the tab is
    // focused again or the login is renewed. Those repeats must not move the user to another page.
    async function onSession(session: Session | null) {
      if (!session) {
        loadedFor.current = { id: '', at: 0 }
        cacheProfile(null)
        setAuth({ status: 'out' })
        return
      }
      const id = session.user.id
      const known = loadedFor.current.id === id
      if (known && Date.now() - loadedFor.current.at < REFRESH_AFTER_MS) return
      loadedFor.current = { id, at: Date.now() }
      // Show the last known profile at once, then replace it with the fresh one.
      const cached = known ? null : cachedProfile(id)
      if (cached) setAuth({ status: 'in', session, user: cached })
      try {
        let profile = await loadProfile(id)
        if (!profile) {
          const pending = takePending(session)
          if (pending) profile = await createProfile(session, pending.language, pending.username, pending.role ?? 'learner')
        }
        if (loadedFor.current.id === id) setAuth({ status: 'in', session, user: profile })
      } catch (e) {
        console.error('Could not load profile:', e)
        if (known || cached) return // keep working with what we have
        loadedFor.current = { id: '', at: 0 }
        setAuthError('[ ERROR ] Could not reach the server. Check your connection and try again in a minute.')
        setAuth({ status: 'out' })
      }
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // Supabase advises not to await its own calls inside this callback, so defer the work.
      setTimeout(() => {
        if (event === 'PASSWORD_RECOVERY') {
          recovering.current = true
          setAuth({ status: 'recovering' })
        } else if (!recovering.current || event === 'SIGNED_OUT') {
          recovering.current = false
          onSession(session)
        }
      }, 0)
    })
    return () => subscription.unsubscribe()
  }, [])

  // Builds on the latest user, so several updates in a row all keep their changes.
  const updateUser = (changes: Partial<User>) =>
    setAuth(prev => (prev.status === 'in' && prev.user ? { ...prev, user: { ...prev.user, ...changes } } : prev))

  async function choosePath(language: string) {
    if (auth.status !== 'in') {
      try { sessionStorage.setItem(CHOSEN_KEY, language) } catch { /* storage unavailable */ }
      navigate('/signup')
      return
    }
    if (auth.user) {
      // Talking to EduBot again changes the path; progress on the old one is kept.
      await saveProfile(auth.user.id, { language })
      updateUser({ language })
    } else {
      const created = await createProfile(auth.session, language)
      setAuth({ ...auth, user: created })
    }
    navigate('/home')
  }

  async function logout() {
    await supabase.auth.signOut({ scope: 'local' }) // this device only; other devices stay logged in
    navigate('/')
  }

  function passwordSaved() {
    recovering.current = false
    window.location.assign('/') // starts again with the new login
  }

  function screen() {
    if (auth.status === 'loading') return <Splash />
    if (auth.status === 'recovering') return <ResetPassword onDone={passwordSaved} />

    if (auth.status === 'out') {
      if (page === '') return <Landing />
      if (page === 'start') return <ChatBot onBack={() => navigate('/')} onComplete={choosePath} />
      if (page === 'teachers') return <Signup language="javascript" role="teacher" />
      if (page === 'signup') return chosenPath() ? <Signup language={chosenPath()} /> : <Redirect to="/start" />
      // Any other page needs a login; its address stays, so it opens right after.
      return <Login key={authError} initialError={authError} />
    }

    if (!auth.user) return <ChatBot onBack={logout} onComplete={choosePath} />
    const teacher = auth.user.role === 'teacher'
    if (page === 'start' && auth.user.role === 'learner') return <ChatBot onBack={() => navigate('/settings')} onComplete={choosePath} />
    if (!(teacher ? TEACHER_PAGES : LEARNER_PAGES).includes(page)) return <Redirect to={teacher ? '/classes' : '/home'} />
    const Pages = teacher ? TeacherDashboard : Dashboard
    return <Pages key={auth.user.id} user={auth.user} page={page} onUserUpdate={updateUser} onLogout={logout} />
  }

  return screen()
}
