import { defineConfig } from "@playwright/test";

// Las pruebas locales nunca deben heredar archivos, tokens o canales de envío del anfitrión.
const aislado = {
  AMPLE_EMAIL_TOKEN: "", AMPLE_EMAIL_URL: "", AMPLE_EMAIL_FROM: "", CUENTA_CODIGOS_ARCHIVO: "",
  VAPID_FILE: "", VAPID_PUBLIC_KEY: "", VAPID_PRIVATE_KEY: "", CUENTA_SECRET_FILE: "",
  PLUS_SECRET_FILE: "", BACKUP_DIR: "", JOB_TOKEN: "", AMPLE_JOB_TOKEN: "",
  VITE_PULSO: "", PULSO_SERVICIO: "0", PLUS: "0", CUENTAS: "0",
};

export default defineConfig({
  testDir: "./tests",
  testMatch: "*.spec.ts",
  testIgnore: "**/pulso-buzon.spec.ts",
  timeout: 50000,
  workers: 2,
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
        ...aislado,
        PORT: "4175",
        PLUS: "1",
        CUENTAS: "1",
        HOST: "127.0.0.1",
        DB_PATH: ".e2e-datos/comunidad.db",
        STATIC_DIR: "dist-completa",
        ANY_DAY: "1",
        PLUS_WHATSAPP: "584140000000",
        CUENTA_CODIGOS_ARCHIVO: ".e2e-datos/codigos.jsonl",
      },
      url: "http://127.0.0.1:4175/api/salud",
      reuseExistingServer: false,
    },
    {
      // La versión que se publica en la beta (modo «candidato»): sin Plus ni Planes a la vista.
      command: "npm run build:candidato-local && node server/index.ts",
      env: {
        ...aislado,
        PORT: "4176",
        HOST: "127.0.0.1",
        STATIC_DIR: "dist-candidato",
        DB_PATH: ":memory:",
      },
      url: "http://127.0.0.1:4176",
      reuseExistingServer: false,
    },
  ],
});
