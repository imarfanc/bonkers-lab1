import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider } from 'antd'
import App from './App'
import './styles.css'

const typewriter = '"American Typewriter", "Courier Prime", "Courier New", Courier, ui-monospace, "Nimbus Mono PS", monospace'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4b5563',
          colorError: '#b91c1c',
          colorSuccess: '#3f6212',
          colorWarning: '#a16207',
          colorText: '#2b2a26',
          colorBgContainer: '#fffdf4',
          colorBorder: '#a8a08a',
          borderRadius: 2,
          fontFamily: typewriter,
          fontSize: 15,
        },
        components: {
          Button: { primaryShadow: '3px 3px 0 #2b2a26', defaultShadow: '2px 2px 0 #8a826c', fontWeight: 700 },
          Steps: { colorPrimary: '#4b5563' },
          Slider: { handleColor: '#4b5563', trackBg: '#4b5563', trackHoverBg: '#374151' },
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
)
