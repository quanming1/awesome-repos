/** FavoriteButton 收藏按钮测试 */
import { describe, expect, it, mock } from 'bun:test'
import { fireEvent, render } from '@testing-library/react'
import { MantineProvider } from '@mantine/core'
import { FavoriteButton } from './FavoriteButton'
import type { Repo } from '../types'

const repo: Repo = {
  name: 'owner/demo',
  url: 'https://github.com/owner/demo',
  stars: 100,
}

function renderFav(ui: React.ReactElement) {
  return render(<MantineProvider>{ui}</MantineProvider>)
}

describe('FavoriteButton', () => {
  it('未收藏：显示 ☆ 收藏，点击触发 onToggle(repo)', () => {
    const onToggle = mock<(r: Repo) => void>(() => {})
    const view = renderFav(
      <FavoriteButton repo={repo} active={false} onToggle={onToggle} />,
    )
    const btn = view.getByRole('button', { name: '收藏 owner/demo' })
    expect(btn.textContent).toContain('☆ 收藏')

    fireEvent.click(btn)
    expect(onToggle).toHaveBeenCalledWith(repo)
  })

  it('已收藏：显示 ★ 已收藏，aria-label 为取消收藏', () => {
    const view = renderFav(
      <FavoriteButton repo={repo} active onToggle={() => {}} />,
    )
    expect(view.getByRole('button', { name: '取消收藏 owner/demo' })).toBeInTheDocument()
    expect(view.getByText('★ 已收藏')).toBeInTheDocument()
  })

  it('点击不冒泡到外层链接', () => {
    const onToggle = mock<(r: Repo) => void>(() => {})
    const outer = mock(() => {})
    const view = renderFav(
      <a href="https://example.com" onClick={outer}>
        <FavoriteButton repo={repo} active={false} onToggle={onToggle} />
      </a>,
    )
    fireEvent.click(view.getByRole('button', { name: '收藏 owner/demo' }))
    expect(onToggle).toHaveBeenCalledWith(repo)
    expect(outer).not.toHaveBeenCalled()
  })
})
