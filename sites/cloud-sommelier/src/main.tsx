import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App as AntApp, ConfigProvider } from 'antd'
import App from './App'
import './styles.css'

const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Times New Roman", serif'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#8a2846',
          colorInfo: '#3b78b5',
          colorText: '#3a2a2f',
          colorTextSecondary: '#7a6066',
          colorBgContainer: '#fffdf8',
          colorBgElevated: '#fffdf8',
          colorBorder: '#e5d6bd',
          borderRadius: 6,
          fontFamily: SERIF,
          fontSize: 15,
        },
        components: {
          Rate: { starColor: '#4a86c5', starSize: 28 },
          Segmented: { itemSelectedBg: '#fffdf8', trackBg: 'rgba(138,40,70,0.08)' },
          Slider: { trackBg: '#8a2846', trackHoverBg: '#6d1d37', handleColor: '#8a2846', railBg: 'rgba(138,40,70,0.14)' },
          Modal: { contentBg: '#fbf6ec', headerBg: '#fbf6ec', titleFontSize: 22 },
        },
      }}
    >
      <AntApp>
        <App />
      </AntApp>
    </ConfigProvider>
  </StrictMode>,
)
