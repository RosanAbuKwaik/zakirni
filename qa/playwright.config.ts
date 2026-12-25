import { defineConfig, devices } from "@playwright/test";

const PORT = 5199;

export default defineConfig({
  testDir: "./tests",
  outputDir: "./test-results",
  timeout: 30_000,
  reporter: [["list"], ["html", { outputFolder: "./report", open: "never" }]],
  use: {
    ...devices["Desktop Chrome"],
    channel: "chrome", // uses the installed Google Chrome, no browser download
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    // A PWA service worker could answer requests before our mocks do.
    serviceWorkers: "block",
  },
  webServer: {
    // Build once and serve the result: steadier than the dev server on a first run.
    command: `npx vite build --outDir qa/.app --emptyOutDir && npx vite preview --outDir qa/.app --port ${PORT} --strictPort`,
    timeout: 120_000,
    cwd: "..",
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    // Fake backend: these override .env, so the real project is never called.
    env: {
      VITE_SUPABASE_URL: "http://supabase.test",
      VITE_SUPABASE_PUBLISHABLE_KEY: "fake-key-for-tests",
    },
  },
});
