import { useState, type ReactNode } from 'react'
import { applyTheme, savedThemeId, themes } from './themes'
import { ThemeContext } from './useTheme'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setId] = useState(savedThemeId)
  const setThemeId = (id: string) => { applyTheme(id); setId(id) }
  return <ThemeContext.Provider value={{ theme: themes[themeId], themeId, setThemeId }}>{children}</ThemeContext.Provider>
}
