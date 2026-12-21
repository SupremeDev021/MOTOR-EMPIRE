import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";
const port = process.env.E2E_PORT || "3001";
export default defineConfig({
  timeout: 60_000,
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    headless: true,
    launchOptions: {
      executablePath:
        process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ||
        (process.env.CI ? undefined : "/usr/bin/chromium"),
      args: ["--no-sandbox"],
    },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
  ],
  webServer: {
    env: {
      MOTOR_DB_PATH:
        process.env.MOTOR_E2E_DB || join(process.cwd(), ".data", "e2e.sqlite"),
      MOTOR_TEST_SEED: "12345",
      MOTOR_DEMO_SCENARIOS: "1",
      CODEX_PREVIEW_HOST:
        process.env.CODEX_PREVIEW_HOST || "preview.motor-empire.test",
    },
    command: process.env.E2E_PRODUCTION
      ? `npm run start -- --port ${port}`
      : `npm run dev -- --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 120000,
  },
});
