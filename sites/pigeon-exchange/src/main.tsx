import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App as AntApp, ConfigProvider, theme } from 'antd'
import App from './App'
import './styles.css'

const MONO = '"SF Mono", "Menlo", "Consolas", "Liberation Mono", "DejaVu Sans Mono", monospace'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#22c55e',
          colorBgBase: '#070b14',
          colorBgContainer: '#0e1626',
          colorBgElevated: '#111b2e',
          colorBorder: '#1e2a40',
          borderRadius: 3,
          fontFamily: MONO,
          fontSize: 13,
        },
        components: {
          Tabs: { itemSelectedColor: '#f59e0b', inkBarColor: '#f59e0b', itemHoverColor: '#fbbf24' },
          Segmented: { itemSelectedBg: '#1f2d47', trackBg: '#0a1120' },
        },
      }}
    >
      <AntApp>
        <App />
      </AntApp>
    </ConfigProvider>
  </StrictMode>,
)
