/** db 数据层测试：fake-indexeddb polyfill 由 src/test/setup.ts 全局注入 */
import { beforeEach, describe, expect, it } from 'bun:test'
import {
  addFavorite,
  clearFavorites,
  db,
  isFavorite,
  listFavorites,
  mergeFavorite,
  removeFavorite,
  subscribeFavorites,
} from './db'
import type { Repo } from '../types'

const repo: Repo = {
  name: 'owner/demo',
  url: 'https://github.com/owner/demo',
  stars: 100,
  description: 'readme 摘要',
  note: '个人描述',
  language: 'Go',
  updated: '2026-08-01',
  topics: ['agent', 'cli'],
}

describe('db favorites（IndexedDB）', () => {
  beforeEach(async () => {
    await db.favorites.clear()
  })

  it('addFavorite 写入完整快照（含 topics 拷贝）', async () => {
    await addFavorite(repo)
    const list = await listFavorites()
    expect(list).toHaveLength(1)
    expect(list[0]).toMatchObject({
      name: 'owner/demo',
      url: 'https://github.com/owner/demo',
      stars: 100,
      description: 'readme 摘要',
      note: '个人描述',
      language: 'Go',
      updated: '2026-08-01',
    })
    expect(list[0].topics).toEqual(['agent', 'cli'])
    expect(list[0].favoritedAt).toBeGreaterThan(0)
  })

  it('listFavorites 按收藏时间倒序（判别性：固定时间戳）', async () => {
    // 直接写入固定 favoritedAt，避免 addFavorite 的 Date.now() 同毫秒歧义
    await db.favorites.bulkPut([
      { ...repo, name: 'owner/two', favoritedAt: 100 },
      { ...repo, name: 'owner/demo', favoritedAt: 200 },
    ])
    const list = await listFavorites()
    // 最新收藏（200）在前；若排序失效会按主键/插入序返回
    expect(list.map((f) => f.name)).toEqual(['owner/demo', 'owner/two'])
  })

  it('addFavorite 幂等：重复收藏不产生重复行，且保留原收藏时间', async () => {
    await addFavorite(repo)
    const first = (await db.favorites.get('owner/demo'))!.favoritedAt
    await new Promise((r) => setTimeout(r, 5)) // 保证时间戳不同
    await addFavorite({ ...repo, stars: 200 }) // 模拟数据更新后重新收藏

    const fav = await db.favorites.get('owner/demo')
    expect(fav).toBeDefined()
    expect(fav!.favoritedAt).toBe(first) // 时间不变
    expect(fav!.stars).toBe(200) // 快照刷新为最新
    expect(await listFavorites()).toHaveLength(1)
  })

  it('removeFavorite / clearFavorites 生效', async () => {
    await addFavorite(repo)
    await addFavorite({ ...repo, name: 'owner/two' })

    await removeFavorite('owner/demo')
    expect(await isFavorite('owner/demo')).toBe(false)
    expect(await isFavorite('owner/two')).toBe(true)

    await clearFavorites()
    expect(await listFavorites()).toHaveLength(0)
  })

  it('snapshotOf 防御性拷贝：收藏后修改原 topics 不影响快照', async () => {
    const input: Repo = { ...repo, topics: ['a', 'b'] }
    await addFavorite(input)
    input.topics!.push('c') // 外部篡改原数组

    const fav = await db.favorites.get('owner/demo')
    expect(fav!.topics).toEqual(['a', 'b'])
  })

  it('mergeFavorite：数据源存在时用最新字段（含 topics 跟随数据源）', () => {
    const fav = {
      ...repo,
      stars: 100,
      note: '旧的个人描述',
      topics: ['agent'],
      favoritedAt: 123,
    }
    const current: Repo = { ...repo, stars: 999, note: '最新个人描述', topics: ['mcp'] }
    const merged = mergeFavorite(fav, [current])
    expect(merged.stars).toBe(999)
    expect(merged.note).toBe('最新个人描述')
    expect(merged.topics).toEqual(['mcp'])
    expect(merged).not.toHaveProperty('favoritedAt') // 不带元数据
  })

  it('mergeFavorite：数据源没有时回退快照（topics 一并保留）', () => {
    const fav = {
      ...repo,
      note: '快照描述',
      topics: ['agent', 'cli'],
      favoritedAt: 123,
    }
    const merged = mergeFavorite(fav, [])
    expect(merged).toMatchObject({
      name: 'owner/demo',
      url: 'https://github.com/owner/demo',
      stars: 100,
      note: '快照描述',
    })
    expect(merged.topics).toEqual(['agent', 'cli'])
  })

  it('subscribeFavorites：add/remove/clear 都触发订阅回调，退订后不再触发', async () => {
    const events: string[] = []
    const unsub = subscribeFavorites(() => events.push('change'))

    await addFavorite(repo)
    await clearFavorites() // 清空也应通知订阅者（App 清空收藏依赖此路径）
    expect(events).toEqual(['change', 'change'])

    await removeFavorite('owner/demo') // 空库删除也触发
    expect(events).toEqual(['change', 'change', 'change'])

    unsub()
    await addFavorite(repo)
    expect(events).toEqual(['change', 'change', 'change'])
  })
})
