/**
 * Arranca el servidor de la comunidad.
 *
 *   PORT=8787 DB_PATH=./datos/comunidad.db STATIC_DIR=dist-comunidad node server/index.ts
 *
 * Variables:
 *   PORT              puerto (8787)
 *   HOST              interfaz (0.0.0.0)
 *   DB_PATH           archivo SQLite (./datos/comunidad.db); «:memory:» para pruebas
 *   STATIC_DIR        carpeta de la app construida con `npm run build:comunidad`, para servirla en el mismo dominio
 *   ALLOWED_ORIGINS   orígenes permitidos, separados por comas, si la app vive en otro dominio
 *   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT   claves de los avisos (`npm run servidor:claves`)
 *   TRUST_PROXY=1     detrás de un proxy (Render, Railway, Fly…): usa la dirección real del cliente
 *   ANY_DAY=1         acepta cualquier fecha de «hoy» (solo pruebas y demostraciones)
 */
import { createServer } from "node:http";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import webpush from "web-push";
import { createApp } from "./app.ts";
import type { Sender } from "./app.ts";
import { openStore } from "./store.ts";

const env = process.env;
const port = Number(env.PORT ?? 8787);
const dbPath = env.DB_PATH ?? "./datos/comunidad.db";
if (dbPath !== ":memory:") mkdirSync(dirname(resolve(dbPath)), { recursive: true });

const vapidPublic = env.VAPID_PUBLIC_KEY ?? null;
const vapidReady = Boolean(vapidPublic && env.VAPID_PRIVATE_KEY);
if (vapidReady) webpush.setVapidDetails(env.VAPID_SUBJECT ?? "mailto:avisos@example.org", vapidPublic!, env.VAPID_PRIVATE_KEY!);
else console.warn("Sin claves VAPID: los avisos están desactivados (npm run servidor:claves).");

const send: Sender = async (target, notice) => {
  if (!vapidReady) return "error";
  try {
    await webpush.sendNotification(target, JSON.stringify(notice), { TTL: 6 * 3600, urgency: "normal" });
    return "ok";
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode;
    return status === 404 || status === 410 ? "gone" : "error";
  }
};

const store = openStore(dbPath);
const app = createApp({
  store,
  send,
  anyDay: env.ANY_DAY === "1",
  origins: (env.ALLOWED_ORIGINS ?? "").split(",").map((o) => o.trim()).filter(Boolean),
  staticDir: env.STATIC_DIR ? resolve(env.STATIC_DIR) : undefined,
  vapidPublic: vapidReady ? vapidPublic : null,
  trustProxy: env.TRUST_PROXY === "1",
  jobToken: env.JOB_TOKEN || env.AMPLE_JOB_TOKEN || null,
  backupDir: env.BACKUP_DIR ? resolve(env.BACKUP_DIR) : null,
});

const server = createServer((req, res) => {
  app.handle(req, res).catch((error) => {
    console.error(error);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  });
});
server.listen(port, env.HOST ?? "0.0.0.0", () => console.log(`Comunidad de Rubicon en http://localhost:${port}`));

// Revisa los avisos diarios cada 5 minutos.
const timer = setInterval(() => void app.remind().catch((error) => console.error(error)), 5 * 60000);

function stop() {
  clearInterval(timer);
  server.close(() => {
    store.close();
    process.exit(0);
  });
}
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
