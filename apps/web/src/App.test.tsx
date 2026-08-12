import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import App from './App'
import type { Meta } from './types'
import { db, listFavorites } from './db/db'
import { clearCache } from './api'

// bun 下 testing-library 的 auto-cleanup 不生效，显式注册（同文件测试间清 DOM）
afterEach(() => cleanup())

const META: Meta = {
  schema: 2,
  updated_at: '2026-08-12',
  categories: [
    { key: 'ai-agents', label: 'AI Agent', files: ['data/ai-agents.json'] },
    { key: 'dev-tools', label: '开发工具', files: ['data/dev-tools.json'] },
  ],
}

const REPOS_A = [
  {
    name: 'owner/agent-x',
    url: 'https://github.com/owner/agent-x',
    stars: 900,
    note: '自主 agent 框架',
    language: 'Go',
    updated: '2026-08-01',
    topics: ['agent'],
  },
  {
    name: 'owner/agent-y',
    url: 'https://github.com/owner/agent-y',
    stars: 500,
    description: 'readme 描述',
    language: 'Rust',
    updated: '2026-07-01',
    topics: ['cli'],
  },
]

const REPOS_B = [
  {
    name: 'owner/tool-z',
    url: 'https://github.com/owner/tool-z',
    stars: 100,
    note: '面向开发者的工具库', // 避免与分类 tab label '开发工具' 歧义
    language: 'TS',
    updated: '2026-06-01',
    topics: ['mcp'],
  },
]

function json(data: unknown) {
  return Promise.resolve(new Response(JSON.stringify(data), { status: 200 }))
}

function stubFetch() {
  globalThis.fetch = mock((input: RequestInfo | URL) => {
    const url = String(input)
    if (url.endsWith('meta.json')) return json(META)
    if (url.includes('ai-agents.json')) {
      return json({ schema: 2, updated_at: '2026-08-12', repos: REPOS_A })
    }
    if (url.includes('dev-tools.json')) {
      return json({ schema: 2, updated_at: '2026-08-12', repos: REPOS_B })
    }
    return Promise.resolve(new Response('', { status: 404 }))
  }) as unknown as typeof fetch
}

const originalFetch = globalThis.fetch

describe('App 冒烟测试', () => {
  beforeEach(async () => {
    cleanup() // 清上一个测试的残留 DOM
    stubFetch()
    clearCache() // api 模块级缓存是跨测试文件共享的（--parallel=1 串行同进程），防止 api.test 的缓存泄漏
    localStorage.clear()
    await db.favorites.clear() // 收藏（IndexedDB）测试隔离
  })

  afterEach(() => {
    globalThis.fetch = originalFetch
  })

  it('加载 meta 与数据后渲染仓库卡片', async () => {
    const view = render(<App />)
    expect(await view.findByText('owner/agent-x')).toBeInTheDocument()
    expect(view.getByText('owner/agent-y')).toBeInTheDocument()
    expect(view.getByText('owner/tool-z')).toBeInTheDocument()
    await waitFor(() => {
      const stats = document.querySelector('.stats')
      expect(stats?.textContent).toContain('3 个仓库')
    })
  })

  it('note 优先显示描述（各分类卡片 + 分类 tab label 均渲染）', async () => {
    const view = render(<App />)
    expect(await view.findByText('自主 agent 框架')).toBeInTheDocument()
    // tool-z 的 note 真实渲染（非仅 tab label 撞文本）
    expect(view.getByText('面向开发者的工具库')).toBeInTheDocument()
    // 分类 tab label 独立存在
    expect(view.getByRole('button', { name: '开发工具' })).toBeInTheDocument()
  })

  it('切换分类 tab', async () => {
    const view = render(<App />)
    await view.findByText('owner/agent-x')
    fireEvent.click(view.getByRole('button', { name: '开发工具' }))
    await waitFor(() => {
      expect(view.getByText('owner/tool-z')).toBeInTheDocument()
      expect(view.queryByText('owner/agent-x')).not.toBeInTheDocument()
    })
  })

  it('视图切换：列表 / 表格', async () => {
    const view = render(<App />)
    await view.findByText('owner/agent-x')

    fireEvent.click(view.getByRole('button', { name: /列表/ }))
    await waitFor(() => expect(document.querySelector('.list-row')).toBeTruthy())

    fireEvent.click(view.getByRole('button', { name: /表格/ }))
    await waitFor(() => expect(document.querySelector('.repo-table')).toBeTruthy())

    expect(view.getByText('仓库')).toBeInTheDocument()
    expect(view.getByText('Stars')).toBeInTheDocument()
  })

  it('收藏流程：收藏 → 我的收藏视图 → 取消收藏 → 空态', async () => {
    const view = render(<App />)
    await view.findByText('owner/agent-x')

    // 卡片视图右上角收藏
    fireEvent.click(view.getByTestId('fav-owner/agent-x'))
    await waitFor(() => expect(view.getByText('★ 已收藏')).toBeInTheDocument())

    // 切到"我的收藏"
    fireEvent.click(view.getByRole('button', { name: /我的收藏/ }))
    await waitFor(() =>
      expect(view.getByText(/收藏于 \d{4}-\d{2}-\d{2}/)).toBeInTheDocument(),
    )
    expect(view.getByText('owner/agent-x')).toBeInTheDocument()

    // 取消收藏 → 空态
    fireEvent.click(view.getByRole('button', { name: '取消收藏' }))
    await waitFor(() =>
      expect(view.getByText('还没有收藏任何仓库')).toBeInTheDocument(),
    )
  })

  it('清空收藏：Modal 确认后清空', async () => {
    const view = render(<App />)
    await view.findByText('owner/agent-x')
    fireEvent.click(view.getByTestId('fav-owner/agent-x'))
    await waitFor(() => expect(view.getByText('★ 已收藏')).toBeInTheDocument())

    fireEvent.click(view.getByRole('button', { name: /我的收藏/ }))
    await waitFor(() => expect(view.getByText(/收藏于/)).toBeInTheDocument())

    fireEvent.click(view.getByRole('button', { name: '清空' }))
    await waitFor(() =>
      expect(view.getByText(/确定要清空全部 1 个收藏/)).toBeInTheDocument(),
    )

    // Modal 确认按钮：明确选择 Modal 内的（避免依赖 DOM/portal 顺序）
    const btns = view.getAllByRole('button', { name: '清空' })
    const modalConfirm = btns.find((b) => b.closest('.mantine-Modal-root'))
    fireEvent.click(modalConfirm ?? btns.at(-1)!)
    await waitFor(() =>
      expect(view.getByText('还没有收藏任何仓库')).toBeInTheDocument(),
    )
  })

  it('三视图收藏按钮联动：列表/表格显示已收藏态', async () => {
    const view = render(<App />)
    await view.findByText('owner/agent-x')
    fireEvent.click(view.getByTestId('fav-owner/agent-x'))
    await waitFor(() => expect(view.getByText('★ 已收藏')).toBeInTheDocument())

    // 切列表视图：按钮变"取消收藏"
    fireEvent.click(view.getByRole('button', { name: /列表/ }))
    await waitFor(() =>
      expect(
        view.getByRole('button', { name: '取消收藏 owner/agent-x' }),
      ).toBeInTheDocument(),
    )

    // 切表格视图：同样已收藏态
    fireEvent.click(view.getByRole('button', { name: /表格/ }))
    await waitFor(() =>
      expect(
        view.getByRole('button', { name: '取消收藏 owner/agent-x' }),
      ).toBeInTheDocument(),
    )
  })

  it('统计数字随收藏变化（侧边栏 + 收藏视图工具栏）', async () => {
    const view = render(<App />)
    await view.findByText('owner/agent-x')
    fireEvent.click(view.getByTestId('fav-owner/agent-x'))
    await waitFor(() => {
      const stats = document.querySelector('.stats')
      expect(stats?.textContent).toContain('本地收藏 1 个')
    })

    fireEvent.click(view.getByRole('button', { name: /我的收藏/ }))
    await waitFor(() => {
      const title = document.querySelector('.fav-title')
      expect(title?.textContent).toContain('我的收藏 1 个')
    })
  })

  it('清空 Modal 取消按钮保留收藏', async () => {
    const view = render(<App />)
    await view.findByText('owner/agent-x')
    fireEvent.click(view.getByTestId('fav-owner/agent-x'))
    await waitFor(() => expect(view.getByText('★ 已收藏')).toBeInTheDocument())
    fireEvent.click(view.getByRole('button', { name: /我的收藏/ }))
    await waitFor(() => expect(view.getByText(/收藏于/)).toBeInTheDocument())

    fireEvent.click(view.getByRole('button', { name: '清空' }))
    await waitFor(() =>
      expect(view.getByText(/确定要清空全部 1 个收藏/)).toBeInTheDocument(),
    )
    fireEvent.click(view.getByRole('button', { name: '取消' }))

    // 核心行为：取消不清空收藏（db 断言；不依赖 jsdom 下 Modal 关闭动画完成）
    await waitFor(async () => {
      expect(await listFavorites()).toHaveLength(1)
    })
    expect(view.getByText('owner/agent-x')).toBeInTheDocument()
  })

  it('数据加载失败显示错误态', async () => {
    globalThis.fetch = mock(() =>
      Promise.resolve(new Response('', { status: 500 })),
    ) as unknown as typeof fetch
    const view = render(<App />)
    await waitFor(() => expect(view.getByText(/加载失败/)).toBeInTheDocument())
  })
})
