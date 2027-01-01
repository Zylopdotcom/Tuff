export type Theme = {
  id: string
  name: string
  bg: string
  bgSecondary: string
  bgTertiary: string
  primary: string
  secondary: string
  border: string
  borderSecondary: string
  font: string
}

export const themes: Record<string, Theme> = {
  hacker: {
    id: 'hacker',
    name: 'HACKER',
    bg: '#050d12',
    bgSecondary: '#071219',
    bgTertiary: '#040b10',
    primary: '#00fff7',
    secondary: '#4af',
    border: '#00fff722',
    borderSecondary: '#00fff744',
    font: "'Share Tech Mono', monospace",
  },
  cyber: {
    id: 'cyber',
    name: 'CYBER',
    bg: '#0d0514',
    bgSecondary: '#130a1e',
    bgTertiary: '#0a0310',
    primary: '#e040fb',
    secondary: '#b39ddb',
    border: '#e040fb22',
    borderSecondary: '#e040fb44',
    font: "'Share Tech Mono', monospace",
  },
  midnight: {
    id: 'midnight',
    name: 'MIDNIGHT',
    bg: '#050a1a',
    bgSecondary: '#0a1428',
    bgTertiary: '#030714',
    primary: '#4d9eff',
    secondary: '#90b8e8',
    border: '#4d9eff22',
    borderSecondary: '#4d9eff44',
    font: "'Share Tech Mono', monospace",
  },
  ghost: {
    id: 'ghost',
    name: 'GHOST',
    bg: '#080808',
    bgSecondary: '#111111',
    bgTertiary: '#050505',
    primary: '#ffffff',
    secondary: '#aaaaaa',
    border: '#ffffff22',
    borderSecondary: '#ffffff44',
    font: "'Share Tech Mono', monospace",
  },
}

const THEME_KEY = 'codepath_theme'

// The theme chosen last time on this device.
export function savedThemeId() {
  try {
    const id = localStorage.getItem(THEME_KEY)
    return id && themes[id] ? id : 'hacker'
  } catch { return 'hacker' }
}

// Publishes the theme as CSS variables (used by index.css) and remembers it on this device.
export function applyTheme(id: string) {
  const t = themes[id] ?? themes.hacker
  const vars: Record<string, string> = {
    '--bg': t.bg, '--bg-2': t.bgSecondary, '--bg-3': t.bgTertiary, '--primary': t.primary, '--secondary': t.secondary,
    '--border': t.border, '--border-2': t.borderSecondary, '--font': t.font,
  }
  for (const [name, value] of Object.entries(vars)) document.documentElement.style.setProperty(name, value)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.bg)
  try { localStorage.setItem(THEME_KEY, t.id) } catch { /* storage unavailable */ }
}
