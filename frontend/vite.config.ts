import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The e2e tests run their own backend on another port (see playwright.config.ts).
const apiTarget = `http://localhost:${process.env.API_PORT ?? '8000'}`

// Vitest settings. Kept in a separate object because vitest bundles its own
// Vite version, whose config type doesn't match this Vite's `defineConfig`.
const vitest = {
  test: {
    environment: 'jsdom',
    globals: true,
  },
}

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': apiTarget,
      '/seed': apiTarget,
    },
  },
  ...vitest,
})
