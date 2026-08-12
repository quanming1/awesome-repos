/** 列表视图：掘金风格列表行 */
import { memo } from 'react'
import type { Repo } from '../../types'
import { displayDesc } from '../../lib/utils'
import { VirtualContainer } from '../VirtualContainer'

function ListRow({ repo }: { repo: Repo }) {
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
      </div>
    </div>
  )
}

export const ListView = memo(function ListView({ repos }: { repos: Repo[] }) {
  return (
    <VirtualContainer
      items={repos}
      estimateSize={104}
      className="vlist vlist-list"
      getKey={(r) => `l-${r.name}`}
      renderItem={(r) => <ListRow repo={r} />}
    />
  )
})
