import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium', baseURL: 'http://127.0.0.1:4183/pedido-certo/' },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4183 --strictPort --base /pedido-certo/',
    url: 'http://127.0.0.1:4183/pedido-certo/',
  },
})
