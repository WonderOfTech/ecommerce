import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The e2e tests run their own backend on another port (see playwright.config.ts).
const apiTarget = `http://localhost:${process.env.API_PORT ?? '8000'}`

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': apiTarget,
      '/seed': apiTarget,
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
