/** 通用虚拟容器：接受 renderItem，用于卡片/列表等大列表视图 */
import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { ReactNode } from 'react'

interface Props<T> {
  items: T[]
  renderItem: (item: T) => ReactNode
  estimateSize?: number
  overscan?: number
  className?: string
  getKey: (item: T) => string
}

export function VirtualContainer<T>({
  items,
  renderItem,
  estimateSize = 170,
  overscan = 8,
  className = 'vlist',
  getKey,
}: Props<T>) {
  const parentRef = useRef<HTMLDivElement>(null)
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan,
  })

  return (
    <div ref={parentRef} className={className}>
      <div
        className="vlist-inner"
        style={{ height: virtualizer.getTotalSize(), position: 'relative' }}
      >
        {virtualizer.getVirtualItems().map((item) => (
          <div
            key={getKey(items[item.index])}
            className="vlist-item"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${item.start}px)`,
            }}
          >
            {renderItem(items[item.index])}
          </div>
        ))}
      </div>
    </div>
  )
}
