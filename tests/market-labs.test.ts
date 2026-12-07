import test from "node:test";
import assert from "node:assert/strict";
import {
  bondPrice,
  fxPosition,
  rateCases,
  fxCases,
} from "../src/marketLabs.ts";

test("un pago fijo de US$110 vale US$100 al 10 % y US$88 al 25 % a un año", () => {
  assert.equal(bondPrice(11000, 1000, 1), 10000);
  assert.equal(bondPrice(11000, 2500, 1), 8800);
  assert.equal(bondPrice(11000, 0, 1), 11000);
  assert.equal(bondPrice(11000, 2500, 2), 7040);
  assert.equal(bondPrice(11000, 1000, 2), 9091);
  assert.equal(bondPrice(1, 10000, 1), 1);
  assert.equal(bondPrice(1000000, 0, 2), 1000000);
});
test("el precio disminuye con la tasa y a tasa positiva con el plazo", () => {
  for (const years of [1, 2]) {
    let previous = 11000;
    for (const rate of [0, 1, 500, 1000, 2000, 2500, 10000]) {
      const price = bondPrice(11000, rate, years);
      assert.ok(price <= previous);
      previous = price;
      if (rate >= 500)
        assert.ok(bondPrice(11000, rate, 2) < bondPrice(11000, rate, 1));
    }
  }
});
const exchange = {
  capital: 120000,
  localBps: 1000,
  openQuote: 1200,
  closeQuote: 1500,
};
test("Bs/US$ de 12 a 15 devalúa el bolívar un 20 % y convierte el +10 % local en −12 % en dólares", () => {
  assert.deepEqual(fxPosition(exchange), {
    localClose: 132000,
    usdOpen: 10000,
    usdClose: 8800,
    fxBps: -2000,
    returnBps: -1200,
  });
});
test("una apreciación del bolívar de 20 % y un retorno local de 10 % dan 32 % en US$", () => {
  assert.deepEqual(fxPosition({ ...exchange, closeQuote: 1000 }), {
    localClose: 132000,
    usdOpen: 10000,
    usdClose: 13200,
    fxBps: 2000,
    returnBps: 3200,
  });
  assert.equal(fxPosition({ ...exchange, closeQuote: 1200 }).returnBps, 1000);
  assert.equal(fxPosition({ ...exchange, localBps: -10000 }).usdClose, 0);
  assert.equal(fxPosition({ ...exchange, localBps: -10000 }).returnBps, -10000);
  assert.equal(
    fxPosition({ ...exchange, localBps: 0, closeQuote: 1200 }).returnBps,
    0,
  );
});
test("la conversión redondea cada salida una sola vez y conserva los signos", () => {
  assert.equal(
    fxPosition({ capital: 1, localBps: 5000, openQuote: 100, closeQuote: 110 })
      .usdClose,
    1,
  );
  assert.equal(
    fxPosition({ capital: 1, localBps: 0, openQuote: 200, closeQuote: 200 })
      .usdOpen,
    1,
  );
  assert.equal(
    fxPosition({
      ...exchange,
      openQuote: 19999,
      closeQuote: 20000,
      localBps: 0,
    }).returnBps,
    -1,
  );
  assert.equal(
    fxPosition({
      ...exchange,
      openQuote: 20001,
      closeQuote: 20000,
      localBps: 0,
    }).returnBps,
    1,
  );
  assert.equal(
    fxPosition({
      capital: 100000000,
      localBps: 10000,
      openQuote: 100000,
      closeQuote: 1,
    }).usdClose,
    20000000000,
  );
});
test("faltantes, no finitos, fracciones y valores fuera de dominio se rechazan", () => {
  for (const v of [undefined, NaN, Infinity, 0.4]) {
    for (const key of Object.keys(exchange))
      assert.throws(() => fxPosition({ ...exchange, [key]: v }));
    assert.throws(() => bondPrice(v as number, 1000, 1));
    assert.throws(() => bondPrice(11000, v as number, 1));
    assert.throws(() => bondPrice(11000, 1000, v as number));
  }
  for (const diff of [
    { capital: 0 },
    { capital: 100000001 },
    { openQuote: 0 },
    { closeQuote: -1 },
    { closeQuote: 100001 },
    { localBps: -10001 },
    { localBps: 10001 },
  ])
    assert.throws(() => fxPosition({ ...exchange, ...diff }));
  for (const [face, rate, years] of [
    [0, 1000, 1],
    [1000001, 1000, 1],
    [11000, -1, 1],
    [11000, 10001, 1],
    [11000, 1000, 0],
    [11000, 1000, 3],
  ])
    assert.throws(() => bondPrice(face, rate, years));
});
test("las seis variantes se contrastan con importes calculados a mano", () => {
  assert.deepEqual(
    rateCases.map((s) => bondPrice(s.payment, s.rate, s.years)),
    [12000, 10000, 10000],
  );
  assert.deepEqual(
    fxCases.map((s) => fxPosition(s).usdClose),
    [8000, 12000, 10000],
  );
});
