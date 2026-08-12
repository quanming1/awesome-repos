import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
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
    render(<RepoCard repo={repo} />)
    const link = screen.getByRole('link', { name: 'owner/demo' })
    expect(link).toHaveAttribute('href', 'https://github.com/owner/demo')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('note 优先显示（个人描述而非 readme）', () => {
    render(<RepoCard repo={repo} />)
    expect(screen.getByText('个人描述：解决实际问题')).toBeInTheDocument()
    expect(screen.queryByText('readme 原始英文描述')).not.toBeInTheDocument()
  })

  it('无 note 时回退 description', () => {
    const { note: _note, ...noNote } = repo
    render(<RepoCard repo={noNote} />)
    expect(screen.getByText('readme 原始英文描述')).toBeInTheDocument()
  })

  it('渲染 stars / 语言 / 更新时间', () => {
    render(<RepoCard repo={repo} />)
    expect(screen.getByText('★ 1234')).toBeInTheDocument()
    expect(screen.getByText('Go')).toBeInTheDocument()
    expect(screen.getByText('2026-08-01')).toBeInTheDocument()
  })

  it('渲染 topics 标签', () => {
    render(<RepoCard repo={repo} />)
    expect(screen.getByText('agent')).toBeInTheDocument()
    expect(screen.getByText('cli')).toBeInTheDocument()
    expect(screen.getByText('mcp')).toBeInTheDocument()
  })
})
