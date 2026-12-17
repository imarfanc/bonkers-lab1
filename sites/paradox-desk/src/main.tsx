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
        token: {
          colorPrimary: '#22d3ee',
          colorBgBase: '#0b1120',
          colorBgContainer: '#111a2e',
          colorBgElevated: '#131d33',
          colorBorder: '#1f2a44',
          borderRadius: 8,
          fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, Roboto, sans-serif',
        },
        components: { Button: { primaryColor: '#04131c' } },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
)
