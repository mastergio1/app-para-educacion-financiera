import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "*.spec.ts",
  timeout: 20000,
  use: {
    baseURL: "http://127.0.0.1:4173",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    reducedMotion: "reduce",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: [
    {
      command:
        "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock",
      url: "http://127.0.0.1:4173",
      reuseExistingServer: false,
    },
    {
      command:
        "npm run build:editorial && npm run preview -- --outDir dist-editorial --host 127.0.0.1 --port 4174 --strictPort --bypass-lock",
      url: "http://127.0.0.1:4174",
      reuseExistingServer: false,
    },
  ],
});
