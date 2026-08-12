/** 纯工具函数：过滤 / 排序 / 分页（与 React 无关，便于单测） */
import type { Repo } from '../types'

/** 按关键词过滤（名称 / 描述 / note / 标签） */
export function filterRepos(repos: Repo[], query: string): Repo[] {
  const q = query.trim().toLowerCase()
  if (!q) return repos
  return repos.filter(
    (r) =>
      r.name.toLowerCase().includes(q) ||
      (r.description ?? '').toLowerCase().includes(q) ||
      (r.note ?? '').toLowerCase().includes(q) ||
      (r.topics ?? []).some((t) => t.toLowerCase().includes(q)),
  )
}

/** 按 stars 降序排序（稳定） */
export function sortRepos(repos: Repo[]): Repo[] {
  return [...repos].sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
}

/** 过滤 + 排序 */
export function filterAndSort(repos: Repo[], query: string): Repo[] {
  return sortRepos(filterRepos(repos, query))
}

/** 计算总页数（至少 1） */
export function pageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize))
}

/** 截取当前页数据 */
export function slicePage<T>(items: T[], page: number, pageSize: number): T[] {
  const p = Math.min(page, pageCount(items.length, pageSize))
  return items.slice((p - 1) * pageSize, p * pageSize)
}

/**
 * 生成分页页码（含省略号）：[1, …, 4, 5, 6, …, 12]
 * 边界页（1/2 或末两页）窗口自动扩到 3 个。
 */
export function pageItems(page: number, count: number): (number | '…')[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  let start: number
  let end: number
  if (page <= 2) {
    start = 2
    end = Math.min(count - 1, 3)
  } else if (page >= count - 1) {
    start = Math.max(2, count - 2)
    end = count - 1
  } else {
    start = page - 1
    end = page + 1
  }
  const items: (number | '…')[] = [1]
  if (start > 2) items.push('…')
  for (let i = start; i <= end; i++) items.push(i)
  if (end < count - 1) items.push('…')
  items.push(count)
  return items
}

/** 仓库展示描述：note（个人描述）优先，回退 description（readme 摘要） */
export function displayDesc(repo: Repo): string {
  return (repo.note ?? '').trim() || (repo.description ?? '').trim()
}

/** 格式化时间戳为本地时间 'YYYY-MM-DD HH:mm'（收藏时间展示） */
export function formatTime(ts: number): string {
  const d = new Date(ts)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}
