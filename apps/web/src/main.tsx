import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '@mantine/core/styles.css'
// 自研样式最后引入，避免 Mantine 全局 body 样式覆盖掘金主题变量
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
