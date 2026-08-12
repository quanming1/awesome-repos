import { memo } from 'react'
import type { Repo } from '../types'
import { displayDesc } from '../lib/utils'
import { FavoriteButton } from './FavoriteButton'

interface Props {
  repo: Repo
  /** 已收藏（按钮高亮态） */
  active?: boolean
  /** 传入后显示收藏按钮 */
  onToggle?: (repo: Repo) => void
}

export const RepoCard = memo(function RepoCard({ repo, active, onToggle }: Props) {
  const href = repo.url || `https://github.com/${repo.name}`
  const topics = (repo.topics ?? []).slice(0, 6)
  const lang = repo.language ? <span className="lang">{repo.language}</span> : null

  return (
    <div className="card">
      <div className="card-head">
        <a className="name" href={href} target="_blank" rel="noopener noreferrer">
          {repo.name}
        </a>
        {onToggle ? (
          <FavoriteButton repo={repo} active={!!active} onToggle={onToggle} />
        ) : null}
      </div>
      <div className="desc">{displayDesc(repo)}</div>
      <div className="meta">
        <span className="stars">★ {repo.stars ?? '-'}</span>
        {lang}
        {repo.updated ? <span className="updated">{repo.updated}</span> : null}
      </div>
      {topics.length > 0 && (
        <div className="topics">
          {topics.map((t) => (
            <span className="topic" key={t}>
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  )
})
