/// <reference types="vite/client" />

// 显式声明 CSS 模块（防止 CI 干净环境下 TS2882 side-effect import 报错）
declare module '*.css' {
  const css: string
  export default css
}
