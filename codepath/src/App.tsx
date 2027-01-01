import { useEffect } from 'react'
import { Splash } from './components/EduBot'
import Landing from './components/Landing'
import { fetchEarly, lazyPage } from './lib/lazyPage'
import { usePath } from './lib/router'

const AccountApp = lazyPage(() => import('./AccountApp'), <Splash />)
const VerifyCertificate = lazyPage(() => import('./components/VerifyCertificate'), <Splash />)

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
    const timer = setTimeout(() => fetchEarly([AccountApp.load()]), 1200)
    return () => clearTimeout(timer)
  }, [])

  if (path.startsWith('/verify')) return <VerifyCertificate />
  if (path === '/' && !FROM_EMAIL_LINK && !hasSavedLogin()) return <Landing />
  return <AccountApp />
}
