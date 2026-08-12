/** 列表视图：掘金风格列表行 */
import { memo } from 'react'
import type { Repo } from '../../types'
import { displayDesc } from '../../lib/utils'
import { VirtualContainer } from '../VirtualContainer'
import { FavoriteButton } from '../FavoriteButton'

interface RowProps {
  repo: Repo
  active?: boolean
  onToggle?: (repo: Repo) => void
}

function ListRow({ repo, active, onToggle }: RowProps) {
  const href = repo.url || `https://github.com/${repo.name}`
  return (
    <div className="list-row">
      <div className="list-main">
        <a className="list-name" href={href} target="_blank" rel="noopener noreferrer">
          {repo.name}
        </a>
        <p className="list-desc">{displayDesc(repo)}</p>
        <div className="list-tags">
          {(repo.topics ?? []).slice(0, 4).map((t) => (
            <span className="topic" key={t}>
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="list-meta">
        <span className="stars">★ {repo.stars ?? '-'}</span>
        {repo.language ? <span className="lang">{repo.language}</span> : null}
        {repo.updated ? <span className="updated">{repo.updated}</span> : null}
        {onToggle ? (
          <FavoriteButton repo={repo} active={!!active} onToggle={onToggle} />
        ) : null}
      </div>
    </div>
  )
}

interface ViewProps {
  repos: Repo[]
  /** 已收藏集合（未传则不显示收藏按钮） */
  favoriteIds?: Set<string>
  onToggle?: (repo: Repo) => void
}

export const ListView = memo(function ListView({
  repos,
  favoriteIds,
  onToggle,
}: ViewProps) {
  return (
    <VirtualContainer
      items={repos}
      estimateSize={104}
      className="vlist vlist-list"
      getKey={(r) => `l-${r.name}`}
      renderItem={(r) => (
        <ListRow
          repo={r}
          active={favoriteIds?.has(r.name)}
          onToggle={onToggle}
        />
      )}
    />
  )
})
