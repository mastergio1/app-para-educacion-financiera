import { publicFile } from "../server/publicFiles.ts";
import { createHash } from "node:crypto";
import { relative, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readdir, readFile, writeFile } from "node:fs/promises";

const target = process.argv[2] ?? "dist";
if (!/^dist(-[a-z]+)?$/.test(target)) throw new Error(`Carpeta de salida no válida: ${target}`);
const dir = new URL(`../${target}/`, import.meta.url);
const entries = await readdir(dir, { recursive: true, withFileTypes: true });
const files = entries
  .filter((entry) => entry.isFile() && entry.name !== "sw.js")
  .map((entry) =>
    relative(fileURLToPath(dir), join(entry.parentPath, entry.name)).replaceAll(
      "\\",
      "/",
    ),
  )
  .sort();
if (files.some(file => !publicFile.test(file))) {
  throw new Error("Hay un archivo fuera de la lista de recursos públicos. Revisa la compilación.");
}
const hash = createHash("sha256");
for (const path of files)
  hash.update(path).update(await readFile(new URL(path, dir)));
const cache = "rubicon-aula-" + hash.digest("hex").slice(0, 16);
await writeFile(
  new URL("sw.js", dir),
  `
const version = ${JSON.stringify(cache)};
const assets = ${JSON.stringify(files)};
self.addEventListener('install', event => event.waitUntil(
  caches.open(version).then(cache => cache.addAll(assets)).then(() => self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('rubicon-aula-') && key !== version)
    .map(key => caches.delete(key)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.includes('/api/')) return;
  event.respondWith(caches.open(version).then(async cache => {
    const hit = await cache.match(event.request.mode === 'navigate' ? 'index.html' : event.request, { ignoreVary: true });
    return hit || fetch(event.request);
  }));
});
// Avisos de la comunidad: recordatorio diario y ánimos de amigos.
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (error) { data = {}; }
  if (!data || typeof data !== 'object') data = {};
  const title = data.title || 'Monikul by Rubicon Lab';
  event.waitUntil(self.registration.showNotification(title, {
    body: data.body || 'Tu reto de hoy te espera.',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: data.tag || 'rubicon',
    data: { url: data.url || './' },
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  // Solo las dos rutas que emite el servidor. Un aviso antiguo o incompleto vuelve a Inicio.
  const path = event.notification.data?.url;
  const target = new URL(path === './#reto' || path === './#comunidad' ? path : './', self.registration.scope).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const client of list) if ('focus' in client && 'navigate' in client) return client.navigate(target).then(c => (c || client).focus()).catch(() => self.clients.openWindow(target));
    return self.clients.openWindow(target);
  }));
});
`,
);
