/** 骨架屏：加载分类数据时占位 */
import { memo } from 'react'

export const Skeleton = memo(function Skeleton() {
  return (
    <div className="cards" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => (
        <div className="card skeleton-card" key={i}>
          <div className="sk sk-name" />
          <div className="sk sk-line" style={{ width: '90%' }} />
          <div className="sk sk-line" style={{ width: '70%' }} />
          <div className="sk sk-line" style={{ width: '80%' }} />
          <div className="sk sk-meta" />
        </div>
      ))}
    </div>
  )
})
