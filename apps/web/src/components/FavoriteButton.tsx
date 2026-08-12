/** 收藏按钮：☆ 收藏 / ★ 已收藏（Mantine Button + Tooltip），三视图共用 */
import { memo } from 'react'
import { Button, Tooltip } from '@mantine/core'
import type { Repo } from '../types'

interface Props {
  repo: Repo
  active: boolean
  onToggle: (repo: Repo) => void
}

export const FavoriteButton = memo(function FavoriteButton({
  repo,
  active,
  onToggle,
}: Props) {
  return (
    <Tooltip
      label={active ? '取消收藏（仅存于本浏览器）' : '收藏到本地（IndexedDB）'}
      position="top"
      withArrow
    >
      <Button
        size="compact-xs"
        variant={active ? 'filled' : 'default'}
        color={active ? 'yellow' : 'gray'}
        aria-label={active ? `取消收藏 ${repo.name}` : `收藏 ${repo.name}`}
        data-testid={`fav-${repo.name}`}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onToggle(repo)
        }}
      >
        {active ? '★ 已收藏' : '☆ 收藏'}
      </Button>
    </Tooltip>
  )
})
