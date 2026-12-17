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
          colorPrimary: '#059669',
          colorSuccess: '#16a34a',
          colorBgLayout: '#ecfdf5',
          borderRadius: 14,
          fontFamily: 'ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", "Arial Rounded MT Bold", "Segoe UI", system-ui, sans-serif',
        },
        components: {
          Segmented: { itemSelectedBg: '#059669', itemSelectedColor: '#ffffff', trackBg: '#d1fae5' },
          Button: { primaryShadow: '0 4px 12px -4px rgba(5, 150, 105, 0.6)' },
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
)
