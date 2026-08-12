import { describe, expect, it } from 'bun:test'
import { render } from '@testing-library/react'
import { RepoCard } from './RepoCard'
import type { Repo } from '../types'

const repo: Repo = {
  name: 'owner/demo',
  url: 'https://github.com/owner/demo',
  stars: 1234,
  note: '个人描述：解决实际问题',
  description: 'readme 原始英文描述',
  language: 'Go',
  updated: '2026-08-01',
  topics: ['agent', 'cli', 'mcp'],
}

describe('RepoCard', () => {
  it('渲染仓库名与链接', () => {
    const { getByRole } = render(<RepoCard repo={repo} />)
    const link = getByRole('link', { name: 'owner/demo' })
    expect(link).toHaveAttribute('href', 'https://github.com/owner/demo')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('note 优先显示（个人描述而非 readme）', () => {
    const { getByText, queryByText } = render(<RepoCard repo={repo} />)
    expect(getByText('个人描述：解决实际问题')).toBeInTheDocument()
    expect(queryByText('readme 原始英文描述')).not.toBeInTheDocument()
  })

  it('无 note 时回退 description', () => {
    const { note: _note, ...noNote } = repo
    const { getByText } = render(<RepoCard repo={noNote} />)
    expect(getByText('readme 原始英文描述')).toBeInTheDocument()
  })

  it('渲染 stars / 语言 / 更新时间', () => {
    const { getByText } = render(<RepoCard repo={repo} />)
    expect(getByText('★ 1234')).toBeInTheDocument()
    expect(getByText('Go')).toBeInTheDocument()
    expect(getByText('2026-08-01')).toBeInTheDocument()
  })

  it('渲染 topics 标签', () => {
    const { getByText } = render(<RepoCard repo={repo} />)
    expect(getByText('agent')).toBeInTheDocument()
    expect(getByText('cli')).toBeInTheDocument()
    expect(getByText('mcp')).toBeInTheDocument()
  })
})
