import { defineConfig } from 'rolldown-vite'
import react from '@vitejs/plugin-react'

// base './' — GitHub Pages 部署在子路径 /awesome-repos/，用相对路径保证资源可加载
// 构建引擎：Rolldown（rolldown-vite，内部使用 Oxc 解析）
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 600,
  },
})
