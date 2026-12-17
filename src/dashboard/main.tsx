import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider } from 'antd'
import Dashboard from './Dashboard'
import './dashboard.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider theme={{ token: { colorPrimary: '#7c3aed', borderRadius: 14 } }}>
      <Dashboard />
    </ConfigProvider>
  </StrictMode>,
)
