import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/pocket-universe-ops/',
  build: { chunkSizeWarningLimit: 1600 },
})
