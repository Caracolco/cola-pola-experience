import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
// BASE_URL=https://… prueba el sitio publicado en lugar del build local
const BASE_URL = process.env.BASE_URL;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: BASE_URL || `http://localhost:${PORT}/`,
    trace: 'off',
    locale: 'es-CO',
    timezoneId: 'America/Bogota',
    // contra un sitio remoto detrás de un proxy corporativo, las peticiones directas de las pruebas también usan el proxy
    ...(BASE_URL && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}),
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: BASE_URL
    ? undefined
    : {
        command: `npm run preview -- --port ${PORT}`,
        url: `http://localhost:${PORT}/`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
