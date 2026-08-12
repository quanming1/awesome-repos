/** 视图切换按钮组：卡片 / 列表 / 表格 */
import { memo } from 'react'
import type { ViewMode } from '../hooks/useViewMode'

interface Props {
  view: ViewMode
  onChange: (v: ViewMode) => void
}

const OPTIONS: { key: ViewMode; label: string; icon: string }[] = [
  { key: 'card', label: '卡片', icon: '▦' },
  { key: 'list', label: '列表', icon: '☰' },
  { key: 'table', label: '表格', icon: '⊞' },
]

export const ViewSwitch = memo(function ViewSwitch({ view, onChange }: Props) {
  return (
    <div className="view-switch" role="group" aria-label="视图切换">
      {OPTIONS.map((o) => (
        <button
          key={o.key}
          className={'view-btn' + (view === o.key ? ' active' : '')}
          title={o.label}
          onClick={() => onChange(o.key)}
        >
          <span className="view-icon">{o.icon}</span>
          {o.label}
        </button>
      ))}
    </div>
  )
})
