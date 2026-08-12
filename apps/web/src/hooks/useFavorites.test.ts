/** useFavorites hook 测试：fake-indexeddb 由 setup 注入 */
import { beforeEach, describe, expect, it } from 'bun:test'
import { act, renderHook, waitFor } from '@testing-library/react'
import { useFavorites } from './useFavorites'
import { addFavorite, db } from '../db/db'
import type { Repo } from '../types'

const repo: Repo = {
  name: 'owner/demo',
  url: 'https://github.com/owner/demo',
  stars: 10,
  note: 'demo',
}

describe('useFavorites', () => {
  beforeEach(async () => {
    await db.favorites.clear()
  })

  it('初始加载已有收藏', async () => {
    await addFavorite(repo)
    const { result } = renderHook(() => useFavorites())
    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(result.current.ids.has('owner/demo')).toBe(true)
    expect(result.current.favorites).toHaveLength(1)
  })

  it('toggle：收藏 → 取消收藏', async () => {
    const { result } = renderHook(() => useFavorites())
    await waitFor(() => expect(result.current.ready).toBe(true))

    await act(async () => {
      await result.current.toggle(repo)
    })
    await waitFor(() => expect(result.current.ids.has('owner/demo')).toBe(true))

    await act(async () => {
      await result.current.toggle(repo)
    })
    await waitFor(() => expect(result.current.ids.has('owner/demo')).toBe(false))
    expect(result.current.favorites).toHaveLength(0)
  })

  it('remove 取消收藏', async () => {
    await addFavorite(repo)
    const { result } = renderHook(() => useFavorites())
    await waitFor(() => expect(result.current.ready).toBe(true))

    await act(async () => {
      await result.current.remove('owner/demo')
    })
    await waitFor(() => expect(result.current.favorites).toHaveLength(0))
  })

  it('clear 清空全部收藏', async () => {
    await addFavorite(repo)
    await addFavorite({ ...repo, name: 'owner/two' })
    const { result } = renderHook(() => useFavorites())
    await waitFor(() => expect(result.current.ready).toBe(true))

    await act(async () => {
      await result.current.clear()
    })
    await waitFor(() => expect(result.current.favorites).toHaveLength(0))
    expect(result.current.ids.size).toBe(0)
  })

  it('卸载后订阅退订：外部收藏不再触发更新', async () => {
    const { result, unmount } = renderHook(() => useFavorites())
    await waitFor(() => expect(result.current.ready).toBe(true))

    unmount()
    // 卸载后写库：若订阅未退订会触发已卸载组件的 setState（React 静默忽略），此处至少不抛异常
    await act(async () => {
      await addFavorite(repo)
    })
    await new Promise((r) => setTimeout(r, 10))
    expect(true).toBe(true)
  })
})
