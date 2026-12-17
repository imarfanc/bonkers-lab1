import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App as AntApp, ConfigProvider, theme } from 'antd'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#a3e635',
          colorTextLightSolid: '#0c0f0b',
          colorBgBase: '#0c0f0b',
          colorBgContainer: '#141a12',
          colorBgElevated: '#141a12',
          colorText: '#e3ecd2',
          colorBorder: '#3b4a2c',
          borderRadius: 4,
          fontFamily: '"Avenir Next Condensed", "Arial Narrow", "Roboto Condensed", "Helvetica Neue", Arial, sans-serif',
        },
        components: {
          Modal: { contentBg: '#11160f', headerBg: '#11160f' },
          Tooltip: { colorBgSpotlight: '#1d2618' },
        },
      }}
    >
      <AntApp>
        <App />
      </AntApp>
    </ConfigProvider>
  </StrictMode>,
)
