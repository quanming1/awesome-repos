/** 数据加载层：meta 索引 → 分类懒加载 → 分片合并 → 内存缓存 */
import type { CategoryFile, CategoryMeta, LoadedCategory, Meta } from './types'

const BASE = 'data'

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path)
  if (!res.ok) throw new Error(`加载 ${path} 失败: HTTP ${res.status}`)
  return res.json() as Promise<T>
}

let metaCache: Promise<Meta> | null = null
const categoryCache = new Map<string, Promise<LoadedCategory>>()

/** 加载仓库级 meta（分类索引 + 统计），只请求一次 */
export function fetchMeta(): Promise<Meta> {
  metaCache ??= getJson<Meta>(`${BASE}/meta.json`)
  return metaCache
}

/** 加载单个分类：按 files 顺序拉取所有分片并合并（按 name 去重） */
export function fetchCategory(meta: CategoryMeta): Promise<LoadedCategory> {
  let p = categoryCache.get(meta.key)
  if (!p) {
    p = (async () => {
      const parts = await Promise.all(
        meta.files.map((f) => getJson<CategoryFile>(f)),
      )
      const seen = new Set<string>()
      const repos = parts.flatMap((part) =>
        part.repos.filter((r) => {
          if (!r?.name || seen.has(r.name)) return false
          seen.add(r.name)
          return true
        }),
      )
      const updatedAt = parts.map((p2) => p2.updated_at).sort().pop() ?? ''
      return { key: meta.key, label: meta.label, repos, updatedAt }
    })()
    categoryCache.set(meta.key, p)
  }
  return p
}

/** 加载全部分类（"全部"视图），并行拉取 */
export async function fetchAllCategories(meta: Meta): Promise<LoadedCategory[]> {
  return Promise.all(meta.categories.map((c) => fetchCategory(c)))
}

/** 清除缓存（测试/调试用） */
export function clearCache() {
  categoryCache.clear()
}
