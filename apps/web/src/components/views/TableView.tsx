/** 表格视图：掘金风格表格 */
import { memo } from 'react'
import type { Repo } from '../../types'
import { displayDesc } from '../../lib/utils'

export const TableView = memo(function TableView({ repos }: { repos: Repo[] }) {
  return (
    <div className="table-wrap">
      <table className="repo-table">
        <thead>
          <tr>
            <th className="col-name">仓库</th>
            <th className="col-desc">描述</th>
            <th className="col-lang">语言</th>
            <th className="col-stars">Stars</th>
            <th className="col-updated">更新</th>
            <th className="col-tags">标签</th>
          </tr>
        </thead>
        <tbody>
          {repos.map((r) => {
            const href = r.url || `https://github.com/${r.name}`
            return (
              <tr key={`t-${r.name}`}>
                <td className="col-name">
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {r.name}
                  </a>
                </td>
                <td className="col-desc" title={displayDesc(r)}>
                  {displayDesc(r)}
                </td>
                <td className="col-lang">{r.language ?? '-'}</td>
                <td className="col-stars">★ {r.stars ?? '-'}</td>
                <td className="col-updated">{r.updated ?? '-'}</td>
                <td className="col-tags">
                  <div className="topics">
                    {(r.topics ?? []).slice(0, 3).map((t) => (
                      <span className="topic" key={t}>
                        {t}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
})
