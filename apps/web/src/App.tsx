import { useEffect, useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Group,
  MantineProvider,
  Modal,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core'
import { fetchAllCategories, fetchCategory, fetchMeta } from './api'
import type { LoadedCategory, Meta, Repo } from './types'
import { useTheme } from './hooks/useTheme'
import { useViewMode } from './hooks/useViewMode'
import { useFavorites } from './hooks/useFavorites'
import { mergeFavorite } from './db/db'
import {
  displayDesc,
  filterAndSort,
  filterRepos,
  formatTime,
  pageCount,
  slicePage,
} from './lib/utils'
import { theme as mantineTheme } from './theme'
import { CategoryTabs, SearchBox } from './components/Controls'
import { Pagination } from './components/Pagination'
import { RepoCard } from './components/RepoCard'
import { Skeleton } from './components/Skeleton'
import { ViewSwitch } from './components/ViewSwitch'
import { VirtualContainer } from './components/VirtualContainer'
import { ListView } from './components/views/ListView'
import { TableView } from './components/views/TableView'

const PAGE_SIZE = 100
const FAV_KEY = 'favorites'

type ViewState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready' }

export default function App() {
  const { theme, toggle } = useTheme()
  const { view, change: changeView } = useViewMode()
  const fav = useFavorites()

  const [meta, setMeta] = useState<Meta | null>(null)
  const [viewState, setViewState] = useState<ViewState>({ status: 'loading' })
  const [loaded, setLoaded] = useState<Record<string, LoadedCategory>>({})
  const [activeKey, setActiveKey] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [clearOpen, setClearOpen] = useState(false)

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
    if (key === FAV_KEY || key === 'all' || loaded[key] || !meta) return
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

  /** 收藏视图数据：快照合并数据源最新字段；fav.favorites 已按收藏时间倒序，保持该顺序（最新收藏在前） */
  const favRepos = useMemo(
    () => fav.favorites.map((f) => mergeFavorite(f, allRepos)),
    [fav.favorites, allRepos],
  )

  /** 收藏视图：只过滤不按 stars 重排（收藏时间序） */
  const favFiltered = useMemo(
    () => filterRepos(favRepos, query),
    [favRepos, query],
  )

  const sourceRepos = useMemo(() => {
    if (activeKey === FAV_KEY) return favRepos
    if (activeKey === 'all') return allRepos
    return loaded[activeKey]?.repos ?? []
  }, [allRepos, favRepos, activeKey, loaded])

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
    [filtered, page],
  )

  useEffect(() => {
    setPage(1)
  }, [activeKey, query])

  const isFavView = activeKey === FAV_KEY
  const isActiveLoading =
    viewState.status !== 'ready' ||
    (activeKey !== 'all' &&
      activeKey !== FAV_KEY &&
      !loaded[activeKey] &&
      meta !== null)

  const renderFavorites = () => {
    if (favFiltered.length === 0) {
      return (
        <Stack align="center" gap="sm" py={70} className="fav-empty">
          <ThemeIcon size={44} variant="light" color="yellow" radius="xl">
            <span style={{ fontSize: 20 }} aria-hidden>
              ☆
            </span>
          </ThemeIcon>
          <Text size="md" fw={600} c="dimmed">
            {fav.favorites.length === 0 ? '还没有收藏任何仓库' : '没有找到匹配的收藏'}
          </Text>
          <Text size="xs" c="dimmed">
            在仓库卡片 / 列表 / 表格中点击 ☆ 收藏，数据仅保存在本浏览器（IndexedDB）
          </Text>
        </Stack>
      )
    }
    return (
      <div className="fav-panel">
        <div className="fav-toolbar">
          <span className="fav-title">
            我的收藏 <b>{fav.favorites.length}</b> 个
          </span>
          <Button size="xs" variant="subtle" color="red" onClick={() => setClearOpen(true)}>
            清空
          </Button>
        </div>
        <div className="fav-list">
          {favFiltered.map((r) => {
            const f = fav.favorites.find((x) => x.name === r.name)
            return (
              <div className="list-row" key={r.name}>
                <div className="list-main">
                  <a
                    className="list-name"
                    href={r.url || `https://github.com/${r.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {r.name}
                  </a>
                  <p className="list-desc">{displayDesc(r)}</p>
                  <div className="list-tags">
                    {(r.topics ?? []).slice(0, 4).map((t) => (
                      <span className="topic" key={t}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="list-meta">
                  <span className="fav-time">
                    收藏于 {f ? formatTime(f.favoritedAt) : '-'}
                  </span>
                  <span className="stars">★ {r.stars ?? '-'}</span>
                  <Button
                    size="compact-xs"
                    variant="light"
                    color="red"
                    onClick={() => void fav.remove(r.name)}
                  >
                    取消收藏
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <MantineProvider theme={mantineTheme} forceColorScheme={theme}>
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
            <br />
            本地收藏 <b>{fav.favorites.length}</b> 个
          </div>

          <div className="sidebar-tools">
            <SearchBox value={query} onChange={setQuery} />

            <div className="nav-section">
              <div className="nav-label">收藏</div>
              <button
                className={'tab fav-tab' + (activeKey === FAV_KEY ? ' active' : '')}
                onClick={() => selectCategory(FAV_KEY)}
              >
                <span>我的收藏</span>
                <Badge size="xs" variant="light" color="yellow" radius="sm">
                  {fav.favorites.length}
                </Badge>
              </button>
            </div>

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
            <Button
              size="xs"
              variant="default"
              leftSection={<span aria-hidden>{theme === 'light' ? '🌙' : '☀️'}</span>}
              onClick={toggle}
              title="切换主题"
            >
              {theme === 'light' ? '暗色' : '亮色'}
            </Button>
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
          ) : isFavView ? (
            fav.ready ? (
              renderFavorites()
            ) : (
              <Skeleton />
            )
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
                  renderItem={(r) => (
                    <RepoCard
                      repo={r}
                      active={fav.ids.has(r.name)}
                      onToggle={fav.toggle}
                    />
                  )}
                />
              )}
              {view === 'list' && (
                <ListView
                  repos={pageRepos}
                  favoriteIds={fav.ids}
                  onToggle={fav.toggle}
                />
              )}
              {view === 'table' && (
                <TableView
                  repos={pageRepos}
                  favoriteIds={fav.ids}
                  onToggle={fav.toggle}
                />
              )}
            </>
          )}
        </main>
      </div>

      <Modal
        opened={clearOpen}
        onClose={() => setClearOpen(false)}
        title="清空收藏"
        centered
      >
        <Text size="sm" c="dimmed">
          确定要清空全部 {fav.favorites.length} 个收藏吗？此操作仅影响本浏览器，且不可撤销。
        </Text>
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={() => setClearOpen(false)}>
            取消
          </Button>
          <Button
            color="red"
            onClick={async () => {
              try {
                await fav.clear()
                setClearOpen(false)
              } catch {
                /* 清空失败保持 Modal 打开，用户可重试 */
              }
            }}
          >
            清空
          </Button>
        </Group>
      </Modal>
    </MantineProvider>
  )
}
