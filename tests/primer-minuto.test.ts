import assert from "node:assert/strict";
import test from "node:test";
import { introBalances, introOpening, introOrder, introTotal, suggestCountry } from "../src/game/firstRun.ts";
import { newGame, parseGame } from "../src/game/engine.ts";

test("el país se sugiere por la zona horaria del teléfono", () => {
  assert.equal(suggestCountry("America/Caracas"), "ve");
  assert.equal(suggestCountry("America/Bogota"), "co");
  assert.equal(suggestCountry("America/Mexico_City"), "mx");
  assert.equal(suggestCountry("America/Monterrey"), "mx");
  assert.equal(suggestCountry("America/Argentina/Buenos_Aires"), "ar");
  assert.equal(suggestCountry("America/Lima"), "pe");
  assert.equal(suggestCountry("Europe/Madrid"), "es");
  assert.equal(suggestCountry("Atlantic/Canary"), "es");
});

test("si la zona no dice nada, se usa la región del idioma; si tampoco, internacional", () => {
  assert.equal(suggestCountry("America/New_York", ["es-CO", "en-US"]), "co");
  assert.equal(suggestCountry("UTC", ["en-US", "es-MX"]), "mx");
  assert.equal(suggestCountry("America/New_York", ["en-US", "es"]), "neutro");
  assert.equal(suggestCountry(undefined, []), "neutro");
  // La zona manda sobre el idioma: un colombiano con el teléfono en inglés en Caracas ve bolívares.
  assert.equal(suggestCountry("America/Caracas", ["en-US"]), "ve");
});

test("ordenar el dinero compara en dólares: banco, efectivo y billetera", () => {
  assert.deepEqual(introOrder(), ["bank", "cash", "wallet"]);
  assert.ok(introOpening.cash > introOpening.wallet, "el efectivo en moneda local vale más que la billetera");
});

test("gastar cambia un saldo; mover entre cuentas propias no cambia el total", () => {
  const sum = (b: Record<string, number>) => Object.values(b).reduce((a, n) => a + n, 0);
  const start = introBalances(2);
  const afterSpend = introBalances(3);
  const afterMove = introBalances(4);
  assert.equal(sum(start) - sum(afterSpend), 20, "la comida baja el total");
  assert.equal(afterSpend.bank, start.bank);
  assert.equal(afterSpend.wallet, start.wallet);
  assert.equal(sum(afterMove), sum(afterSpend), "el retiro del cajero no cambia el total");
  assert.ok(afterMove.cash > afterSpend.cash && afterMove.bank < afterSpend.bank);
  assert.ok(Object.values(introBalances(7)).every((n) => n >= 0));
});

test("el total del caso final suma el pago y tiene distractores distintos", () => {
  const { total, options } = introTotal();
  assert.equal(total, 195);
  assert.equal(new Set(options).size, 3);
  assert.ok(options.includes(total));
});

test("la primera lección se recuerda y los estados viejos la tienen pendiente", () => {
  assert.equal(newGame().introDone, null);
  const old = JSON.stringify({ ...newGame(), introDone: undefined });
  assert.equal(parseGame(old).introDone, null);
  assert.equal(parseGame(JSON.stringify({ ...newGame(), introDone: "2026-12-14" })).introDone, "2026-12-14");
});
