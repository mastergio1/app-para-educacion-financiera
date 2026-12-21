import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../server/app.ts";
import type { Pulso } from "../server/pulso.ts";
import { openStore } from "../server/store.ts";

const request = { email: "lector@example.test", consentimiento: true, modo: "prueba" };

async function start(t: TestContext, pulso?: Pulso, now?: () => Date) {
  const store = openStore(":memory:");
  const app = createApp({ store, send: async () => "error", pulso, now, origins: ["https://otro.test"] });
  const server = createServer((req, res) => void app.handle(req, res));
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(async () => {
    await new Promise<void>(resolve => server.close(() => resolve()));
    store.close();
  });
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const origin = "http://127.0.0.1:" + address.port;
  const base = origin + "/api/pulso/";
  return {
    status: () => fetch(base + "estado"),
    post: (data = request, headers: Record<string, string> = {}) =>
      fetch(base + "suscribir", { method: "POST", headers: { "content-type": "application/json", origin, ...headers }, body: JSON.stringify(data) }),
  };
}

test("Pulso apagado por defecto y estado sin caché", async t => {
  const app = await start(t);
  const state = await app.status();
  assert.equal(state.headers.get("cache-control"), "no-store");
  assert.deepEqual(await state.json(), { activo: false });
  assert.equal((await app.post()).status, 503);
});

test("El Pulso exige origen propio, consentimiento, modo coincidente y dirección válida de prueba", async t => {
  let sends = 0;
  const app = await start(t, { modo: "prueba", send: async () => { sends++; return Response.json({}); } });
  assert.deepEqual(await (await app.status()).json(), { activo: true, modo: "prueba" });
  const other = await app.post(request, { origin: "https://otro.test" });
  assert.equal(other.status, 403);
  assert.equal(other.headers.get("access-control-allow-origin"), null);
  assert.equal((await app.post(request, { "content-type": "text/plain" })).status, 415);
  assert.equal((await app.post({ ...request, consentimiento: false })).status, 400);
  assert.equal((await app.post({ ...request, modo: "servicio" })).status, 409);
  for (const email of ["sin-dominio", "mal..escrito@example.test", "lector@example.org"])
    assert.equal((await app.post({ ...request, email })).status, 400);
  assert.equal(sends, 0);
});

test("Un 503 permite reintento manual. Alta y repetición son indistinguibles y la bienvenida es única", async t => {
  const seen: { url: string; init: RequestInit }[] = [];
  const mailbox = new Set<string>();
  const app = await start(t, { modo: "prueba", send: async (url, init) => {
    seen.push({ url, init });
    if (seen.length === 1) return new Response(request.email, { status: 503 });
    const { email } = JSON.parse(String(init.body));
    const existing = mailbox.has(email);
    mailbox.add(email);
    return Response.json({ estado: existing ? "ya_suscrito" : "suscrito", mensaje: email });
  } });
  const first = await app.post();
  assert.equal(first.status, 503);
  assert.ok(!(await first.text()).includes(request.email));
  assert.equal(seen.length, 1);
  for (let n = 0; n < 2; n++) {
    const response = await app.post({ ...request, email: " Lector@EXAMPLE.test " }, { authorization: "Bearer prueba" });
    assert.equal(response.status, 202);
    assert.deepEqual(await response.json(), { estado: "recibido" });
  }
  assert.equal(mailbox.size, 1);
  for (const { url, init } of seen) {
    assert.equal(url, "https://enjambre-motor.onrender.com/api/suscribir");
    assert.deepEqual(JSON.parse(String(init.body)), { email: request.email, origen: "web" });
    assert.deepEqual(init.headers, { "content-type": "application/json" });
    assert.equal(init.credentials, "omit");
    assert.equal(init.redirect, "error");
    assert.ok(init.signal);
  }
});

test("Errores y respuestas inesperadas del proveedor nunca confirman alta", async t => {
  let n = 0;
  const app = await start(t, { modo: "prueba", send: async () => {
    if (++n === 1) throw new Error(request.email);
    return n === 2 ? new Response("incompleto") : Response.json({ estado: "pendiente" });
  } });
  for (let i = 0; i < 3; i++) {
    const result = await app.post();
    assert.equal(result.status, 503);
    assert.ok(!(await result.text()).includes(request.email));
  }
});

test("Límites independientes por dirección normalizada y conexión, incluso sin cuenta", async t => {
  let time = 0;
  const app = await start(t, { modo: "prueba", send: async () => Response.json({ estado: "suscrito" }) }, () => new Date(time));
  for (let n = 0; n < 3; n++) assert.equal((await app.post()).status, 202);
  assert.equal((await app.post({ ...request, email: request.email.toUpperCase() })).status, 429);
  for (let n = 0; n < 6; n++) assert.equal((await app.post({ ...request, email: n + request.email })).status, 202);
  assert.equal((await app.post({ ...request, email: "otra@example.test" })).status, 429);
  time += 60000;
  assert.equal((await app.post()).status, 429);
  time += 600000;
  assert.equal((await app.post()).status, 202);
});
