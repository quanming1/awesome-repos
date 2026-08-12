// bun:test expect 的 jest-dom matchers 类型扩展
// 与 setup.ts 中的 expect.extend(matchers) 对应
declare module 'bun:test' {
  interface Matchers<T> {
    toBeInTheDocument(): T
    toHaveClass(...classNames: string[]): T
    toBeDisabled(): T
    toHaveAttribute(name: string, value?: string | RegExp): T
    toHaveTextContent(text: string | RegExp): T
  }
}
