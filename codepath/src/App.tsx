import { useState, useEffect, useRef } from 'react'
import type { Session } from '@supabase/supabase-js'
import Landing from './components/Landing'
import ChatBot from './components/ChatBot'
import Signup from './components/Signup'
import Login from './components/Login'
import ResetPassword from './components/ResetPassword'
import Dashboard from './components/Dashboard'
import TeacherDashboard from './components/TeacherDashboard'
import Settings from './components/Settings'
import { supabase } from './lib/supabase'
import { type User, loadProfile, createProfile, takePending } from './lib/profile'

// Email links that failed (expired, already used) come back with the error in the URL.
function readLinkError() {
  const params = new URLSearchParams(window.location.hash.slice(1) || window.location.search.slice(1))
  if (!params.get('error') && !params.get('error_code')) return ''
  return params.get('error_code') === 'otp_expired'
    ? '[ ERROR ] That email link has expired or was already used. Log in below, or request a new confirmation email.'
    : `[ ERROR ] ${params.get('error_description') || 'The sign-in link did not work.'}`
}
const LINK_ERROR = readLinkError()

type Screen = 'loading' | 'landing' | 'chat' | 'signup' | 'login' | 'reset-password' | 'dashboard' | 'teacher' | 'settings'

// Teachers get the teacher dashboard; learners and students get the learning dashboard.
const homeFor = (u: User): Screen => (u.role === 'teacher' ? 'teacher' : 'dashboard')

export default function App() {
  const [screen, setScreen] = useState<Screen>(LINK_ERROR ? 'login' : 'loading')
  const [language, setLanguage] = useState('')
  const [signupRole, setSignupRole] = useState<'learner' | 'teacher'>('learner')
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [authError, setAuthError] = useState(LINK_ERROR)
  const recovering = useRef(false)

  useEffect(() => {
    // Accounts used to be kept only in the browser; that copy is no longer used.
    try { localStorage.removeItem('codepath_user') } catch { /* storage unavailable */ }

    // Remove a failed email link's error from the address bar once it has been read.
    if (LINK_ERROR) window.history.replaceState(null, '', window.location.pathname)

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      // Supabase advises not to await its own calls inside this callback, so defer the work.
      setTimeout(() => {
        if (event === 'PASSWORD_RECOVERY') {
          recovering.current = true
          setSession(newSession)
          setScreen('reset-password')
          return
        }
        if (recovering.current && event !== 'SIGNED_OUT') return
        handleSession(newSession)
      }, 0)
    })
    return () => subscription.unsubscribe()
  }, [])

  // Decides where a (possibly signed-in) visitor belongs, creating their profile after signup.
  async function handleSession(newSession: Session | null) {
    setSession(newSession)
    if (!newSession) {
      setUser(null)
      setScreen(s => (s === 'chat' || s === 'signup' || s === 'login') ? s : 'landing')
      return
    }
    try {
      let profile = await loadProfile(newSession.user.id)
      if (!profile) {
        const pending = takePending()
        if (pending?.language) {
          profile = await createProfile(newSession, pending.language, pending.username, pending.role ?? 'learner')
        } else {
          // Signed in (e.g. with Google) but never chose a path: let EduBot pick one first.
          setUser(null)
          setScreen('chat')
          return
        }
      }
      setUser(profile)
      const home = homeFor(profile)
      setScreen(s => (s === 'settings' ? s : home))
    } catch (e) {
      console.error('Could not load profile:', e)
      setAuthError('[ ERROR ] Could not load your profile. Please try again.')
      setScreen('login')
    }
  }

  async function handleChatComplete(lang: string) {
    if (user) {
      // An existing user talking to EduBot again is changing path, not signing up.
      const { error } = await supabase.from('users').update({ language: lang }).eq('id', user.id)
      if (error) console.error('Failed to save new path:', error.message)
      setUser({ ...user, language: lang })
      setScreen('dashboard')
      return
    }
    if (session) {
      // Signed in without a profile yet: create it with the path EduBot chose.
      try {
        setUser(await createProfile(session, lang))
        setScreen('dashboard')
      } catch (e) {
        console.error('Could not create profile:', e)
        setAuthError('[ ERROR ] Could not create your profile. Please try again.')
        setScreen('login')
      }
      return
    }
    setLanguage(lang)
    setScreen('signup')
  }

  // Builds on the latest user, so several updates in a row (e.g. progress, then a badge) all keep their changes.
  function handleUserUpdate(updates: Partial<User>) {
    setUser(prev => (prev ? { ...prev, ...updates } : prev))
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
    setScreen('landing')
  }

  async function handleDeleteAccount() {
    await supabase.auth.signOut()
    setUser(null)
    setScreen('landing')
  }

  function handlePasswordUpdated() {
    recovering.current = false
    handleSession(session)
  }

  return (
    <>
      {screen === 'loading' && (
        <div style={{ background: '#050d12', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00fff7', fontFamily: "'Share Tech Mono', monospace", letterSpacing: '3px', fontSize: '13px' }}>
          &gt;&gt; LOADING CODEPATH...
        </div>
      )}
      {screen === 'landing' && (
        <Landing
          onStart={() => { setSignupRole('learner'); setScreen('chat') }}
          onLogin={() => setScreen('login')}
          onTeacher={() => { setSignupRole('teacher'); setLanguage('javascript'); setScreen('signup') }}
        />
      )}
      {screen === 'chat' && <ChatBot onBack={() => setScreen(user ? 'settings' : 'landing')} onComplete={handleChatComplete} />}
      {screen === 'signup' && <Signup language={language} role={signupRole} onLogin={() => setScreen('login')} />}
      {screen === 'login' && <Login initialError={authError} onBack={() => { setAuthError(''); setScreen('landing') }} />}
      {screen === 'reset-password' && <ResetPassword onDone={handlePasswordUpdated} />}
      {screen === 'dashboard' && user && <Dashboard user={user} onSettings={() => setScreen('settings')} onUserUpdate={handleUserUpdate} />}
      {screen === 'teacher' && user && <TeacherDashboard user={user} onSettings={() => setScreen('settings')} />}
      {screen === 'settings' && user && (
        <Settings
          user={user}
          onBack={() => setScreen(homeFor(user))}
          onRetakeQuiz={() => setScreen('chat')}
          onDeleteAccount={handleDeleteAccount}
          onUserUpdate={handleUserUpdate}
          onLogout={handleLogout}
        />
      )}
    </>
  )
}
