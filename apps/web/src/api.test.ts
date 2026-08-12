import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearCache, fetchAllCategories, fetchCategory, fetchMeta } from './api'
import type { Meta } from './types'

const META: Meta = {
  schema: 2,
  updated_at: '2026-08-12',
  categories: [
    {
      key: 'cat-a',
      label: '分类A',
      files: ['data/cat-a/1.json', 'data/cat-a/2.json'],
    },
    {
      key: 'cat-b',
      label: '分类B',
      files: ['data/cat-b.json'],
    },
  ],
}

describe('api 数据层', () => {
  beforeEach(() => {
    clearCache()
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('fetchMeta 只请求一次（缓存）', async () => {
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(META), { status: 200 }),
    )
    const a = await fetchMeta()
    const b = await fetchMeta()
    expect(a).toEqual(META)
    expect(b).toEqual(META)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('fetchCategory 合并分片并按 name 去重', async () => {
    const fetchMock = vi.mocked(fetch)
    fetchMock
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            schema: 2,
            updated_at: '2026-08-10',
            repos: [
              { name: 'x/one', url: 'u1' },
              { name: 'x/dup', url: 'u2' },
            ],
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            schema: 2,
            updated_at: '2026-08-12',
            repos: [
              { name: 'x/dup', url: 'u2' }, // 重复，应被去重
              { name: 'x/three', url: 'u3' },
            ],
          }),
          { status: 200 },
        ),
      )

    const cat = await fetchCategory(META.categories[0])
    expect(cat.repos.map((r) => r.name)).toEqual(['x/one', 'x/dup', 'x/three'])
    expect(cat.updatedAt).toBe('2026-08-12') // 取分片最新
  })

  it('fetchAllCategories 并行加载全部分类', async () => {
    const fetchMock = vi.mocked(fetch)
    // 每次调用返回新的 Response（body 只能读一次）
    fetchMock.mockImplementation(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            schema: 2,
            updated_at: '2026-08-12',
            repos: [{ name: 'y/r', url: 'u' }],
          }),
          { status: 200 },
        ),
      ),
    )
    const cats = await fetchAllCategories(META)
    expect(cats).toHaveLength(2)
    expect(cats[0].repos).toHaveLength(1)
    expect(cats[1].repos).toHaveLength(1)
  })

  it('fetch 失败时抛出错误', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response('', { status: 404 }))
    await expect(fetchCategory(META.categories[1])).rejects.toThrow(/404/)
  })
})
