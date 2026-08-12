/** 分页控件 */
import { memo } from 'react'
import { pageItems } from '../lib/utils'

interface Props {
  page: number
  pageCount: number
  total: number
  onChange: (page: number) => void
}

export const Pagination = memo(function Pagination({ page, pageCount, total, onChange }: Props) {
  if (pageCount <= 1) return null
  const items = pageItems(page, pageCount)
  return (
    <div className="pagination">
      <span className="page-info">
        共 {total} 条 · {pageCount} 页
      </span>
      <div className="page-btns">
        <button disabled={page <= 1} onClick={() => onChange(page - 1)}>
          ‹
        </button>
        {items.map((it, i) =>
          it === '…' ? (
            <span className="page-ellipsis" key={`e${i}`}>
              …
            </span>
          ) : (
            <button
              key={it}
              className={it === page ? 'active' : ''}
              onClick={() => onChange(it)}
            >
              {it}
            </button>
          ),
        )}
        <button disabled={page >= pageCount} onClick={() => onChange(page + 1)}>
          ›
        </button>
      </div>
    </div>
  )
})
