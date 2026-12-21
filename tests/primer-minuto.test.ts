import assert from "node:assert/strict";
import test from "node:test";
import { introBalances, introOpening, introOrder, introTotal, suggestCountry } from "../src/game/firstRun.ts";
import { newGame, parseGame } from "../src/game/engine.ts";
import { packById } from "../src/game/locale.ts";

test("el país se sugiere por la zona horaria del teléfono", () => {
  assert.equal(suggestCountry("America/Caracas"), "ve");
  assert.equal(suggestCountry("America/Bogota"), "co");
  assert.equal(suggestCountry("America/Mexico_City"), "mx");
  assert.equal(suggestCountry("America/Monterrey"), "mx");
  assert.equal(suggestCountry("America/Argentina/Buenos_Aires"), "ar");
  assert.equal(suggestCountry("America/Lima"), "pe");
  assert.equal(suggestCountry("Europe/Madrid"), "es");
  // Nombres antiguos que algunos navegadores todavía devuelven.
  assert.equal(suggestCountry("America/Rosario"), "ar");
  assert.equal(suggestCountry("America/Catamarca"), "ar");
  assert.equal(suggestCountry("Mexico/General"), "mx");
  assert.equal(suggestCountry("America/Ensenada"), "mx");
  assert.equal(suggestCountry("Atlantic/Canary"), "es");
  assert.equal(suggestCountry("America/Santiago"), "cl");
  assert.equal(suggestCountry("UTC", ["es-CL"]), "cl");
});

test("si la zona no dice nada, se usa la región del idioma; si tampoco, internacional", () => {
  assert.equal(suggestCountry("America/New_York", ["es-CO", "en-US"]), "co");
  assert.equal(suggestCountry("UTC", ["en-US", "es-MX"]), "mx");
  assert.equal(suggestCountry("America/New_York", ["en-US", "es"]), "neutro");
  assert.equal(suggestCountry(undefined, []), "neutro");
  // La zona manda sobre el idioma: un colombiano con el teléfono en inglés en Caracas ve bolívares.
  assert.equal(suggestCountry("America/Caracas", ["en-US"]), "ve");
});

test("ordenar el dinero exige convertir: la billetera vale más, aunque su cifra sea menor", () => {
  assert.deepEqual(introOrder(), ["bank", "wallet", "cash"]);
  const ve = packById("ve");
  // Bs 1.000 en efectivo contra US$30: quien ordena por la cifra sin convertir se equivoca.
  assert.ok(introOpening.cash * ve.caseRate > introOpening.wallet);
  assert.ok(introOpening.wallet > introOpening.cash);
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
  assert.equal(total, 210);
  assert.equal(new Set(options).size, 3);
  assert.notEqual(options[1], total, "la correcta no va en el medio");
  assert.ok(options.includes(total - 20), "olvidar el pago");
  assert.ok(options.includes(total + 50), "contar dos veces el retiro");
});

test("la primera lección se recuerda y los estados viejos la tienen pendiente", () => {
  assert.equal(newGame().introDone, null);
  assert.deepEqual(parseGame(JSON.stringify({ ...newGame(), installNo: undefined })).installNo, []);
  const old = JSON.stringify({ ...newGame(), introDone: undefined });
  assert.equal(parseGame(old).introDone, null);
  assert.equal(parseGame(JSON.stringify({ ...newGame(), introDone: "2026-12-14" })).introDone, "2026-12-14");
});
