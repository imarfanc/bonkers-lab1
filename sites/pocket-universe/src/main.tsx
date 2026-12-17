import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider, theme } from 'antd'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: { colorPrimary: '#8b5cf6', colorBgContainer: 'rgba(16,18,40,0.78)', borderRadius: 10, fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, sans-serif' },
        components: { Layout: { bodyBg: 'transparent', headerBg: 'transparent' } },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
)
