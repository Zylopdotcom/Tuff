import { createContext, useContext } from 'react'
import { type Theme, themes } from './themes'

type ThemeContextType = { theme: Theme; themeId: string; setThemeId: (id: string) => void }

export const ThemeContext = createContext<ThemeContextType>({ theme: themes.hacker, themeId: 'hacker', setThemeId: () => {} })

export const useTheme = () => useContext(ThemeContext)
