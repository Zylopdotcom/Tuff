import { lazy, Suspense, useEffect } from 'react'
import Landing from './components/Landing'
import { usePath } from './lib/router'

const loadAccountApp = () => import('./AccountApp')
const AccountApp = lazy(loadAccountApp)
const VerifyCertificate = lazy(() => import('./components/VerifyCertificate'))

// Whether this browser has a saved login (Supabase keeps it under this name).
function hasSavedLogin() {
  try { return Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k)) } catch { return true }
}
// Links from confirmation and reset emails come back with a result in the address.
const FROM_EMAIL_LINK = /(access_token|error|error_code|code)=/.test(window.location.hash + window.location.search)

export default function App() {
  const path = usePath()

  // Visitors get the landing page without waiting for the account code; it loads in the background.
  useEffect(() => {
    const timer = setTimeout(loadAccountApp, 1200)
    return () => clearTimeout(timer)
  }, [])

  const splash = <div className="cp-splash">&gt;&gt; LOADING CODEPATH...</div>
  if (path.startsWith('/verify')) return <Suspense fallback={splash}><VerifyCertificate /></Suspense>
  if (path === '/' && !FROM_EMAIL_LINK && !hasSavedLogin()) return <Landing />
  return <Suspense fallback={splash}><AccountApp /></Suspense>
}
