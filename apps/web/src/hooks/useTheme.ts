/** 主题 hook：默认亮色，localStorage 持久化，切换时更新 <html data-theme> */
import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'rw-theme'
const DEFAULT_THEME: Theme = 'light'

function readStored(): Theme {
  try {
    const t = localStorage.getItem(STORAGE_KEY)
    return t === 'dark' || t === 'light' ? t : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => readStored())

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  const toggle = useCallback(() => {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'))
  }, [])

  return { theme, toggle }
}
