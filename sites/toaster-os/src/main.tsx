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
          colorPrimary: '#b5651d',
          colorLink: '#8a4a12',
          borderRadius: 0,
          fontFamily: 'Tahoma, Verdana, "Segoe UI", Geneva, "DejaVu Sans", sans-serif',
          fontSize: 13,
          colorBgContainer: '#fffaf0',
          colorBorder: '#a08a6a',
          controlHeight: 30,
        },
        components: {
          Button: { primaryShadow: 'none', defaultShadow: 'none' },
          Slider: { handleColor: '#b5651d', trackBg: '#d8893a', trackHoverBg: '#b5651d', railBg: '#e6d5b8' },
          Tabs: { itemSelectedColor: '#8a4a12', inkBarColor: '#b5651d' },
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
)
