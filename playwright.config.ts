import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const isCI = !!process.env.CI;

/**
 * E2E runs against a production build (what users get), on its own port so a
 * running `pnpm dev` on 3000 doesn't collide. Locally we drive the installed
 * Edge (no browser download, D-017); CI uses Playwright's bundled Chromium.
 */
const channel = process.env.PW_CHANNEL ?? (isCI ? undefined : "msedge");

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  // Locally, 4 headless Edge workers starve each other: rAF drops to ~1 fps for
  // the first seconds after load and scroll-driven tests time out (B-008).
  workers: isCI ? undefined : 2,
  expect: { timeout: 10_000 },
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], channel, viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      use: {
        ...devices["Desktop Chrome"],
        channel,
        viewport: { width: 360, height: 800 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 240_000,
  },
});
