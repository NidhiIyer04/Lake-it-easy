import { defineConfig, devices } from '@playwright/test';

// PW_CHANNEL=chrome runs only the Chromium devices, using the Chrome that is already installed.
const channel = process.env.PW_CHANNEL;
const gl = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] };
const chromium = { channel, launchOptions: gl };

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // GitHub's machines have no graphics card, so everything near the 3D scene takes longer there
  timeout: process.env.CI ? 90_000 : 30_000,
  expect: { timeout: process.env.CI ? 20_000 : 5_000 },
  workers: process.env.CI ? 2 : 3,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:4173/',
    timezoneId: 'Asia/Kolkata',
    serviceWorkers: 'block', // offline.spec.mjs turns them back on
    contextOptions: { reducedMotion: 'reduce' }, // drawing 3D without a graphics card is slow; village.spec.mjs turns motion on
    trace: 'on-first-retry',
  },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'node scripts/serve.mjs',
        url: 'http://localhost:4173/',
        reuseExistingServer: !process.env.CI,
      },
  projects: [
    { name: 'android', use: { ...devices['Pixel 7'], ...chromium } },
    { name: 'small-android', use: { ...devices['Galaxy S9+'], ...chromium } },
    { name: 'laptop', use: { ...devices['Desktop Chrome'], ...chromium } },
    ...(channel
      ? []
      : [
          { name: 'iphone', use: devices['iPhone 14'] },
          { name: 'ipad', use: devices['iPad (gen 7)'] },
          { name: 'mac-safari', use: devices['Desktop Safari'] },
          { name: 'firefox', use: devices['Desktop Firefox'] },
        ]),
  ],
});
