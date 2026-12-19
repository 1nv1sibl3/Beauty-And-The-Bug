import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL: "http://127.0.0.1:4187", channel: "chrome" },
  webServer: {
    command:
      "npm run build && npm run preview -- --host 127.0.0.1 --port 4187 --strictPort --bypass-lock",
    url: "http://127.0.0.1:4187",
    reuseExistingServer: true,
  },
});
