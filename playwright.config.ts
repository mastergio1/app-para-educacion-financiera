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
    {
      // La app con comunidad y Plus, servida por su propio servidor. La base se crea de cero en cada
      // corrida, con dos códigos Plus conocidos para las pruebas de canje.
      command:
        "npm run build:comunidad-completa && rm -rf .e2e-datos && node server/codigos.ts --plan mensual --lote e2e --codigos RUB-PRUE-BAPX-US22,RUB-PRUE-BAPX-US33 && node server/index.ts",
      env: {
        PORT: "4175",
        HOST: "127.0.0.1",
        DB_PATH: ".e2e-datos/comunidad.db",
        STATIC_DIR: "dist-comunidad",
        ANY_DAY: "1",
        PLUS_WHATSAPP: "584140000000",
        CUENTA_CODIGOS_ARCHIVO: ".e2e-datos/codigos.jsonl",
      },
      url: "http://127.0.0.1:4175/api/salud",
      reuseExistingServer: false,
    },
    {
      // La versión que se publica en la beta (modo «candidato»): sin Plus ni Planes a la vista.
      command:
        "npm run build:candidato-local && npm run preview -- --outDir dist-candidato --host 127.0.0.1 --port 4176 --strictPort --bypass-lock",
      url: "http://127.0.0.1:4176",
      reuseExistingServer: false,
    },
  ],
});
