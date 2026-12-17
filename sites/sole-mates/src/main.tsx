import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider } from 'antd'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        token: { colorPrimary: '#ff4d6d', borderRadius: 16, fontFamily: '"Nunito", "Trebuchet MS", system-ui, sans-serif', colorBgLayout: '#fff7f2' },
        components: { Layout: { headerBg: 'transparent', bodyBg: 'transparent' } },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
)
