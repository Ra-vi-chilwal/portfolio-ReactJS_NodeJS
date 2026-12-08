import { defineConfig, devices } from '@playwright/test';

// Builds the client, starts the Express server (which serves it) and runs the checks.
export default defineConfig({
  testDir: 'tests',
  use: {
    baseURL: 'http://localhost:5000',
    // Point at an installed Chrome if Playwright's own browser isn't downloaded.
    ...(process.env.CHROME_PATH ? { launchOptions: { executablePath: process.env.CHROME_PATH } } : {}),
  },
  webServer: {
    command: 'npm run build && npm start',
    url: 'http://localhost:5000/api/health',
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
});
