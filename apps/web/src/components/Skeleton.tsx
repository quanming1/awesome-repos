/** 骨架屏：加载分类数据时占位（Mantine Skeleton） */
import { memo } from 'react'
import { Skeleton as MantineSkeleton } from '@mantine/core'

export const Skeleton = memo(function Skeleton() {
  return (
    <div className="cards" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => (
        <div className="card" key={i}>
          <MantineSkeleton height={16} width="55%" />
          <MantineSkeleton height={12} mt={10} width="90%" />
          <MantineSkeleton height={12} mt={6} width="70%" />
          <MantineSkeleton height={12} mt={6} width="80%" />
          <MantineSkeleton height={12} mt={12} width="40%" />
        </div>
      ))}
    </div>
  )
})
