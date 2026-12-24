import { defineConfig, devices } from '@playwright/test'

const baseURL = 'http://localhost:3123'
const chrome = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL ?? (process.platform === 'win32' ? 'chrome' : undefined)

export default defineConfig({
  testDir: './tests',
  testMatch: 'catalog.spec.ts',
  use: { baseURL, channel: chrome, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
  ],
  webServer: {
    command: 'node node_modules/next/dist/bin/next start --port 3123',
    url: baseURL,
    timeout: 30000,
  },
})
