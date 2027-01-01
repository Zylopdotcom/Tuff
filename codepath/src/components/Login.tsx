import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { loginEmail } from '../lib/profile'
import { navigate } from '../lib/router'
import { AuthShell, Field, Message, GoogleButton } from './AuthUi'
import { primaryButton, secondaryButton, friendlyAuthError } from '../lib/auth'

export default function Login({ initialError = '' }: { initialError?: string }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(initialError)
  const [info, setInfo] = useState('')
  // Shown when the account exists but its email was never confirmed (or the link expired).
  const [canResend, setCanResend] = useState(/expired|confirm/i.test(initialError))

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setInfo('')
    if (!email.trim() || !password) {
      setError('[ ERROR ] Email (or username) and password required.')
      return
    }
    setLoading(true)
    const { error: loginError } = await supabase.auth.signInWithPassword({ email: loginEmail(email), password })
    setLoading(false)
    if (loginError) {
      setError(friendlyAuthError(loginError.message))
      setCanResend(/not confirmed/i.test(loginError.message))
    }
    // On success, AccountApp notices the sign-in and opens the page that was asked for.
  }

  async function handleResend() {
    setError('')
    setInfo('')
    if (!email.trim()) {
      setError('[ ERROR ] Type your email above first.')
      return
    }
    const { error: resendError } = await supabase.auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: window.location.origin } })
    if (resendError) setError(friendlyAuthError(resendError.message))
    else { setInfo(`>> A new confirmation link is on its way to ${email.trim()}.`); setCanResend(false) }
  }

  async function handleForgot() {
    setError('')
    setInfo('')
    if (!email.trim()) {
      setError('[ ERROR ] Type your email above first, then click "Forgot password?".')
      return
    }
    if (!email.includes('@')) {
      setError('[ ERROR ] Student accounts have no email. Ask your teacher to reset your password.')
      return
    }
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin })
    if (resetError) setError(friendlyAuthError(resetError.message))
    else setInfo(`>> If an account exists for ${email.trim()}, a password reset link is on its way.`)
  }

  return (
    <AuthShell kicker="RETURNING USER" title="LOGIN" subtitle="Sign in to continue your path">
      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Field label="EMAIL OR USERNAME" placeholder="your@email.com, or your student username" type="text" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" />
        <Field label="PASSWORD" placeholder="your password" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" />
        <div style={{ textAlign: 'right', marginTop: '-6px' }}>
          <button type="button" className="cp-link" onClick={handleForgot}>Forgot password?</button>
        </div>
        {error && <Message kind="error">{error}</Message>}
        {info && <Message kind="info">{info}</Message>}
        {canResend && (
          <button type="button" onClick={handleResend} style={secondaryButton}>[ RESEND CONFIRMATION EMAIL ]</button>
        )}
        <button type="submit" disabled={loading} style={primaryButton(loading)}>
          {loading ? 'SCANNING...' : '[ ACCESS_CODEPATH ]'}
        </button>
      </form>
      <GoogleButton onError={setError} />
      <button onClick={() => navigate('/start')} style={secondaryButton}>[ NEW HERE? START WITH EDUBOT ]</button>
      <button onClick={() => navigate('/')} className="cp-link" style={{ alignSelf: 'center' }}>Back to the home page</button>
    </AuthShell>
  )
}
