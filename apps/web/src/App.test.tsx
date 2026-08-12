import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import type { Meta } from './types'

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
    note: '开发工具',
    language: 'TS',
    updated: '2026-06-01',
    topics: ['mcp'],
  },
]

function json(data: unknown) {
  return Promise.resolve(
    new Response(JSON.stringify(data), { status: 200 }),
  )
}

function mockFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith('meta.json')) return json(META)
      if (url.includes('ai-agents.json')) {
        return json({ schema: 2, updated_at: '2026-08-12', repos: REPOS_A })
      }
      if (url.includes('dev-tools.json')) {
        return json({ schema: 2, updated_at: '2026-08-12', repos: REPOS_B })
      }
      return Promise.resolve(new Response('', { status: 404 }))
    }),
  )
}

describe('App 冒烟测试', () => {
  beforeEach(() => {
    mockFetch()
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('加载 meta 与数据后渲染仓库卡片', async () => {
    render(<App />)
    expect(await screen.findByText('owner/agent-x')).toBeInTheDocument()
    expect(screen.getByText('owner/agent-y')).toBeInTheDocument()
    expect(screen.getByText('owner/tool-z')).toBeInTheDocument()
    // 统计（文本跨 <b> 标签，查 .stats 元素内容）
    await waitFor(() => {
      const stats = document.querySelector('.stats')
      expect(stats?.textContent).toContain('3 个仓库')
    })
  })

  it('note 优先显示描述', async () => {
    render(<App />)
    expect(await screen.findByText('自主 agent 框架')).toBeInTheDocument()
    // '开发工具' 同时是 tab 标签与 note，用 getAllByText 断言存在
    expect(screen.getAllByText('开发工具').length).toBeGreaterThan(0)
  })

  it('搜索过滤', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('owner/agent-x')
    const input = screen.getByPlaceholderText(/搜索/)
    await user.type(input, 'agent')
    await waitFor(() => {
      expect(screen.getByText('owner/agent-x')).toBeInTheDocument()
      expect(screen.getByText('owner/agent-y')).toBeInTheDocument()
      expect(screen.queryByText('owner/tool-z')).not.toBeInTheDocument()
    })
  })

  it('切换分类 tab', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('owner/agent-x')
    await user.click(screen.getByRole('button', { name: '开发工具' }))
    await waitFor(() => {
      expect(screen.getByText('owner/tool-z')).toBeInTheDocument()
      expect(screen.queryByText('owner/agent-x')).not.toBeInTheDocument()
    })
  })

  it('视图切换：列表 / 表格', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('owner/agent-x')

    await user.click(screen.getByRole('button', { name: /列表/ }))
    expect(screen.getByRole('button', { name: /列表/ })).toHaveClass('active')
    expect(document.querySelector('.list-row')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /表格/ }))
    expect(screen.getByRole('button', { name: /表格/ })).toHaveClass('active')
    expect(document.querySelector('.repo-table')).toBeTruthy()

    // 表格里能看到表头与数据
    expect(screen.getByText('仓库')).toBeInTheDocument()
    expect(screen.getByText('Stars')).toBeInTheDocument()
  })

  it('空结果显示空态', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('owner/agent-x')
    const input = screen.getByPlaceholderText(/搜索/)
    await user.type(input, '不存在的仓库名xyz')
    expect(await screen.findByText('没有找到匹配的仓库')).toBeInTheDocument()
  })
})
