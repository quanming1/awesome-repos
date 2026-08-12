import '@testing-library/jest-dom/vitest'

// ---- jsdom 布局 mock：让虚拟列表（@tanstack/react-virtual）能测量尺寸并渲染 ----
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver =
  globalThis.ResizeObserver ?? (ResizeObserverMock as unknown as typeof ResizeObserver)

const rect = {
  top: 0,
  left: 0,
  right: 1024,
  bottom: 800,
  width: 1024,
  height: 800,
  x: 0,
  y: 0,
  toJSON: () => ({}),
}

Object.defineProperty(Element.prototype, 'getBoundingClientRect', {
  configurable: true,
  value: () => rect,
})

for (const prop of ['clientHeight', 'clientWidth', 'scrollHeight', 'scrollWidth', 'offsetHeight', 'offsetWidth']) {
  Object.defineProperty(HTMLElement.prototype, prop, {
    configurable: true,
    get: () => 800,
  })
}
