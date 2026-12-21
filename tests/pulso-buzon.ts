/** Servidor desechable para probar la interfaz. No lee variables del entorno ni usa la red externa. */
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { existsSync, realpathSync } from "node:fs";
import { basename, resolve } from "node:path";
import { createApp } from "../server/app.ts";
import { openStore } from "../server/store.ts";

const [, , build, port = "8797", flag] = process.argv;
if (!build || !existsSync(resolve(build, "index.html")) ||
    !/^dist(-[a-zA-Z0-9_-]+)?$/.test(basename(realpathSync(build))) || !existsSync(resolve(build, "assets"))) {
  throw new Error("Indica la carpeta de la compilación de prueba y, opcionalmente, el puerto.");
}

let fail = flag === "--fallo-inicial";
const mailbox = new Map<string, { token: string; delivered: Set<string> }>();
const editions = [
  ["diaria", "Edición diaria"],
  ["sabado", "Resumen semanal"],
  ["domingo", "Apple · Análisis completo del domingo"],
];
const store = openStore(":memory:");
const app = createApp({
  store, send: async () => "error", staticDir: resolve(build),
  pulso: {
    modo: "prueba",
    send: async (_, init) => {
      if (fail) {
        fail = false;
        return new Response(null, { status: 503 });
      }
      const { email } = JSON.parse(String(init.body));
      if (!email.endsWith("@example.test")) throw new Error("Solo direcciones de prueba");
      const existing = mailbox.has(email);
      if (!existing) mailbox.set(email, { token: randomUUID(), delivered: new Set() });
      console.log("Bienvenidas en el buzón local:", mailbox.size);
      return Response.json({ estado: existing ? "ya_suscrito" : "suscrito" });
    },
  },
});
const server = createServer((req, res) => {
  const host = "127.0.0.1:" + port;
  if (req.headers.host !== host) return res.writeHead(403).end();
  const path = req.url ?? "";
  if (path.startsWith("/api/buzon-prueba")) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "same-origin");
    res.setHeader("Content-Security-Policy", "default-src 'none'; form-action 'self'; frame-ancestors 'none'");
    const head = '<!doctype html><html lang="es"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Buzón local</title><h1>Buzón de prueba</h1>';
    if (req.method === "GET" && path === "/api/buzon-prueba") {
      const messages = [...mailbox.values()].map(({token, delivered}) =>
        `<p>Bienvenida a El Pulso · Simulación sin correo real</p>
         <ul>${editions.filter(([id]) => delivered.has(id)).map(([id, title]) =>
           `<li><a href="/#el-pulso/muestra-${id}">${title}</a></li>`).join("")}</ul>
         <form method="post" action="/api/buzon-prueba/baja/${token}"><button>Dar de baja</button></form>`);
      return res.end(head + (messages.join("") || "<p>Buzón vacío.</p>") +
        '<h2>Reloj de prueba</h2><p>Entrega una muestra por edición a cada alta activa en memoria.</p>' +
        editions.map(([id, title]) =>
          `<form method="post" action="/api/buzon-prueba/simular/${id}"><button>Simular · ${title}</button></form>`).join(""));
    }
    if (req.method === "POST" && req.headers.origin === "http://" + host) {
      for (const [id] of editions) {
        if (path !== "/api/buzon-prueba/simular/" + id) continue;
        let count = 0;
        for (const {delivered} of mailbox.values()) {
          if (!delivered.has(id)) count++;
          delivered.add(id);
        }
        console.log("Entregas simuladas", id, count);
        return res.writeHead(303, {location: "/api/buzon-prueba"}).end();
      }
      for (const [email, {token}] of mailbox) {
        if (path !== "/api/buzon-prueba/baja/" + token) continue;
        mailbox.delete(email);
        return res.end(head + "Baja de prueba confirmada. No se envió ningún correo.");
      }
    }
    return res.writeHead(404).end();
  }
  if (!["/api/pulso/estado", "/api/pulso/suscribir"].includes(path) &&
      (!/^\/(?:assets\/[^/?]+|licenses\/[^/?]+|[\w.-]*)$/.test(path) || !["GET", "HEAD"].includes(req.method ?? "")))
    return res.writeHead(404).end();
  void app.handle(req, res);
});
server.listen(Number(port), "127.0.0.1", () => console.log("Buzón de prueba en http://127.0.0.1:" + port));
server.on("close", () => store.close());
