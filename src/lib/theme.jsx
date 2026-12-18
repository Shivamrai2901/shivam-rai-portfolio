import { createContext, useContext, useLayoutEffect, useState } from 'react'
import { THEMES } from './themes'

const ThemeCtx = createContext(null)
// v2: Pearl became the default; a new key lets earlier visitors see it once
const STORAGE_KEY = 'sr-theme-v2'

function initialKey() {
  try {
    const fromUrl = new URLSearchParams(location.search).get('theme')
    if (fromUrl && THEMES[fromUrl]) return fromUrl
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && THEMES[saved]) return saved
  } catch {}
  return 'pearl'
}

export function ThemeProvider({ children }) {
  const [key, setKey] = useState(initialKey)

  useLayoutEffect(() => {
    const t = THEMES[key]
    const root = document.documentElement
    for (const [k, v] of Object.entries(t.vars)) root.style.setProperty(k, v)
    root.dataset.theme = key
    root.dataset.mode = t.light ? 'light' : 'dark'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.vars['--bg'])
    try { localStorage.setItem(STORAGE_KEY, key) } catch {}
  }, [key])

  return <ThemeCtx.Provider value={{ key, theme: THEMES[key], setKey }}>{children}</ThemeCtx.Provider>
}

export const useTheme = () => useContext(ThemeCtx)
