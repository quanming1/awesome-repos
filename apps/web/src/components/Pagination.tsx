/** 分页控件 */
import { memo } from 'react'

interface Props {
  page: number
  pageCount: number
  total: number
  onChange: (page: number) => void
}

function pageItems(page: number, count: number): (number | '…')[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  const items: (number | '…')[] = [1]
  const start = Math.max(2, page - 1)
  const end = Math.min(count - 1, page + 1)
  if (start > 2) items.push('…')
  for (let i = start; i <= end; i++) items.push(i)
  if (end < count - 1) items.push('…')
  items.push(count)
  return items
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
