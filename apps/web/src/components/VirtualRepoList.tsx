/** 虚拟列表：用 @tanstack/react-virtual 渲染可视区卡片 */
import { memo, useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { Repo } from '../types'
import { RepoCard } from './RepoCard'

interface Props {
  repos: Repo[]
  overscan?: number
}

export const VirtualRepoList = memo(function VirtualRepoList({ repos, overscan = 8 }: Props) {
  const parentRef = useRef<HTMLDivElement>(null)
  const virtualizer = useVirtualizer({
    count: repos.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 170,
    overscan,
  })

  return (
    <div ref={parentRef} className="vlist">
      <div
        className="vlist-inner"
        style={{ height: virtualizer.getTotalSize(), position: 'relative' }}
      >
        {virtualizer.getVirtualItems().map((item) => (
          <div
            key={item.key}
            className="vlist-item"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${item.start}px)`,
            }}
          >
            <RepoCard repo={repos[item.index]} />
          </div>
        ))}
      </div>
    </div>
  )
})
