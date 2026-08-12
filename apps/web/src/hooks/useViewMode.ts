/** 视图模式 hook：card / list / table，localStorage 持久化 */
import { useCallback, useState } from 'react'

export type ViewMode = 'card' | 'list' | 'table'

const STORAGE_KEY = 'rw-view'
const DEFAULT_VIEW: ViewMode = 'card'

function readStored(): ViewMode {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'card' || v === 'list' || v === 'table' ? v : DEFAULT_VIEW
  } catch {
    return DEFAULT_VIEW
  }
}

export function useViewMode() {
  const [view, setView] = useState<ViewMode>(() => readStored())

  const change = useCallback((v: ViewMode) => {
    setView(v)
    try {
      localStorage.setItem(STORAGE_KEY, v)
    } catch {
      /* ignore */
    }
  }, [])

  return { view, change }
}
