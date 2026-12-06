import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:8085",
    viewport: { width: 390, height: 844 },
  },
  webServer: {
    command: "python3 -m http.server 8085 -d web-dist",
    url: "http://127.0.0.1:8085",
    reuseExistingServer: true,
  },
  reporter: "list",
});
