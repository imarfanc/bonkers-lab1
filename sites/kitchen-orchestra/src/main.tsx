import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider } from 'antd'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#ea580c',
          colorInfo: '#0d9488',
          borderRadius: 10,
          fontFamily: '"Avenir Next", "Segoe UI", "Helvetica Neue", system-ui, sans-serif',
          colorBgLayout: '#fff7ed',
        },
        components: {
          Button: { fontWeight: 700, defaultBorderColor: '#292524', defaultShadow: '3px 3px 0 #292524', primaryShadow: '3px 3px 0 #292524' },
          Tooltip: { colorBgSpotlight: '#292524' },
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
)
