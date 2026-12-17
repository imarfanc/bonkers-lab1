import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))

// Every folder in sites/ and dashboards/ that has an index.html becomes a page.
// ONLY=<slug> builds just the main page and that one folder, which is handy while working on one site.
function pages(): Record<string, string> {
  const only = process.env.ONLY
  const input: Record<string, string> = { dashboard: `${root}index.html` }
  for (const dir of ['sites', 'dashboards']) {
    if (!existsSync(`${root}${dir}`)) continue
    for (const slug of readdirSync(`${root}${dir}`)) {
      const html = `${root}${dir}/${slug}/index.html`
      if (existsSync(html) && (!only || only === slug)) input[`${dir}-${slug}`] = html
    }
  }
  return input
}

export default defineConfig({
  plugins: [react()],
  // Relative paths, so the site works at any address, including after a repo rename
  base: './',
  build: {
    chunkSizeWarningLimit: 1600,
    rolldownOptions: { input: pages() },
  },
})
