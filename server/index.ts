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
 *   VAPID_FILE        sin las dos claves anteriores: archivo donde el servidor crea y guarda las suyas
 *                     la primera vez (en el disco persistente, p. ej. /data/vapid.json)
 *   JOB_TOKEN         clave de POST /api/tareas (en Ample se usa AMPLE_JOB_TOKEN)
 *   BACKUP_DIR        carpeta de la copia diaria de la base, hecha por POST /api/tareas
 *   TRUST_PROXY=1     detrás de un proxy (Render, Railway, Fly…): usa la dirección real del cliente
 *   ANY_DAY=1         acepta cualquier fecha de «hoy» (solo pruebas y demostraciones)
 *   PLUS_SECRET_FILE  archivo donde el servidor crea y guarda la clave que firma los comprobantes Plus
 *                     (en el disco persistente, p. ej. /data/plus.key). Sin él, la clave dura hasta reiniciar.
 *   PLUS_WHATSAPP     número de WhatsApp para comprar códigos Plus, solo dígitos con código de país
 *   PLUS=1            habilita las rutas de Plus
 *   CUENTA_SECRET_FILE archivo donde el servidor crea y guarda la clave de las huellas de correo y las sesiones
 *                     del guardado con correo (en el disco persistente, p. ej. /data/cuenta.key)
 *   AMPLE_EMAIL_URL, AMPLE_EMAIL_TOKEN, AMPLE_EMAIL_FROM   envío de los códigos por correo (los pone Ample).
 *                     Sin ellos, el guardado con correo aparece como «todavía no disponible».
 *   PULSO_SERVICIO=1   permite altas del boletín externo. Desactivado por defecto, independiente de CUENTAS.
 *   CUENTAS=1         habilita las rutas del guardado con correo
 *   CUENTA_CODIGOS_ARCHIVO  solo pruebas: sin correo, los códigos se anotan en ese archivo
 */
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import webpush from "web-push";
import { createApp } from "./app.ts";
import type { Sender } from "./app.ts";
import { openStore } from "./store.ts";
import { openPlus } from "./plus.ts";
import { codeEmail, openCuentas } from "./cuenta.ts";
import type { Mailer } from "./cuenta.ts";

const env = process.env;
const port = Number(env.PORT ?? 8787);
const dbPath = env.DB_PATH ?? "./datos/comunidad.db";
if (dbPath !== ":memory:") mkdirSync(dirname(resolve(dbPath)), { recursive: true });

/** Claves de los avisos: de las variables o, si no están, del archivo VAPID_FILE (se crean la primera vez). */
function vapidKeys(): { publicKey: string; privateKey: string } | null {
  if (env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) return { publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY };
  if (!env.VAPID_FILE) return null;
  const file = resolve(env.VAPID_FILE);
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const keys = webpush.generateVAPIDKeys();
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(keys), { mode: 0o600 });
  console.log("Claves de avisos creadas y guardadas en VAPID_FILE.");
  return keys;
}
const vapid = vapidKeys();
const vapidPublic = vapid?.publicKey ?? null;
const vapidReady = vapid !== null;
if (vapid) webpush.setVapidDetails(env.VAPID_SUBJECT ?? "mailto:avisos@example.org", vapid.publicKey, vapid.privateKey);
else console.warn("Sin claves VAPID: los avisos están desactivados (npm run servidor:claves).");

const send: Sender = async (target, notice) => {
  if (!vapidReady) return "error";
  try {
    // Con tiempo máximo: un servicio de avisos que no responde no deja colgados los demás envíos.
    await webpush.sendNotification(target, JSON.stringify(notice), { TTL: 6 * 3600, urgency: "normal", timeout: 10_000 });
    return "ok";
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode;
    return status === 404 || status === 410 ? "gone" : "error";
  }
};

const store = openStore(dbPath);

/** Clave que firma los comprobantes Plus: del archivo PLUS_SECRET_FILE (se crea la primera vez). */
function plusSecret() {
  if (!env.PLUS_SECRET_FILE) {
    console.warn("Sin PLUS_SECRET_FILE: los comprobantes Plus dejan de valer al reiniciar (la app los renueva sola).");
    return randomBytes(32);
  }
  const file = resolve(env.PLUS_SECRET_FILE);
  if (existsSync(file)) return Buffer.from(readFileSync(file, "utf8").trim(), "base64url");
  const secret = randomBytes(32);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, secret.toString("base64url"), { mode: 0o600 });
  console.log("Clave de los comprobantes Plus creada y guardada en PLUS_SECRET_FILE.");
  return secret;
}
const plus = env.PLUS === "1" ? openPlus(store.db, plusSecret()) : null;
/** Clave de las huellas de correo: del archivo CUENTA_SECRET_FILE (se crea la primera vez). */
function cuentaSecret() {
  if (!env.CUENTA_SECRET_FILE) {
    console.warn("Sin CUENTA_SECRET_FILE: las cuentas con correo no se reconocen tras reiniciar.");
    return randomBytes(32);
  }
  const file = resolve(env.CUENTA_SECRET_FILE);
  if (existsSync(file)) return Buffer.from(readFileSync(file, "utf8").trim(), "base64url");
  const secret = randomBytes(32);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, secret.toString("base64url"), { mode: 0o600 });
  console.log("Clave del guardado con correo creada y guardada en CUENTA_SECRET_FILE.");
  return secret;
}
const cuentas = env.CUENTAS === "1" ? openCuentas(store.db, cuentaSecret()) : null;

/** Envía el código con el correo de Ample, si la app lo tiene. */
const mailer: Mailer | null = !cuentas ? null :
  env.AMPLE_EMAIL_URL && env.AMPLE_EMAIL_TOKEN
    ? async (to, code) => {
        try {
          const res = await fetch(env.AMPLE_EMAIL_URL!, {
            method: "POST",
            redirect: "error",
            headers: { authorization: `Bearer ${env.AMPLE_EMAIL_TOKEN}`, "content-type": "application/json" },
            body: JSON.stringify({ ...(env.AMPLE_EMAIL_FROM ? { from: env.AMPLE_EMAIL_FROM } : {}), to: [to], ...codeEmail(code), idempotency_key: `codigo-${randomBytes(9).toString("base64url")}` }),
            signal: AbortSignal.timeout(10_000),
          });
          if (!res.ok) console.error("El correo no aceptó el código:", res.status);
          return res.ok;
        } catch {
          console.error("No se pudo enviar el código.");
          return false;
        }
      }
    : env.CUENTA_CODIGOS_ARCHIVO && /^(127\.0\.0\.1|localhost|::1)$/.test(env.HOST ?? "")
      ? // Solo para pruebas: los códigos se anotan en un archivo en vez de enviarse.
        async (to, code) => {
          appendFileSync(resolve(env.CUENTA_CODIGOS_ARCHIVO!), JSON.stringify({ to, code }) + "\n");
          return true;
        }
      : null;
if (env.CUENTA_CODIGOS_ARCHIVO && !/^(127\.0\.0\.1|localhost|::1)$/.test(env.HOST ?? ""))
  console.warn("CUENTA_CODIGOS_ARCHIVO se ignora: solo vale con HOST local (pruebas).");
if (cuentas && !mailer) console.warn("Sin correo configurado: el guardado con correo aparece como no disponible.");
const plusContact = /^\d{8,15}$/.test(env.PLUS_WHATSAPP ?? "") ? env.PLUS_WHATSAPP! : null;
const app = createApp({
  store,
  send,
  pulso: env.PULSO_SERVICIO === "1" ? { modo: "servicio", send: fetch } : undefined,
  anyDay: env.ANY_DAY === "1",
  origins: (env.ALLOWED_ORIGINS ?? "").split(",").map((o) => o.trim()).filter(Boolean),
  staticDir: env.STATIC_DIR ? resolve(env.STATIC_DIR) : undefined,
  vapidPublic: vapidReady ? vapidPublic : null,
  trustProxy: env.TRUST_PROXY === "1",
  flyProxy: Boolean(env.FLY_APP_NAME),
  jobToken: env.JOB_TOKEN || env.AMPLE_JOB_TOKEN || null,
  backupDir: env.BACKUP_DIR ? resolve(env.BACKUP_DIR) : null,
  plus,
  plusContact,
  cuentas,
  mailer,
});

const server = createServer((req, res) => {
  app.handle(req, res).catch((error) => {
    // Un cliente que corta la conexión no es un error del servidor: no llena el registro.
    const aborted = (error as { code?: string }).code === "ECONNRESET" || (error as Error).message === "aborted";
    if (!aborted) console.error("Error al procesar la petición.");
    if (!res.headersSent) res.writeHead(500);
    res.end();
  });
});
// Pedidos lentos a propósito no retienen conexiones: 10 s para las cabeceras y 15 s en total.
server.headersTimeout = 10_000;
server.requestTimeout = 15_000;
server.maxConnections = 2000;
server.listen(port, env.HOST ?? "0.0.0.0", () => console.log(`Comunidad de Rubicon en http://localhost:${port}`));

// Revisa los avisos diarios cada 5 minutos.
const timer = setInterval(() => void app.remind().catch(() => console.error("No se pudieron procesar los avisos.")), 5 * 60000);

function stop() {
  clearInterval(timer);
  server.close(() => {
    store.close();
    process.exit(0);
  });
  server.closeIdleConnections();
  // Si una conexión no termina, se corta a los 10 s; la base (WAL) queda consistente igual.
  setTimeout(() => {
    server.closeAllConnections();
    store.close();
    process.exit(0);
  }, 10_000).unref();
}
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
