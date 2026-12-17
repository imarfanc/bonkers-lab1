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
          colorPrimary: '#dc2626',
          colorInfo: '#f97316',
          colorWarning: '#f59e0b',
          colorBgBase: '#140505',
          colorBgContainer: '#240b0b',
          colorBgElevated: '#2e0f0f',
          colorBorder: '#5b1a1a',
          colorBorderSecondary: '#3f1414',
          colorText: '#fde8e1',
          borderRadius: 4,
          fontFamily: 'Tahoma, Verdana, "Segoe UI", "DejaVu Sans", sans-serif',
          fontSize: 14,
        },
        components: {
          Layout: { siderBg: '#0d0303', headerBg: 'rgba(20,5,5,0.85)', bodyBg: 'transparent', footerBg: 'transparent' },
          Menu: { darkItemBg: '#0d0303', darkSubMenuItemBg: '#0d0303', darkItemSelectedBg: '#7f1d1d', darkItemHoverBg: '#2a0b0b' },
          Card: { headerBg: 'rgba(127,29,29,0.25)' },
          Table: { headerBg: '#2e0f0f', rowHoverBg: '#2f1010' },
          Rate: { starColor: '#f97316', starBg: '#4a1a1a' },
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
)
