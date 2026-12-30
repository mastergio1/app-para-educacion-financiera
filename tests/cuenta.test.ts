import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { createApp } from "../server/app.ts";
import { cleanProgress, codeEmail, normalizeEmail, openCuentas } from "../server/cuenta.ts";
import { openStore } from "../server/store.ts";

async function start(opts: { noMail?: boolean; failMail?: boolean } = {}) {
  const store = openStore(":memory:");
  const cuentas = openCuentas(store.db, randomBytes(32));
  const inbox: { to: string; code: string }[] = [];
  const app = createApp({
    store,
    send: async () => "ok",
    anyDay: true,
    cuentas,
    mailer: opts.noMail ? null : async (to, code) => {
      if (opts.failMail) return false;
      inbox.push({ to, code });
      return true;
    },
  });
  const server = createServer((req, res) => void app.handle(req, res));
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  async function call(method: string, path: string, body?: unknown, token?: string) {
    const res = await fetch(base + path, {
      method,
      headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, data: text ? JSON.parse(text) : null };
  }
  return { call, inbox, store, close: () => new Promise<void>((r) => server.close(() => r())) };
}

test("los correos se normalizan y los que no lo parecen se rechazan", () => {
  assert.equal(normalizeEmail("  Ana.Perez@Ejemplo.COM "), "ana.perez@ejemplo.com");
  assert.equal(normalizeEmail("ana@ejemplo"), null);
  assert.equal(normalizeEmail("sin arroba.com"), null);
  assert.equal(normalizeEmail(42), null);
  assert.match(codeEmail("123456").subject, /123456/);
});

test("el progreso guardado solo lleva claves «rubicon:» con texto", () => {
  assert.deepEqual(cleanProgress({ "rubicon:juego:v1": "{}", otra: "x", "rubicon:mal": 3 }), { "rubicon:juego:v1": "{}" });
  for (const key of ["cuenta:v1", "comunidad:v1", "plus:v1", "plus-prueba:v1", "docente:filas", "juego:v1:respaldo", "juego:v1:respaldo-anterior", "ronda:v1"]) {
    assert.deepEqual(cleanProgress({ ["rubicon:" + key]: "local", "rubicon:juego:v1": "{}" }), { "rubicon:juego:v1": "{}" });
  }
  assert.throws(() => cleanProgress([]), /formato/);
  assert.throws(() => cleanProgress({ "rubicon:grande": "x".repeat(300 * 1024) }), /demasiado grande/);
});

test("con el código del correo se guarda el progreso y vuelve en otro teléfono", async () => {
  const s = await start();
  try {
    assert.deepEqual((await s.call("GET", "/api/cuenta/info")).data, { correo: true });
    assert.equal((await s.call("POST", "/api/cuenta/codigo", { correo: "no-es-correo" })).status, 400);
    assert.equal((await s.call("POST", "/api/cuenta/codigo", { correo: "Ana@Ejemplo.com" })).status, 200);
    const { code } = s.inbox[0];
    assert.equal(s.inbox[0].to, "ana@ejemplo.com");
    assert.match(code, /^\d{6}$/);
    // Un código equivocado no entra; el correcto sí, una sola vez.
    const wrong = code === "000000" ? "111111" : "000000";
    assert.equal((await s.call("POST", "/api/cuenta/entrar", { correo: "ana@ejemplo.com", codigo: wrong })).status, 400);
    const first = await s.call("POST", "/api/cuenta/entrar", { correo: "ana@ejemplo.com", codigo: code });
    assert.equal(first.status, 200);
    assert.equal(first.data.nueva, true);
    assert.equal(first.data.progreso, null);
    assert.equal((await s.call("POST", "/api/cuenta/entrar", { correo: "ana@ejemplo.com", codigo: code })).status, 400);
    const datos = { "rubicon:ubicacion:v1": '{"version":1,"level":3}', "rubicon:juego:v1": '{"introDone":"2026-12-20"}' };
    const saved = await s.call("PUT", "/api/cuenta/progreso", { datos }, first.data.token);
    assert.equal(saved.status, 200);
    // Otro teléfono: mismo correo, código nuevo, y el progreso vuelve.
    await s.call("POST", "/api/cuenta/codigo", { correo: "ana@ejemplo.com" });
    const second = await s.call("POST", "/api/cuenta/entrar", { correo: " ANA@ejemplo.com", codigo: s.inbox[1].code });
    assert.equal(second.data.nueva, false);
    assert.deepEqual(second.data.progreso.datos, datos);
    assert.equal(second.data.progreso.fecha, saved.data.fecha);
    // El correo no queda guardado en la base: solo su huella.
    const raw = JSON.stringify(s.store.db.prepare("select * from cuentas").all());
    assert.doesNotMatch(raw, /ejemplo/);
    // Salir cierra solo esa sesión; borrar la cuenta borra la copia.
    assert.equal((await s.call("POST", "/api/cuenta/salir", undefined, first.data.token)).status, 204);
    assert.equal((await s.call("GET", "/api/cuenta/progreso", undefined, first.data.token)).status, 401);
    assert.equal((await s.call("GET", "/api/cuenta/progreso", undefined, second.data.token)).status, 200);
    assert.equal((await s.call("DELETE", "/api/cuenta", undefined, second.data.token)).status, 204);
    assert.equal((await s.call("GET", "/api/cuenta/progreso", undefined, second.data.token)).status, 401);
  } finally {
    await s.close();
  }
});

test("el código admite 5 intentos y se pueden pedir 4 por hora", async () => {
  const s = await start();
  try {
    await s.call("POST", "/api/cuenta/codigo", { correo: "leo@ejemplo.com" });
    const { code } = s.inbox[0];
    const wrong = code === "000000" ? "111111" : "000000";
    for (let i = 0; i < 4; i++) assert.equal((await s.call("POST", "/api/cuenta/entrar", { correo: "leo@ejemplo.com", codigo: wrong })).status, 400);
    const last = await s.call("POST", "/api/cuenta/entrar", { correo: "leo@ejemplo.com", codigo: wrong });
    assert.match(last.data.error, /Demasiados intentos/);
    // Agotados los intentos, ni el código correcto entra.
    assert.equal((await s.call("POST", "/api/cuenta/entrar", { correo: "leo@ejemplo.com", codigo: code })).status, 400);
    for (let i = 0; i < 3; i++) assert.equal((await s.call("POST", "/api/cuenta/codigo", { correo: "leo@ejemplo.com" })).status, 200);
    assert.equal((await s.call("POST", "/api/cuenta/codigo", { correo: "leo@ejemplo.com" })).status, 429);
  } finally {
    await s.close();
  }
});

test("sin correo configurado el guardado se anuncia como no disponible", async () => {
  const s = await start({ noMail: true });
  try {
    assert.deepEqual((await s.call("GET", "/api/cuenta/info")).data, { correo: false });
    assert.equal((await s.call("POST", "/api/cuenta/codigo", { correo: "ana@ejemplo.com" })).status, 503);
  } finally {
    await s.close();
  }
  const f = await start({ failMail: true });
  try {
    assert.equal((await f.call("POST", "/api/cuenta/codigo", { correo: "ana@ejemplo.com" })).status, 502);
  } finally {
    await f.close();
  }
});

test("una sesión sin uso en 180 días deja de valer", () => {
  const store = openStore(":memory:");
  try {
    const cuentas = openCuentas(store.db, randomBytes(32));
    const start = new Date("2026-01-01T12:00:00Z");
    const code = cuentas.code("ana@ejemplo.com", start);
    const { token } = cuentas.enter("ana@ejemplo.com", code, start);
    assert.equal(cuentas.read(token, new Date("2026-06-01T12:00:00Z")), null);
    // 172 días después de ese uso (323 desde que entró) todavía vale: cada uso renueva el plazo.
    assert.equal(cuentas.read(token, new Date("2026-11-20T12:00:00Z")), null);
    // 181 días después del último uso ya no entra, y la sesión queda borrada.
    assert.throws(() => cuentas.read(token, new Date("2027-05-20T12:00:00Z")), /Vuelve a entrar/);
    assert.throws(() => cuentas.read(token, new Date("2026-11-21T12:00:00Z")), /Vuelve a entrar/);
  } finally {
    store.close();
  }
});

test("el servidor tiene un tope de correos con código por hora", async () => {
  const store = openStore(":memory:");
  const cuentas = openCuentas(store.db, randomBytes(32));
  let sent = 0;
  const app = createApp({
    store,
    send: async () => "ok",
    anyDay: true,
    cuentas,
    codeTotalLimit: 3,
    mailer: async () => {
      sent++;
      return true;
    },
  });
  const server = createServer((req, res) => void app.handle(req, res));
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try {
    const statuses: number[] = [];
    for (let i = 0; i < 5; i++) {
      const res = await fetch(base + "/api/cuenta/codigo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ correo: `persona${i}@ejemplo.com` }),
      });
      statuses.push(res.status);
    }
    assert.deepEqual(statuses, [200, 200, 200, 429, 429]);
    assert.equal(sent, 3);
    // Pedidos que no envían correo (tope por correo) no gastan el tope general.
  } finally {
    await new Promise<void>((r) => server.close(() => r()));
  }
});

test("los pedidos que no envían correo no gastan el tope general", async () => {
  const store = openStore(":memory:");
  const cuentas = openCuentas(store.db, randomBytes(32));
  let sent = 0;
  const app = createApp({
    store,
    send: async () => "ok",
    anyDay: true,
    cuentas,
    codeTotalLimit: 6,
    codeLimit: 100,
    mailer: async () => {
      sent++;
      return true;
    },
  });
  const server = createServer((req, res) => void app.handle(req, res));
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const ask = (correo: string) =>
    fetch(base + "/api/cuenta/codigo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ correo }) });
  try {
    // 10 pedidos para el mismo correo: solo 4 salen (tope por correo), el resto no gasta el tope general.
    for (let i = 0; i < 10; i++) await ask("victima@ejemplo.com");
    assert.equal(sent, 4);
    assert.equal((await ask("otra@ejemplo.com")).status, 200);
    assert.equal((await ask("otra2@ejemplo.com")).status, 200);
    assert.equal(sent, 6);
  } finally {
    await new Promise<void>((r) => server.close(() => r()));
  }
});
