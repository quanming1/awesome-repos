/**
 * 本地收藏数据层：IndexedDB（Dexie）持久化仓库收藏。
 *
 * 设计：
 * - 表 favorites：主键 name（仓库名，JSON 协议全局唯一），存收藏时刻的快照字段 + favoritedAt。
 * - 收藏是浏览器本地的（跨设备不同步、不写回 GitHub JSON）。
 * - 展示时用 mergeFavorite() 合并数据源最新字段（stars/note/updated 等可能已变化），
 *   数据源里已不存在的仓库则回退快照。
 * - 变更通过 subscribeFavorites() 订阅，React hook 用它同步 UI。
 */
import Dexie, { type Table } from 'dexie'
import type { Repo } from '../types'

export interface Favorite {
  name: string
  url: string
  stars?: number
  /** readme 摘要（快照） */
  description?: string
  /** 个人描述（快照） */
  note?: string
  language?: string
  updated?: string
  topics?: string[]
  /** 收藏时间（epoch ms，列表按此倒序） */
  favoritedAt: number
}

class RepoDB extends Dexie {
  favorites!: Table<Favorite, string>

  constructor() {
    super('awesome-repos')
    this.version(1).stores({
      favorites: 'name, favoritedAt',
    })
  }
}

export const db = new RepoDB()

function snapshotOf(repo: Repo): Favorite {
  return {
    name: repo.name,
    url: repo.url,
    stars: repo.stars,
    description: repo.description,
    note: repo.note,
    language: repo.language,
    updated: repo.updated,
    topics: repo.topics ? [...repo.topics] : undefined,
    favoritedAt: Date.now(),
  }
}

/** 收藏仓库（幂等：已收藏则刷新快照、保留原收藏时间；get→put 在同一事务内，并发安全） */
export async function addFavorite(repo: Repo): Promise<void> {
  await db.transaction('rw', db.favorites, async () => {
    const existing = await db.favorites.get(repo.name)
    const fav = snapshotOf(repo)
    if (existing) fav.favoritedAt = existing.favoritedAt
    await db.favorites.put(fav)
  })
  notify()
}

/** 取消收藏 */
export async function removeFavorite(name: string): Promise<void> {
  await db.favorites.delete(name)
  notify()
}

/** 清空全部收藏 */
export async function clearFavorites(): Promise<void> {
  await db.favorites.clear()
  notify()
}

/** 收藏列表：按收藏时间倒序（最新在前） */
export async function listFavorites(): Promise<Favorite[]> {
  return db.favorites.orderBy('favoritedAt').reverse().toArray()
}

/** 是否已收藏 */
export async function isFavorite(name: string): Promise<boolean> {
  return (await db.favorites.get(name)) !== undefined
}

/**
 * 合并：数据源里存在该仓库 → 用最新数据（收藏按钮只在本地记录"收藏了这个仓库"，
 * 展示内容始终跟随数据源）；数据源没有 → 回退收藏时刻的快照。
 */
export function mergeFavorite(fav: Favorite, allRepos: Repo[]): Repo {
  const current = allRepos.find((r) => r.name === fav.name)
  if (!current) {
    return {
      name: fav.name,
      url: fav.url,
      stars: fav.stars,
      description: fav.description,
      note: fav.note,
      language: fav.language,
      updated: fav.updated,
      topics: fav.topics ? [...fav.topics] : undefined,
    }
  }
  return { ...current }
}

// ---- 变更订阅（React hook 用它同步 UI，避免轮询） ----
type Listener = () => void
const listeners = new Set<Listener>()

function notify() {
  for (const l of listeners) l()
}

/** 订阅收藏变更，返回取消订阅函数 */
export function subscribeFavorites(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
