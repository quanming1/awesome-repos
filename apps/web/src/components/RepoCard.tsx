import { memo } from 'react'
import type { Repo } from '../types'

export const RepoCard = memo(function RepoCard({ repo }: { repo: Repo }) {
  const href = repo.url || `https://github.com/${repo.name}`
  const topics = (repo.topics ?? []).slice(0, 6)
  const lang = repo.language ? <span className="lang">{repo.language}</span> : null

  return (
    <div className="card">
      <a
        className="name"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {repo.name}
      </a>
      <div className="desc">{repo.description || ''}</div>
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
