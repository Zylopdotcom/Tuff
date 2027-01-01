import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { authFont, secondaryButton } from '../lib/auth'
import EduBot from './EduBot'

// Shared look and pieces for the signup, login and password reset screens. EduBot watches from the
// top, and closes its eyes while someone types a password (.cp-auth in index.css).

export function AuthShell({ kicker, title, subtitle, children }: { kicker: string; title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <main className="cp-auth cp-glow" style={{ background: '#050d12', minHeight: '100vh', fontFamily: authFont, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 0' }}>
      <div style={{ width: '100%', maxWidth: '480px', padding: '0 24px' }}>
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap-reverse', justifyContent: 'space-between', alignItems: 'center', gap: '12px', color: '#00fff7' }}>
            <div>
              <div style={{ color: '#7cc4ff', fontSize: '13px', letterSpacing: '3px', marginBottom: '12px' }}>&gt;&gt; {kicker}</div>
              <h1 style={{ fontSize: '28px', letterSpacing: '3px', fontWeight: 'normal', margin: 0 }}>{title}<span className="cp-cursor" style={{ background: '#00fff7' }} /></h1>
            </div>
            <EduBot size={92} />
          </div>
          {subtitle && <div style={{ color: '#9fd0f5', fontSize: '14px', marginTop: '8px', lineHeight: 1.7 }}>{subtitle}</div>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>{children}</div>
      </div>
    </main>
  )
}

export function Field({ label, ...input }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label style={{ display: 'block' }}>
      <div style={{ color: '#7cc4ff', fontSize: '12px', letterSpacing: '2px', marginBottom: '8px' }}>{label}</div>
      <input className="cp-input" {...input} />
    </label>
  )
}

export function Message({ kind, children }: { kind: 'error' | 'info'; children: ReactNode }) {
  const color = kind === 'error' ? '#ff6b6b' : '#00ff88'
  return <div role={kind === 'error' ? 'alert' : 'status'} style={{ color, fontSize: '14px', lineHeight: 1.7 }}>{children}</div>
}

// "Continue with Google", shown only once Google sign-in is switched on in Supabase.
// It leaves the page and comes back signed in; AccountApp then finishes the signup.
export function GoogleButton({ onError, beforeRedirect }: { onError: (msg: string) => void; beforeRedirect?: () => void }) {
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY } })
      .then(r => r.json())
      .then(s => setEnabled(s?.external?.google === true))
      .catch(() => { /* leave it hidden */ })
  }, [])
  if (!enabled) return null

  async function go() {
    beforeRedirect?.()
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } })
    if (error) onError(`[ ERROR ] ${error.message}`)
  }
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#7cc4ff', fontSize: '12px', letterSpacing: '2px' }}>
        <div style={{ flex: 1, height: '1px', background: '#00fff733' }} /> OR <div style={{ flex: 1, height: '1px', background: '#00fff733' }} />
      </div>
      <button onClick={go} type="button" style={{ ...secondaryButton, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', color: '#e8f4ff', borderColor: '#e8f4ff88' }}>
        <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 38.2 44 33 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        CONTINUE WITH GOOGLE
      </button>
    </>
  )
}
