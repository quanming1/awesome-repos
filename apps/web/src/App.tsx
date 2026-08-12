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
        setViewState({ status: 'ready' })
      } catch (e) {
        if (!cancelled) setViewState({ status: 'error', message: String(e) })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // 切换分类：未加载则懒加载（保留已加载的）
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

  // 过滤 + 排序（纯函数，可单测）
  const filtered = useMemo(
    () => filterAndSort(sourceRepos, query),
    [sourceRepos, query],
  )

  // 分页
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
          <ViewSwitch view={view} onChange={changeView} />
        </div>
        <button className="theme-toggle" onClick={toggle} title="切换主题">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </header>

      <main>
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
