import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3915";
export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL, browserName: "chromium", trace: "retain-on-failure" },
  reporter: "list",
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3915",
    url: baseURL,
    reuseExistingServer: false,
  },
});
