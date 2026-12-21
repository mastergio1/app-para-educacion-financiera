import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { createApp } from "../server/app.ts";
import { openPlus } from "../server/plus.ts";
import { openStore } from "../server/store.ts";
import {
  extend,
  formatRandom,
  longDate,
  normalizeCode,
  normalizeKey,
  plusStatus,
  priceFor,
} from "../src/plus/plusRules.ts";

async function start(opts: { plusMissLimit?: number; trialLimit?: number; contact?: string | null; noPlus?: boolean } = {}) {
  const store = openStore(":memory:");
  const plus = opts.noPlus ? null : openPlus(store.db, randomBytes(32));
  const app = createApp({
    store,
    send: async () => "ok",
    anyDay: true,
    plus,
    plusContact: opts.contact ?? null,
    plusMissLimit: opts.plusMissLimit,
    trialLimit: opts.trialLimit,
  });
  const server = createServer((req, res) => void app.handle(req, res));
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  async function call(method: string, path: string, body?: unknown) {
    const res = await fetch(base + path, {
      method,
      headers: { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, data: text ? JSON.parse(text) : null };
  }
  return { call, plus, store, close: () => new Promise<void>((r) => server.close(() => r())) };
}

test("los códigos y las claves aceptan minúsculas, espacios y guiones, y rechazan letras confusas", () => {
  assert.equal(normalizeCode("rub-abcd efgh-jk2m"), "RUB-ABCD-EFGH-JK2M");
  assert.equal(normalizeCode("ABCDEFGHJK2M"), "RUB-ABCD-EFGH-JK2M");
  assert.equal(normalizeCode("RUB-ABCD-EFGH-JK2"), null);
  // La O, la I, el 0 y el 1 no existen en el alfabeto: se confunden al copiarlos a mano.
  assert.equal(normalizeCode("RUB-ABCD-EFGH-JK0M"), null);
  assert.equal(normalizeKey("plus-abcd-efgh-jkmn-pqrs"), "PLUS-ABCD-EFGH-JKMN-PQRS");
  assert.equal(normalizeKey("RUB-ABCD-EFGH-JK2M"), null);
  assert.equal(normalizeCode(42), null);
  const made = formatRandom("RUB", (n) => new Uint8Array(randomBytes(n)));
  assert.match(made, /^RUB-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.equal(normalizeCode(made), made);
  assert.match(formatRandom("PLUS", (n) => new Uint8Array(randomBytes(n))), /^PLUS(-[A-Z2-9]{4}){4}$/);
});

test("los días se suman desde hoy o desde el vencimiento, y se aceptan 3 días de gracia sin conexión", () => {
  assert.equal(extend(null, "2026-12-16", 7), "2026-12-22");
  assert.equal(extend("2026-12-20", "2026-12-16", 30), "2027-01-19");
  assert.equal(extend("2026-12-01", "2026-12-16", 30), "2027-01-14");
  const e = { plan: "prueba" as const, until: "2026-12-22", source: "prueba" as const, trialUsed: true };
  assert.deepEqual(plusStatus(e, "2026-12-16", "2026-12-16"), { active: true, grace: false, daysLeft: 7 });
  assert.deepEqual(plusStatus(e, "2026-12-22", "2026-12-16"), { active: true, grace: false, daysLeft: 1 });
  // Vencido y sin poder confirmar con el servidor: 3 días más.
  assert.deepEqual(plusStatus(e, "2026-12-25", "2026-12-20"), { active: true, grace: true, daysLeft: 0 });
  assert.equal(plusStatus(e, "2026-12-26", "2026-12-20").active, false);
  // El servidor ya confirmó que venció: sin gracia.
  assert.equal(plusStatus(e, "2026-12-24", "2026-12-23").active, false);
  assert.equal(plusStatus(null, "2026-12-16", null).active, false);
  assert.equal(longDate("2026-12-22"), "22 de diciembre de 2026");
  assert.equal(priceFor("ve").mensual, "US$2,99");
  assert.equal(priceFor("co").anual, "US$29,99");
});

test("la prueba gratis da 7 días una sola vez y entrega una clave para recuperar Plus", async () => {
  const s = await start();
  const first = await s.call("POST", "/api/plus/prueba", { hoy: "2026-12-16" });
  assert.equal(first.status, 200);
  assert.match(first.data.clave, /^PLUS(-[A-Z2-9]{4}){4}$/);
  assert.equal(first.data.plus.plan, "prueba");
  assert.equal(first.data.plus.until, "2026-12-22");
  assert.equal(first.data.plus.trialUsed, true);
  assert.match(first.data.plus.receipt, /^[\w-]+\.[\w-]+$/);
  const again = await s.call("POST", "/api/plus/prueba", { hoy: "2026-12-30", clave: first.data.clave });
  assert.equal(again.status, 409);
  assert.match(again.data.error, /Ya usaste tu prueba/);
  // Con la clave, el estado se recupera en otro teléfono (escrita en minúsculas y con espacios).
  const restored = await s.call("POST", "/api/plus/estado", {
    hoy: "2026-12-18",
    clave: first.data.clave.toLowerCase().replaceAll("-", " "),
  });
  assert.equal(restored.status, 200);
  assert.equal(restored.data.plus.until, "2026-12-22");
  assert.equal(restored.data.clave, undefined);
  // La clave solo se guarda como hash.
  const row = s.store.db.prepare("select * from plus_accounts").get() as Record<string, unknown>;
  assert.ok(!JSON.stringify(row).includes(first.data.clave.slice(5)));
  await s.close();
});

test("un código suma sus días, sirve una sola vez y se puede canjear sin cuenta previa", async () => {
  const s = await start();
  const [annual, monthly, spare] = [
    ...s.plus!.makeCodes("anual", 1, "prueba", "2026-12-16"),
    ...s.plus!.makeCodes("mensual", 2, "prueba", "2026-12-16"),
  ];
  // Sin cuenta: canjear crea una.
  const fresh = await s.call("POST", "/api/plus/canjear", { hoy: "2026-12-16", codigo: annual });
  assert.equal(fresh.status, 200);
  assert.match(fresh.data.clave, /^PLUS-/);
  assert.equal(fresh.data.plus.plan, "anual");
  assert.equal(fresh.data.plus.until, "2027-12-15");
  assert.equal(fresh.data.plus.source, "codigo");
  const reused = await s.call("POST", "/api/plus/canjear", { hoy: "2026-12-16", codigo: annual });
  assert.equal(reused.status, 409);
  assert.match(reused.data.error, /ya se usó/);

  // Con prueba activa: el código suma desde el fin de la prueba.
  const trial = await s.call("POST", "/api/plus/prueba", { hoy: "2026-12-16" });
  const added = await s.call("POST", "/api/plus/canjear", { hoy: "2026-12-18", codigo: monthly.toLowerCase(), clave: trial.data.clave });
  assert.equal(added.status, 200);
  assert.equal(added.data.clave, undefined);
  assert.equal(added.data.plus.plan, "mensual");
  assert.equal(added.data.plus.until, "2027-01-21");
  assert.equal(added.data.plus.trialUsed, true);

  // Una cuenta que llegó por código puede usar su prueba después, cuando ya no tiene Plus.
  const early = await s.call("POST", "/api/plus/prueba", { hoy: "2027-06-01", clave: fresh.data.clave });
  assert.equal(early.status, 409);
  assert.match(early.data.error, /Ya tienes Plus activo/);
  const later = await s.call("POST", "/api/plus/prueba", { hoy: "2028-01-10", clave: fresh.data.clave });
  assert.equal(later.status, 200);
  assert.equal(later.data.plus.until, "2028-01-16");

  const summary = s.plus!.summary();
  assert.deepEqual(
    summary.batches.map((b) => [b.plan, b.used, b.total]),
    [
      ["anual", 1, 1],
      ["mensual", 1, 2],
    ],
  );
  assert.equal(summary.accounts, 2);
  assert.ok(spare);
  await s.close();
});

test("los códigos y claves inventados reciben respuestas claras y se limitan por hora", async () => {
  const s = await start({ plusMissLimit: 3 });
  const bad = await s.call("POST", "/api/plus/canjear", { hoy: "2026-12-16", codigo: "hola" });
  assert.equal(bad.status, 400);
  assert.match(bad.data.error, /RUB- y 12 letras/);
  const badKey = await s.call("POST", "/api/plus/estado", { hoy: "2026-12-16", clave: "PLUS-1" });
  assert.equal(badKey.status, 400);
  for (let i = 0; i < 3; i++) {
    const miss = await s.call("POST", "/api/plus/canjear", { hoy: "2026-12-16", codigo: formatRandom("RUB", (n) => new Uint8Array(randomBytes(n))) });
    assert.equal(miss.status, 404);
  }
  const blocked = await s.call("POST", "/api/plus/estado", { hoy: "2026-12-16", clave: formatRandom("PLUS", (n) => new Uint8Array(randomBytes(n))) });
  assert.equal(blocked.status, 429);
  await s.close();
});

test("las pruebas nuevas se limitan por conexión, y sin Plus configurado las rutas no existen", async () => {
  const s = await start({ trialLimit: 2, contact: "584141234567" });
  assert.equal((await s.call("POST", "/api/plus/prueba", { hoy: "2026-12-16" })).status, 200);
  assert.equal((await s.call("POST", "/api/plus/prueba", { hoy: "2026-12-16" })).status, 200);
  assert.equal((await s.call("POST", "/api/plus/prueba", { hoy: "2026-12-16" })).status, 429);
  assert.deepEqual((await s.call("GET", "/api/plus/info")).data, { contacto: "584141234567" });
  await s.close();
  const off = await start({ noPlus: true });
  assert.equal((await off.call("GET", "/api/plus/info")).status, 404);
  assert.equal((await off.call("POST", "/api/plus/prueba", { hoy: "2026-12-16" })).status, 404);
  await off.close();
});

test("el comprobante firmado vale hasta el vencimiento y no se puede alterar", async () => {
  const s = await start();
  const trial = await s.call("POST", "/api/plus/prueba", { hoy: "2026-12-16" });
  const receipt: string = trial.data.plus.receipt;
  assert.equal(s.plus!.verify(receipt, "2026-12-22")?.until, "2026-12-22");
  assert.equal(s.plus!.verify(receipt, "2026-12-23"), null);
  const [payload, sig] = receipt.split(".");
  const forged = Buffer.from(
    JSON.stringify({ ...JSON.parse(Buffer.from(payload, "base64url").toString()), u: "2030-01-01" }),
  ).toString("base64url");
  assert.equal(s.plus!.verify(`${forged}.${sig}`, "2026-12-16"), null);
  // Otra clave de firma (otro servidor) no reconoce el comprobante.
  assert.equal(openPlus(openStore(":memory:").db, randomBytes(32)).verify(receipt, "2026-12-16"), null);
  // Las cuentas vencidas hace más de 400 días y sin uso se borran.
  s.plus!.purge("2028-02-01");
  assert.equal(s.plus!.summary().accounts, 0);
  await s.close();
});
