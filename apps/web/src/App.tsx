import { useEffect, useMemo, useState } from 'react'
import { fetchAllCategories, fetchCategory, fetchMeta } from './api'
import type { LoadedCategory, Meta, Repo } from './types'
import { useTheme } from './hooks/useTheme'
import { useViewMode } from './hooks/useViewMode'
import { filterAndSort, pageCount, slicePage } from './lib/utils'
import { CategoryTabs, SearchBox } from './components/Controls'
import { Pagination } from './components/Pagination'
import { RepoCard } from './components/RepoCard'
import { Skeleton } from './components/Skeleton'
import { ViewSwitch } from './components/ViewSwitch'
import { VirtualContainer } from './components/VirtualContainer'
import { ListView } from './components/views/ListView'
import { TableView } from './components/views/TableView'

const PAGE_SIZE = 100

type ViewState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready' }

export default function App() {
  const { theme, toggle } = useTheme()
  const { view, change: changeView } = useViewMode()

  const [meta, setMeta] = useState<Meta | null>(null)
  const [viewState, setViewState] = useState<ViewState>({ status: 'loading' })
  const [loaded, setLoaded] = useState<Record<string, LoadedCategory>>({})
  const [activeKey, setActiveKey] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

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
        setViewState({ status: 'ready' })
      } catch (e) {
        if (!cancelled) setViewState({ status: 'error', message: String(e) })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const selectCategory = async (key: string) => {
    setActiveKey(key)
    setPage(1)
    if (key === 'all' || loaded[key] || !meta) return
    try {
      const c = await fetchCategory(meta.categories.find((x) => x.key === key)!)
      setLoaded((prev) => (prev[key] ? prev : { ...prev, [key]: c }))
    } catch {
      /* 保留已渲染列表 */
    }
  }

  const allRepos = useMemo(
    () => Object.values(loaded).flatMap((c) => c.repos),
    [loaded],
  )

  const sourceRepos = useMemo(() => {
    if (activeKey === 'all') return allRepos
    return loaded[activeKey]?.repos ?? []
  }, [allRepos, activeKey, loaded])

  const filtered = useMemo(
    () => filterAndSort(sourceRepos, query),
    [sourceRepos, query],
  )

  const totalPages = useMemo(
    () => pageCount(filtered.length, PAGE_SIZE),
    [filtered.length],
  )
  const pageRepos = useMemo(
    () => slicePage(filtered, page, PAGE_SIZE),
    [filtered, page, PAGE_SIZE],
  )

  useEffect(() => {
    setPage(1)
  }, [activeKey, query])

  const isActiveLoading =
    viewState.status !== 'ready' ||
    (activeKey !== 'all' && !loaded[activeKey] && meta !== null)

  return (
    <div className="layout">
      {/* ===== 左侧边栏 ===== */}
      <aside className="sidebar">
        <div className="brand">
          <h1 className="brand-title">Repo Watchlist</h1>
          <p className="brand-sub">GitHub 仓库收藏板</p>
        </div>

        <div className="stats">
          共 <b>{allRepos.length}</b> 个仓库 · <b>{meta?.categories.length ?? 0}</b> 个分类
          <br />
          数据更新于 <b>{meta?.updated_at ?? '-'}</b>
        </div>

        <div className="sidebar-tools">
          <SearchBox value={query} onChange={setQuery} />

          {meta && (
            <div className="nav-section">
              <div className="nav-label">分类</div>
              <CategoryTabs
                categories={meta.categories}
                activeKey={activeKey}
                onChange={selectCategory}
              />
            </div>
          )}

          <div className="nav-section">
            <div className="nav-label">视图</div>
            <ViewSwitch view={view} onChange={changeView} />
          </div>
        </div>

        <div className="sidebar-footer">
          <button className="theme-toggle" onClick={toggle} title="切换主题">
            {theme === 'light' ? '🌙 暗色' : '☀️ 亮色'}
          </button>
          <a
            href="https://github.com/quanming1/awesome-repos"
            target="_blank"
            rel="noopener noreferrer"
            className="source-link"
          >
            数据源 ↗
          </a>
        </div>
      </aside>

      {/* ===== 右侧内容区 ===== */}
      <main className="content">
        {viewState.status === 'error' ? (
          <div className="empty">加载失败：{viewState.message}</div>
        ) : isActiveLoading ? (
          <Skeleton />
        ) : filtered.length === 0 ? (
          <div className="empty">没有找到匹配的仓库</div>
        ) : (
          <>
            <Pagination
              page={page}
              pageCount={totalPages}
              total={filtered.length}
              onChange={setPage}
            />
            {view === 'card' && (
              <VirtualContainer
                items={pageRepos}
                estimateSize={170}
                className="vlist"
                getKey={(r: Repo) => `c-${r.name}`}
                renderItem={(r) => <RepoCard repo={r} />}
              />
            )}
            {view === 'list' && <ListView repos={pageRepos} />}
            {view === 'table' && <TableView repos={pageRepos} />}
          </>
        )}
      </main>
    </div>
  )
}
