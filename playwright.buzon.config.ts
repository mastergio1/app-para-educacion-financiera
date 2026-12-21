import { defineConfig } from "@playwright/test";

// Un puerto y un proceso nuevo por motor. Cada buzón simula el primer 503 una vez.
const base = "http://127.0.0.1:";
export default defineConfig({
  testDir: "./tests",
  testMatch: "pulso-buzon.spec.ts",
  timeout: 45000,
  workers: 1,
  projects: [
    { name: "chromium", use: {browserName: "chromium", baseURL: base + 8797,
        launchOptions: {executablePath: process.env.CHROMIUM_PATH}} },
    { name: "webkit", use: {browserName: "webkit", baseURL: base + 8798} },
  ],
  webServer: [8797, 8798].map(port => ({
    command: "node tests/pulso-buzon.ts dist-buzon " + port + " --fallo-inicial",
    url: base + port,
    stdout: "pipe",
  })),
  metadata: { localInbox: true },
});
