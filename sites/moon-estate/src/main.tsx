import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider, theme } from 'antd'
import App from './App'
import './styles.css'

const silver = '#e5e7eb'
const ink = '#0b0d12'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: silver,
          colorInfo: '#cbd5e1',
          colorTextLightSolid: ink,
          colorBgBase: ink,
          colorBgContainer: '#12151c',
          colorBgElevated: '#161a22',
          colorBorder: '#2a2f3a',
          colorBorderSecondary: '#1f2430',
          borderRadius: 2,
          fontFamily: '"Avenir Next", "Avenir", "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif',
        },
        components: {
          Button: { primaryColor: ink, primaryShadow: 'none', fontWeight: 600 },
          Tooltip: { colorBgSpotlight: silver, colorTextLightSolid: ink },
          Segmented: { itemSelectedBg: silver, itemSelectedColor: ink, trackBg: '#161a22' },
          Slider: { railBg: '#2a2f3a', railHoverBg: '#3a404d', trackBg: silver, trackHoverBg: '#ffffff', handleColor: silver, dotActiveBorderColor: silver },
          Tabs: { inkBarColor: silver, itemSelectedColor: '#ffffff' },
          Steps: { colorPrimary: silver },
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
)
