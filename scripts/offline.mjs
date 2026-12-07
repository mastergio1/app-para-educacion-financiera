import { createHash } from "node:crypto";
import { relative, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readdir, readFile, writeFile } from "node:fs/promises";

const dir = new URL(
  process.argv[2] === "dist-editorial" ? "../dist-editorial/" : "../dist/",
  import.meta.url,
);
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
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(version).then(async cache => {
    const hit = await cache.match(event.request.mode === 'navigate' ? 'index.html' : event.request, { ignoreVary: true });
    return hit || fetch(event.request);
  }));
});
`,
);
