import { defineConfig } from '@playwright/test'

// The e2e tests run their own backend and frontend on separate ports, against
// their own database (data/e2e.db), reset to the sample data before each run.
// Your dev servers and data/shop.db are never touched.
const API_PORT = 8001
const WEB_PORT = 5174
const E2E_DB = 'data/e2e.db'
// Test-only admin password, so the e2e tests also cover admin sign-in.
export const E2E_ADMIN_PASSWORD = 'e2e-admin-password'

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    channel: 'chrome',
  },
  webServer: [
    {
      command: `uv run python -c "from backend.database import seed_db; seed_db()" && uv run uvicorn backend.main:app --port ${API_PORT}`,
      port: API_PORT,
      env: { DATABASE_URL: E2E_DB, ADMIN_PASSWORD: E2E_ADMIN_PASSWORD },
      reuseExistingServer: false,
      timeout: 60000,
    },
    {
      command: `npm run dev --workspace=frontend -- --port ${WEB_PORT} --strictPort`,
      port: WEB_PORT,
      env: { API_PORT: String(API_PORT) },
      reuseExistingServer: false,
      timeout: 60000,
    },
  ],
})
