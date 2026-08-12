import { describe, expect, it, mock } from 'bun:test'
import { fireEvent, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Pagination } from './Pagination'

describe('Pagination', () => {
  it('单页时不渲染', () => {
    const { container } = render(
      <Pagination page={1} pageCount={1} total={30} onChange={mock(() => {})} />,
    )
    expect(container.firstChild).toBeNull()
  })

  it('显示总数与页数', () => {
    const { getByText } = render(
      <Pagination page={1} pageCount={3} total={244} onChange={mock(() => {})} />,
    )
    expect(getByText(/共 244 条/)).toBeInTheDocument()
    expect(getByText(/3 页/)).toBeInTheDocument()
  })

  it('当前页高亮', () => {
    const { getByRole } = render(
      <Pagination page={2} pageCount={3} total={244} onChange={mock(() => {})} />,
    )
    expect(getByRole('button', { name: '2' })).toHaveClass('active')
  })

  it('点击页码回调', async () => {
    const onChange = mock(() => {})
    const user = userEvent.setup()
    const { getByRole } = render(
      <Pagination page={1} pageCount={3} total={244} onChange={onChange} />,
    )
    await user.click(getByRole('button', { name: '3' }))
    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('首页时上一页禁用', () => {
    const { getByRole } = render(
      <Pagination page={1} pageCount={3} total={244} onChange={mock(() => {})} />,
    )
    expect(getByRole('button', { name: '‹' })).toBeDisabled()
  })

  it('末页时下一页禁用', () => {
    const { getByRole } = render(
      <Pagination page={3} pageCount={3} total={244} onChange={mock(() => {})} />,
    )
    expect(getByRole('button', { name: '›' })).toBeDisabled()
  })

  it('页数多时渲染省略号（utils pageItems 边界窗口）', () => {
    const { getAllByText } = render(
      <Pagination page={6} pageCount={12} total={1200} onChange={mock(() => {})} />,
    )
    // [1, '…', 5, 6, 7, '…', 12] —— 两个省略号
    expect(getAllByText('…')).toHaveLength(2)
  })

  it('‹ › 点击回调 page±1', () => {
    const onChange = mock((p: number) => p)
    const { getByRole } = render(
      <Pagination page={3} pageCount={5} total={500} onChange={onChange} />,
    )
    fireEvent.click(getByRole('button', { name: '‹' }))
    expect(onChange).toHaveBeenCalledWith(2)
    fireEvent.click(getByRole('button', { name: '›' }))
    expect(onChange).toHaveBeenCalledWith(4)
  })
})
