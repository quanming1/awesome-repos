import { useEffect, useMemo, useState } from 'react'
import { fetchAllCategories, fetchCategory, fetchMeta } from './api'
import type { LoadedCategory, Meta, Repo } from './types'
import { useTheme } from './hooks/useTheme'
import { CategoryTabs, SearchBox } from './components/Controls'
import { Pagination } from './components/Pagination'
import { RepoCard } from './components/RepoCard'
import { Skeleton } from './components/Skeleton'
import { VirtualRepoList } from './components/VirtualRepoList'

const PAGE_SIZE = 100

type ViewState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready' }

export default function App() {
  const { theme, toggle } = useTheme()

  const [meta, setMeta] = useState<Meta | null>(null)
  const [view, setView] = useState<ViewState>({ status: 'loading' })
  const [loaded, setLoaded] = useState<Record<string, LoadedCategory>>({})
  const [activeKey, setActiveKey] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  // 首次加载 meta + 全部数据
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const m = await fetchMeta()
        if (cancelled) return
        setMeta(m)
        const cats = await fetchAllCategories(m)
        if (cancelled) return
        const map: Record<string, LoadedCategory> = {}
        for (const c of cats) map[c.key] = c
        setLoaded(map)
        setView({ status: 'ready' })
      } catch (e) {
        if (!cancelled) setView({ status: 'error', message: String(e) })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // 切换分类：未加载则懒加载该分类（保留已加载的）
  const selectCategory = async (key: string) => {
    setActiveKey(key)
    setPage(1)
    if (key === 'all' || loaded[key] || !meta) return
    try {
      const c = await fetchCategory(meta.categories.find((x) => x.key === key)!)
      setLoaded((prev) => (prev[key] ? prev : { ...prev, [key]: c }))
    } catch {
      /* 忽略：已渲染的列表保留 */
    }
  }

  const allRepos = useMemo(
    () => Object.values(loaded).flatMap((c) => c.repos),
    [loaded],
  )

  // 过滤 + 排序
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list: Repo[]
    if (activeKey === 'all') list = allRepos
    else list = loaded[activeKey]?.repos ?? []
    if (q) {
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          (r.description ?? '').toLowerCase().includes(q) ||
          (r.topics ?? []).some((t) => t.toLowerCase().includes(q)),
      )
    }
    return [...list].sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
  }, [allRepos, activeKey, query, loaded])

  // 分页
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageRepos = useMemo(() => {
    const p = Math.min(page, pageCount)
    return filtered.slice((p - 1) * PAGE_SIZE, p * PAGE_SIZE)
  }, [filtered, page, pageCount])

  // 变更触发回第一页
  useEffect(() => {
    setPage(1)
  }, [activeKey, query])

  const isActiveLoading =
    view.status !== 'ready' ||
    (activeKey !== 'all' && !loaded[activeKey] && meta !== null)

  return (
    <>
      <header>
        <h1>
          Repo Watchlist<span className="dot"> · </span>GitHub 仓库收藏
        </h1>
        <p className="sub">
          本地查到的好仓库 → 写入 <code>data/*.json</code> → push 自动更新
        </p>
        <p className="stats">
          共 <b>{allRepos.length}</b> 个仓库 · <b>{meta?.categories.length ?? 0}</b>{' '}
          个分类 · 数据更新于 <b>{meta?.updated_at ?? '-'}</b>
        </p>
        <div className="controls">
          <SearchBox value={query} onChange={setQuery} />
          {meta && (
            <CategoryTabs
              categories={meta.categories}
              activeKey={activeKey}
              onChange={selectCategory}
            />
          )}
        </div>
        <button className="theme-toggle" onClick={toggle} title="切换主题">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </header>

      <main>
        {view.status === 'error' ? (
          <div className="empty">加载失败：{view.message}</div>
        ) : isActiveLoading ? (
          <Skeleton />
        ) : filtered.length === 0 ? (
          <div className="empty">没有找到匹配的仓库</div>
        ) : filtered.length > PAGE_SIZE ? (
          <>
            <Pagination
              page={page}
              pageCount={pageCount}
              total={filtered.length}
              onChange={setPage}
            />
            <VirtualRepoList repos={pageRepos} />
          </>
        ) : (
          <div className="cards">
            {filtered.map((r) => (
              <RepoCard key={r.name} repo={r} />
            ))}
          </div>
        )}
      </main>

      <footer>
        数据源：
        <a
          href="https://github.com/quanming1/awesome-repos"
          target="_blank"
          rel="noopener noreferrer"
        >
          quanming1/awesome-repos
        </a>
        · 维护方式：编辑 <code>data/&lt;分类&gt;.json</code> 后 <code>git push</code>
      </footer>
    </>
  )
}
