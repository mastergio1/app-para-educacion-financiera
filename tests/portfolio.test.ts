import test from "node:test";
import assert from "node:assert/strict";
import {
  concentration,
  shockImpact,
  maximumDrawdown,
} from "../src/portfolio.ts";

const equal = [2500, 2500, 2500, 2500];
const concentrated = [7000, 1000, 1000, 1000];
const singleFall = [-4000, 0, 0, 0];

test("HHI vale 0,25 para cuatro partes iguales, 0,52 para 70/10/10/10 y 1 para una sola", () => {
  assert.equal(concentration(equal), 0.25);
  assert.equal(concentration(concentrated), 0.52);
  assert.equal(concentration([0, 10000]), 1);
  assert.equal(concentration([10000]), 1);
});

test("rechaza pesos parciales, negativos, fraccionarios, ausentes o no finitos", () => {
  for (const weights of [
    [],
    [0, 0],
    [9999],
    [10001],
    [-1, 10001],
    [2.5, 9997.5],
    [NaN, 10000],
    [Infinity],
    [null, 10000],
    Array(2),
    [undefined, 10000],
  ]) {
    assert.throws(() => concentration(weights as number[]), RangeError);
    assert.throws(
      () =>
        shockImpact(10000, weights as number[], Array(weights.length).fill(0)),
      RangeError,
    );
  }
});

test("un mismo shock cuesta US$10 o US$28 según la exposición y compensa ganancias antes del redondeo", () => {
  assert.deepEqual(shockImpact(10000, equal, singleFall), {
    changeCents: -1000,
    closingCents: 9000,
  });
  assert.deepEqual(shockImpact(10000, concentrated, singleFall), {
    changeCents: -2800,
    closingCents: 7200,
  });
  assert.deepEqual(shockImpact(10000, [5000, 5000], [-2000, 1000]), {
    changeCents: -500,
    closingCents: 9500,
  });
  assert.deepEqual(shockImpact(10000, equal, [1000, 1000, 1000, 1000]), {
    changeCents: 1000,
    closingCents: 11000,
  });
  assert.deepEqual(shockImpact(10000, equal, [0, 0, 0, 0]), {
    changeCents: 0,
    closingCents: 10000,
  });
  assert.deepEqual(
    shockImpact(10000, equal, [-10000, -10000, -10000, -10000]),
    { changeCents: -10000, closingCents: 0 },
  );
  assert.deepEqual(shockImpact(1, [5000, 5000], [-10000, 0]), {
    changeCents: -1,
    closingCents: 0,
  });
});

test("shock exige capital positivo, shocks finitos por activo y dentro del dominio", () => {
  for (const shocks of [
    [],
    [0],
    [null, 0, 0, 0],
    [undefined, 0, 0, 0],
    Array(4),
    [NaN, 0, 0, 0],
    [-Infinity, 0, 0, 0],
    [-10001, 0, 0, 0],
    [10001, 0, 0, 0],
    [1.5, 0, 0, 0],
  ]) {
    assert.throws(
      () => shockImpact(10000, equal, shocks as number[]),
      RangeError,
    );
  }
  for (const capital of [NaN, Infinity, 0, -1, 0.5, 100000001]) {
    assert.throws(() => shockImpact(capital, equal, singleFall), RangeError);
  }
  assert.deepEqual(shockImpact(100000000, [10000], [10000]), {
    changeCents: 100000000,
    closingCents: 200000000,
  });
});

test("la primera pérdida cuenta y la recuperación parcial no la borra", () => {
  assert.deepEqual(maximumDrawdown([10000, 8000, 8800]), {
    fraction: 0.2,
    peakIndex: 0,
    troughIndex: 1,
  });
  assert.deepEqual(maximumDrawdown([10000, 12500, 7500, 9000]), {
    fraction: 0.4,
    peakIndex: 1,
    troughIndex: 2,
  });
  assert.deepEqual(maximumDrawdown([10000, 9000, 11000, 8800]), {
    fraction: 0.2,
    peakIndex: 2,
    troughIndex: 3,
  });
  assert.deepEqual(maximumDrawdown([10000, 8000, 10000, 8000]), {
    fraction: 0.2,
    peakIndex: 0,
    troughIndex: 1,
  });
});

test("distingue ausencia de observaciones, caída cero y pérdida total", () => {
  for (const path of [
    [],
    [10000],
    [null, 8000],
    [10000, null, 8800],
    Array(2),
  ]) {
    assert.equal(maximumDrawdown(path), null);
  }
  for (const path of [
    [10000, 10000],
    [10000, 11000, 14000],
  ]) {
    assert.deepEqual(maximumDrawdown(path), {
      fraction: 0,
      peakIndex: 0,
      troughIndex: 0,
    });
  }
  assert.deepEqual(maximumDrawdown([10000, 0, 0]), {
    fraction: 1,
    peakIndex: 0,
    troughIndex: 1,
  });
});

test("rechaza observaciones numéricas inválidas aun cuando falta otro cierre", () => {
  for (const path of [
    [0, 100],
    [-1, 50],
    [100, NaN],
    [100, Infinity],
    [100, -1],
    [100, 0.25],
    [100, null, Infinity],
  ]) {
    assert.throws(() => maximumDrawdown(path), RangeError);
  }
});
