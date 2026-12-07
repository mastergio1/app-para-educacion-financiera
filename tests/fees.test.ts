import assert from "node:assert/strict";
import test from "node:test";
import { netCents, parseCents } from "../src/fees.ts";

import { readProgress, progressKey } from "../src/progress.ts";

test("US$15 al 10% menos US$2 da una pérdida de 50 centavos", () => {
  assert.equal(netCents(1500, 1000, 200), -50);
});
test("respeta pérdidas, equilibrio y redondeo a centavos", () => {
  assert.equal(netCents(1000, 0, 0), 0);
  assert.equal(netCents(1200, 500, 60), 0);
  assert.equal(netCents(105, -1000, 0), -11);
  assert.equal(netCents(105, 1000, 0), 11);
});
test("rechaza datos ausentes, no finitos o fuera del dominio", () => {
  for (const value of [
    0,
    -1,
    NaN,
    Infinity,
    undefined,
    1.01,
    Number.MAX_SAFE_INTEGER,
  ]) {
    assert.throws(() => netCents(value as number, 1000, 0));
  }
  for (const fee of [-1, NaN, Infinity])
    assert.throws(() => netCents(1000, 500, fee));
  for (const rate of [-10001, 10001, NaN])
    assert.throws(() => netCents(1000, rate, 10));
});
test("interpreta una respuesta con signo y separador decimal local", () => {
  for (const text of ["-0,50", " -0.5 ", "−0,50"])
    assert.equal(parseCents(text), -50);
  assert.equal(parseCents("0"), 0);
  for (const text of ["", " ", "2,001", "1e3", "--1", "4.0.0", "NaN"])
    assert.equal(parseCents(text), null);
});
test("un registro dañado o de otra versión no acredita competencia", () => {
  for (const text of [
    null,
    "{",
    "null",
    '{"version":0,"mastered":true}',
    '{"version":1,"mastered":"sí"}',
  ]) {
    assert.equal(readProgress(() => text).mastered, false);
  }
});

test("una marca de otra versión se ignora aunque sea válida", () => {
  const data = new Map([[progressKey.replace("v1", "v0") + "mastered", "1"]]);
  assert.equal(readProgress((key) => data.get(key) ?? null).mastered, false);
});
