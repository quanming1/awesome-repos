import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' — GitHub Pages 部署在子路径 /awesome-repos/，用相对路径保证资源可加载
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 600,
  },
})
