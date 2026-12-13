import { defineConfig, devices } from '@playwright/test'

/*
  Тести ганяються проти production-збірки (npm run build + vite preview), а не dev-сервера:
  саме її бачать відвідувачі, і лише на ній мають сенс розміри бандла та метрики швидкодії.
  Збірка йде з base '/IrenBeauty/', тому baseURL закінчується цим префіксом.
*/
const PORT = 4173
const BASE = `http://localhost:${PORT}/IrenBeauty/`

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  /* сторінка важка (відео), тож забагато браузерів одразу перевантажують локальний сервер і дають хибні таймаути */
  workers: process.env.CI ? 2 : 3,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE,
    trace: 'retain-on-failure',
    /* прибираємо анімації появи, щоб вони не заважали вимірам; для reduced-motion сайт лишає все видимим */
    reducedMotion: 'no-preference',
  },
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: BASE,
    /* Fake booking API address; tests answer its requests themselves (mockBookingApi in fixtures.ts) */
    env: { VITE_BOOKING_API: 'http://localhost:3999' },
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    {
      name: 'tablet',
      testIgnore: /performance/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 }, hasTouch: true },
    },
    {
      name: 'mobile',
      testIgnore: /performance/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    },
  ],
})
