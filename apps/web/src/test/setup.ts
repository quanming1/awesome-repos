// bun test 全局 setup：jsdom 环境 + jest-dom matchers + 布局 mock（虚拟列表）
import { afterEach } from 'bun:test'
import { cleanup } from '@testing-library/react'

// IndexedDB polyfill：bun/jsdom 无原生 IndexedDB，Dexie 依赖 globalThis.indexedDB
import 'fake-indexeddb/auto'

// React 19 的 act 环境标志：@testing-library/react 在 bun 下无法自动检测，显式开启
;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true

// @testing-library/react 的 auto-cleanup 依赖全局 afterEach（bun 下不生效），显式注册
afterEach(() => cleanup())

// ---- jsdom 环境：把 window 的 DOM 属性挂到 globalThis ----
// 保留 Bun 原生全局（fetch/Response 等），只覆盖 DOM 相关
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
})

const { window } = dom

const keepBunGlobals = new Set([
  'fetch',
  'Response',
  'Request',
  'Headers',
  'FormData',
  'Blob',
  'TextEncoder',
  'TextDecoder',
  'URL',
  'URLSearchParams',
  'AbortController',
  'AbortSignal',
  'ReadableStream',
  'WritableStream',
  'TransformStream',
  'crypto',
  'performance',
  'queueMicrotask',
  'structuredClone',
  'atob',
  'btoa',
  'setTimeout',
  'setInterval',
  'clearTimeout',
  'clearInterval',
  'console',
  'Buffer',
  'process',
  'Bun',
])

// 显式暴露 window 全局（jsdom 的 window 对象）
;(globalThis as Record<string, unknown>).window = window

// 沿 window 原型链收集所有属性名（document/HTMLElement 等在 Window.prototype 的 getter 上），
// 用 window 作为 this 取值后复制到 globalThis
const seen = new Set<string>()
let proto: unknown = window
while (proto && proto !== Object.prototype) {
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (seen.has(key) || keepBunGlobals.has(key) || key === 'window') continue
    seen.add(key)
    try {
      Object.defineProperty(globalThis, key, {
        configurable: true,
        writable: true,
        value: (window as unknown as Record<string, unknown>)[key],
      })
    } catch {
      // 跳过与 Bun 内置全局冲突的不可配置属性（如 navigator 等）
    }
  }
  proto = Object.getPrototypeOf(proto)
}

// ---- jest-dom matchers 扩展 bun 的 expect ----
import { expect } from 'bun:test'
import * as jestDomMatchers from '@testing-library/jest-dom/matchers'

expect.extend(jestDomMatchers as never)

// ---- 布局 mock：让虚拟列表（@tanstack/react-virtual）能测量尺寸并渲染 ----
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
