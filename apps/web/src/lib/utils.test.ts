import { describe, expect, it } from 'bun:test'
import {
  displayDesc,
  filterAndSort,
  formatTime,
  pageCount,
  pageItems,
  slicePage,
} from './utils'
import type { Repo } from '../types'

const repos: Repo[] = [
  { name: 'a/foo', url: 'https://github.com/a/foo', stars: 50, note: '笔记 A', topics: ['agent'] },
  { name: 'b/bar', url: 'https://github.com/b/bar', stars: 200, description: 'readme 描述 B', topics: ['devops'] },
  { name: 'c/baz', url: 'https://github.com/c/baz', stars: 10, note: '说明 C', topics: ['agent', 'mcp'] },
]

describe('filterAndSort', () => {
  it('空关键词返回全部', () => {
    expect(filterAndSort(repos, '')).toHaveLength(3)
  })

  it('按名称过滤', () => {
    expect(filterAndSort(repos, 'foo').map((r) => r.name)).toEqual(['a/foo'])
  })

  it('按 note 过滤', () => {
    expect(filterAndSort(repos, '笔记').map((r) => r.name)).toEqual(['a/foo'])
  })

  it('按 description 过滤', () => {
    expect(filterAndSort(repos, 'readme').map((r) => r.name)).toEqual(['b/bar'])
  })

  it('按 topics 过滤', () => {
    expect(filterAndSort(repos, 'mcp').map((r) => r.name)).toEqual(['c/baz'])
  })

  it('无匹配返回空', () => {
    expect(filterAndSort(repos, 'zzz')).toHaveLength(0)
  })

  it('按 stars 降序排序', () => {
    expect(filterAndSort(repos, '').map((r) => r.stars)).toEqual([200, 50, 10])
  })

  it('排序不修改原数组', () => {
    const before = repos.map((r) => r.name)
    filterAndSort(repos, '')
    expect(repos.map((r) => r.name)).toEqual(before)
  })
})

describe('pageCount / slicePage', () => {
  it('pageCount 至少为 1', () => {
    expect(pageCount(0, 100)).toBe(1)
    expect(pageCount(100, 100)).toBe(1)
    expect(pageCount(101, 100)).toBe(2)
    expect(pageCount(250, 100)).toBe(3)
  })

  it('slicePage 截取当前页', () => {
    const items = Array.from({ length: 250 }, (_, i) => i)
    expect(slicePage(items, 1, 100)).toHaveLength(100)
    expect(slicePage(items, 2, 100)[0]).toBe(100)
    expect(slicePage(items, 3, 100)).toHaveLength(50)
  })

  it('slicePage 页码越界时钳位', () => {
    const items = Array.from({ length: 50 }, (_, i) => i)
    expect(slicePage(items, 99, 100)[0]).toBe(0)
  })
})

describe('pageItems', () => {
  it('页数 <= 7 时全部列出', () => {
    expect(pageItems(1, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('页数多时含省略号', () => {
    expect(pageItems(1, 12)).toEqual([1, 2, 3, '…', 12])
    expect(pageItems(6, 12)).toEqual([1, '…', 5, 6, 7, '…', 12])
    expect(pageItems(12, 12)).toEqual([1, '…', 10, 11, 12])
  })
})

describe('displayDesc', () => {
  it('note 优先于 description', () => {
    expect(displayDesc(repos[0])).toBe('笔记 A')
  })

  it('无 note 时回退 description', () => {
    expect(displayDesc(repos[1])).toBe('readme 描述 B')
  })

  it('都没有返回空串', () => {
    expect(displayDesc({ name: 'x/y', url: 'u' })).toBe('')
  })
})

describe('formatTime', () => {
  it('格式化为 YYYY-MM-DD HH:mm', () => {
    const d = new Date(2026, 7, 12, 9, 5) // 本地时区 2026-08-12 09:05
    expect(formatTime(d.getTime())).toBe('2026-08-12 09:05')
  })

  it('月/日/时分个位数补零', () => {
    const d = new Date(2026, 0, 3, 8, 7)
    expect(formatTime(d.getTime())).toBe('2026-01-03 08:07')
  })
})
