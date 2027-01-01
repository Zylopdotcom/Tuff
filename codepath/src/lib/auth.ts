// Shared styles and helpers for the signup, login and password reset screens.

export const authFont = "'Share Tech Mono', monospace"

export const primaryButton = (busy: boolean) => ({
  background: 'transparent', border: '1px solid #00fff7', color: '#00fff7', padding: '14px', fontFamily: authFont,
  fontSize: '14px', letterSpacing: '2px', cursor: busy ? 'wait' : 'pointer', opacity: busy ? 0.5 : 1,
})

export const secondaryButton = {
  background: 'transparent', border: '1px solid #7cc4ff', color: '#7cc4ff', padding: '12px', fontFamily: authFont,
  fontSize: '13px', letterSpacing: '2px', cursor: 'pointer',
}

// Turns Supabase's auth errors into plain messages.
export function friendlyAuthError(message: string) {
  if (/failed to fetch|networkerror|load failed/i.test(message)) return "[ ERROR ] Can't reach the server. Check your connection and try again in a minute."
  if (/invalid login credentials/i.test(message)) return '[ ERROR ] Wrong email or password.'
  if (/email not confirmed/i.test(message)) return '[ ERROR ] Please confirm your email first; check your inbox for the link.'
  if (/already registered|already been registered/i.test(message)) return '[ ERROR ] An account with this email already exists. Log in instead.'
  if (/password should be at least/i.test(message)) return `[ ERROR ] ${message}`
  // Supabase's built-in email sender only allows a few emails per hour for the whole project.
  if (/email rate limit/i.test(message)) return '[ ERROR ] Too many sign-up or reset emails were sent recently. Please try again in about an hour.'
  if (/rate limit|too many/i.test(message)) return '[ ERROR ] Too many attempts. Please wait a minute and try again.'
  return `[ ERROR ] ${message}`
}
