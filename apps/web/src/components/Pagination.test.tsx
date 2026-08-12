import { describe, expect, it, mock } from 'bun:test'
import { render } from '@testing-library/react'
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
})
