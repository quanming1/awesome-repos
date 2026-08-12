/** 分类 Tabs（由 meta.json 驱动）+ 搜索框（Mantine TextInput） */
import { memo } from 'react'
import { TextInput } from '@mantine/core'
import type { CategoryMeta } from '../types'

interface TabsProps {
  categories: CategoryMeta[]
  activeKey: string
  onChange: (key: string) => void
}

export const CategoryTabs = memo(function CategoryTabs({
  categories,
  activeKey,
  onChange,
}: TabsProps) {
  return (
    <div className="tabs">
      <button
        className={'tab' + (activeKey === 'all' ? ' active' : '')}
        onClick={() => onChange('all')}
      >
        全部
      </button>
      {categories.map((c) => (
        <button
          key={c.key}
          className={'tab' + (activeKey === c.key ? ' active' : '')}
          onClick={() => onChange(c.key)}
        >
          {c.label}
        </button>
      ))}
    </div>
  )
})

interface SearchProps {
  value: string
  onChange: (v: string) => void
}

export const SearchBox = memo(function SearchBox({ value, onChange }: SearchProps) {
  return (
    <TextInput
      id="search"
      type="search"
      placeholder="搜索名称 / 描述 / 标签…"
      autoComplete="off"
      size="sm"
      value={value}
      onChange={(e) => onChange(e.currentTarget.value)}
      leftSection={<span aria-hidden>🔍</span>}
      aria-label="搜索仓库"
    />
  )
})
