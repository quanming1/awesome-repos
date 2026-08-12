/** 收藏状态 hook：IndexedDB 数据 + 订阅变更自动刷新，供三视图按钮与收藏视图共用 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Repo } from '../types'
import {
  addFavorite,
  clearFavorites,
  listFavorites,
  removeFavorite,
  subscribeFavorites,
  type Favorite,
} from '../db/db'

export interface FavoritesApi {
  /** 收藏列表（按收藏时间倒序） */
  favorites: Favorite[]
  /** 已收藏仓库名集合（按钮状态查询） */
  ids: Set<string>
  /** IndexedDB 首次读取完成（失败也置位，避免无限骨架屏） */
  ready: boolean
  /** 收藏 / 取消收藏（防重入：快速连点不会走同一分支） */
  toggle: (repo: Repo) => Promise<void>
  /** 取消收藏 */
  remove: (name: string) => Promise<void>
  /** 清空全部收藏 */
  clear: () => Promise<void>
}

export function useFavorites(): FavoritesApi {
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [ready, setReady] = useState(false)
  // 防重入锁：ids 来自异步刷新，连点窗口内两次点击会读到旧 ids 走同一分支
  const pendingRef = useRef(false)

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const list = await listFavorites()
        if (!alive) return
        setFavorites(list)
      } catch {
        // IndexedDB 不可用（隐私模式/配额等）：保持空列表，不阻塞 UI
      } finally {
        if (alive) setReady(true)
      }
    }
    void load()
    const unsub = subscribeFavorites(() => {
      void load()
    })
    return () => {
      alive = false
      unsub()
    }
  }, [])

  const ids = useMemo(() => new Set(favorites.map((f) => f.name)), [favorites])

  const toggle = useCallback(
    async (repo: Repo) => {
      if (pendingRef.current) return
      pendingRef.current = true
      try {
        if (ids.has(repo.name)) {
          await removeFavorite(repo.name)
        } else {
          await addFavorite(repo)
        }
      } finally {
        pendingRef.current = false
      }
    },
    [ids],
  )

  const remove = useCallback(async (name: string) => {
    await removeFavorite(name)
  }, [])

  const clear = useCallback(async () => {
    await clearFavorites()
  }, [])

  return { favorites, ids, ready, toggle, remove, clear }
}
