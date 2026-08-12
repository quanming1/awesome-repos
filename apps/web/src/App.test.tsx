import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import App from './App'
import type { Meta } from './types'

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
    note: '开发工具',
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
  beforeEach(() => {
    cleanup() // 清上一个测试的残留 DOM
    stubFetch()
    localStorage.clear()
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

  it('note 优先显示描述', async () => {
    const view = render(<App />)
    expect(await view.findByText('自主 agent 框架')).toBeInTheDocument()
    expect(view.getAllByText('开发工具').length).toBeGreaterThan(0)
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
})
