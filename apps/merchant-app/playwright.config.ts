import { defineConfig } from '@playwright/test';

const PORT = Number(process.env.APP_PORT ?? 8081);
const BASE_URL = process.env.APP_URL ?? `http://localhost:${PORT}`;

/**
 * Verification harness for the merchant app.
 *
 * This drives the Expo *web* build, which is the only surface a headless agent
 * can measure. Native-only rendering (shadows, gestures, safe-area insets,
 * native font metrics) is out of scope and must be eyeballed on a device.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  // One dev server, one bundle, shared Metro cache: serial keeps runs stable.
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: !!process.env.CI,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'e2e/.report' }],
  ],
  use: {
    baseURL: BASE_URL,
    // The Figma frame is 375x812. Measuring at the frame width is what makes
    // gutter/spacing numbers comparable to design; a wider viewport (390) would
    // legitimately shift centred content by 7.5px. DPR 2 matches 2x exports.
    viewport: { width: 375, height: 812 },
    deviceScaleFactor: 2,
    hasTouch: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'merchant-web' }],
  webServer: {
    command: `npx expo start --web --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: true,
    timeout: 300_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
