import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const page = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// One build, many pages: the dashboard at the root and each site under sites/.
export default defineConfig({
  plugins: [react()],
  // Relative paths, so the site works at any address, including after a repo rename
  base: './',
  build: {
    chunkSizeWarningLimit: 1600,
    rolldownOptions: {
      input: {
        dashboard: page('index.html'),
        'pocket-universe': page('sites/pocket-universe/index.html'),
        'sole-mates': page('sites/sole-mates/index.html'),
      },
    },
  },
})
