import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openStore } from "../server/store.ts";
import { openCuentas } from "../server/cuenta.ts";
import { createApp } from "../server/app.ts";
import { reportScreen, reportError } from "../src/report.ts";

const date = (day: number) => new Date(Date.UTC(2026, 0, 1) + day * 86400000);
const lesson = { "rubicon:saldos:v1:lesson-1": "1" };

test("las cuatro operaciones comprueban vigencia antes de la limpieza periódica", t => {
  const store = openStore(":memory:");
  t.after(() => store.close());
  const accounts = openCuentas(store.db, randomBytes(32));
  for (const action of ["leave", "remove", "write", "read"] as const) {
    const email = action + "@example.test";
    const login = (day: number) => accounts.enter(email, accounts.code(email, date(day)), date(day));
    const { token } = login(0);
    accounts.write(token, lesson, date(0));
    assert.throws(() => action === "write" ? accounts.write(token, {}, date(181))
      : accounts[action](token, date(181)), { status: 401 });
    assert.deepEqual(login(182).progreso?.datos, lesson);
  }
});

test("se conservan dos años desde el último ingreso o lectura, incluso sin cambios", t => {
  const store = openStore(":memory:");
  t.after(() => store.close());
  const accounts = openCuentas(store.db, randomBytes(32));
  const login = (email: string, day: number) => accounts.enter(email, accounts.code(email, date(day)), date(day));
  const emails = ["lee@example.test", "entra@example.test", "inactiva@example.test"];
  const sessions = emails.map(email => login(email, 0));
  for (const { token } of sessions) accounts.write(token, lesson, date(0));
  for (const day of [150, 300, 450, 600, 729]) accounts.read(sessions[0].token, date(day));
  login(emails[1], 729);
  accounts.purge(date(731));
  assert.deepEqual(emails.map(email => login(email, 731).progreso?.datos), [lesson, lesson, undefined]);
});

test("al leer una copia histórica solo se devuelven claves de aprendizaje", t => {
  const store = openStore(":memory:");
  t.after(() => store.close());
  const accounts = openCuentas(store.db, randomBytes(32));
  const email = "copia@example.test";
  const login = () => accounts.enter(email, accounts.code(email, date(0)), date(0));
  const { token } = login();
  const legacy = JSON.stringify({ ...lesson, "rubicon:docente:filas": "local", "rubicon:cuenta:v1": "local" });
  store.db.prepare("update cuentas set progreso = ?").run(legacy);
  assert.deepEqual(accounts.read(token, date(1))?.datos, lesson);
  assert.deepEqual(login().progreso?.datos, lesson);
  assert.equal(store.db.prepare("select progreso from cuentas").get()?.progreso, legacy);
});

test("un reporte voluntario solo usa categorías fijas", () => {
  assert.equal(reportScreen("#curso/ejemplo?etiqueta=local"), "#curso");
  assert.equal(reportScreen("#desconocido"), "Otra pantalla");
  assert.equal(reportScreen(""), "#inicio");
  assert.equal(reportError("TypeError: datos del ejemplo"), "TypeError");
  assert.equal(reportError("texto de ejemplo"), "Error de pantalla");
});

test("la API diferencia permisos de lectura y escritura y protege archivos locales", async t => {
  const store = openStore(":memory:");
  const dir = mkdtempSync(join(tmpdir(), "monikul-publico-"));
  mkdirSync(join(dir, "assets"));
  writeFileSync(join(dir, "index.html"), "Inicio");
  writeFileSync(join(dir, "nota.txt"), "borrador");
  writeFileSync(join(dir, "assets", "app.js.map"), "{}");
  symlinkSync(join(dir, "nota.txt"), join(dir, "assets", "prueba.js"));
  const allowed = "https://aula.example.test";
  const app = createApp({store, staticDir:dir, send: async () => "error", origins:[allowed]});
  const server = createServer((req, res) => void app.handle(req, res));
  t.after(async () => {
    await new Promise<void>(resolve => server.close(() => resolve()));
    store.close();
    rmSync(dir, { recursive:true, force:true });
  });
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const base = "http://127.0.0.1:" + address.port;
  const post = (origin:string) => fetch(base + "/api/jugadores", {
    method:"POST", headers: {origin, "content-type":"application/json"}, body:"{}",
  });
  for (const origin of ["null", "https://otro.example.test"]) {
    const res = await post(origin);
    assert.equal(res.status, 403);
    assert.equal(res.headers.get("access-control-allow-origin"), null);
    assert.equal(res.headers.get("cache-control"), "no-store");
  }
  const accepted = await post(allowed);
  assert.equal(accepted.status, 400, "un origen permitido llega a validar el JSON");
  assert.equal(accepted.headers.get("access-control-allow-origin"), allowed);
  assert.equal((await post(base)).status, 400);
  for (const file of ["nota.txt", "assets/app.js.map", "assets/prueba.js", "assets/ausente.js", "manifest.webmanifest", "licenses/falta.txt"]) {
    assert.equal((await fetch(base + "/" + file)).status, 404);
  }
  const missing = await fetch(base + "/assets/ausente.js", {method:"HEAD"});
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get("cache-control"), "no-store");
  assert.equal(await (await fetch(base + "/aprende")).text(), "Inicio");
  assert.equal(await (await fetch(base)).text(), "Inicio");
});
