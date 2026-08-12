import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Pagination } from './Pagination'

describe('Pagination', () => {
  it('单页时不渲染', () => {
    const { container } = render(
      <Pagination page={1} pageCount={1} total={30} onChange={vi.fn()} />,
    )
    expect(container.firstChild).toBeNull()
  })

  it('显示总数与页数', () => {
    render(<Pagination page={1} pageCount={3} total={244} onChange={vi.fn()} />)
    expect(screen.getByText(/共 244 条/)).toBeInTheDocument()
    expect(screen.getByText(/3 页/)).toBeInTheDocument()
  })

  it('当前页高亮', () => {
    render(<Pagination page={2} pageCount={3} total={244} onChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: '2' })).toHaveClass('active')
  })

  it('点击页码回调', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<Pagination page={1} pageCount={3} total={244} onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: '3' }))
    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('首页时上一页禁用', () => {
    render(<Pagination page={1} pageCount={3} total={244} onChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: '‹' })).toBeDisabled()
  })

  it('末页时下一页禁用', () => {
    render(<Pagination page={3} pageCount={3} total={244} onChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: '›' })).toBeDisabled()
  })
})
