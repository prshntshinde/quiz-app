import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

// Test-only values, shared by the tests and the server. They win over .env.local.
Object.assign(process.env, {
  ADMIN_USERNAME: "e2e-admin",
  ADMIN_PASSWORD: "e2e-only-password",
  JWT_SECRET: "e2e-only-secret-0123456789abcdef0123456789",
  // Unreachable on purpose: e2e/setup/server.mjs replaces it with a throwaway database.
  MONGODB_URI: "mongodb://127.0.0.1:1/unused",
});

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 4,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "Microsoft Edge",
      use: {
        ...devices["Desktop Edge"],
        channel: "msedge",
      },
    },
  ],
  webServer: {
    // Production server: `next dev` leaks thousands of PostCSS worker processes on Windows.
    command: "npm run build && node e2e/setup/server.mjs",
    url: `http://localhost:${PORT}`,
    env: { PORT: String(PORT) },
    // A server that is already running may use a real database.
    reuseExistingServer: false,
    timeout: 180 * 1000,
  },
});