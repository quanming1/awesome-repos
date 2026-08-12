/** Mantine 组件库主题：主色对齐掘金蓝 #1e80ff，字体与站点一致 */
import { createTheme } from '@mantine/core'

/** 掘金蓝色阶（index 6 为主色，Mantine 默认 primaryShade 取 6） */
const juejinBlue = [
  '#e8f3ff',
  '#d0e7ff',
  '#a8cdff',
  '#7fb3ff',
  '#5699ff',
  '#3c8dff',
  '#1e80ff',
  '#0069e0',
  '#0053b3',
  '#003f85',
] as const

/** 暗色模式色板：对齐 index.css 的掘金暗色（--panel #161b22 / --bg #0d1117 等） */
const juejinDark = [
  '#10141c',
  '#131822',
  '#161b22',
  '#1c2128',
  '#21262d',
  '#30363d',
  '#3d444d',
  '#8b949e',
  '#e6edf3',
  '#f0f6fc',
] as const

export const theme = createTheme({
  primaryColor: 'blue',
  colors: { blue: juejinBlue, dark: juejinDark },
  defaultRadius: 'sm',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', Roboto, Helvetica, Arial, sans-serif",
})
