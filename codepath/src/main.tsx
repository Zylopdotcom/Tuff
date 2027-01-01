import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import { ThemeProvider } from './lib/ThemeContext'
import { fetchingEarly } from './lib/lazyPage'
import { applyMotion } from './lib/motion'
import { applyTheme, savedThemeId } from './lib/themes'

applyTheme(savedThemeId()) // before the first paint, so the colors never flash
applyMotion()

// After a new version is published, a page opened before it can ask for files that no longer exist.
// Reloading once gets the new version.
window.addEventListener('vite:preloadError', event => {
  const last = Number(sessionStorage.getItem('codepath_reloaded') ?? 0)
  if (fetchingEarly() || !navigator.onLine || Date.now() - last < 30_000) return
  sessionStorage.setItem('codepath_reloaded', String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </ThemeProvider>
  </StrictMode>,
)
