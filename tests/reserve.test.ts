import test from "node:test";
import assert from "node:assert/strict";
import {
  assessReserve,
  practiceReserve,
  reserveCases,
  diagnosticReserve,
} from "../src/reserve.ts";

test("aplica el alza una vez y compara el precio con la reserva accesible", () => {
  assert.deepEqual(assessReserve(practiceReserve), {
    cost: 120000,
    total: 150000,
    available: 90000,
    gap: 30000,
    remainder: 0,
    action: "ask",
  });
});

test("la segunda parte de la reserva cuenta desde la fecha de liberación inclusive", () => {
  for (const dueDay of [0, 1, 2])
    assert.equal(
      assessReserve({ ...practiceReserve, dueDay }).available,
      90000,
    );
  for (const dueDay of [3, 4, 30])
    assert.deepEqual(assessReserve({ ...practiceReserve, dueDay }), {
      cost: 120000,
      total: 150000,
      available: 150000,
      gap: 0,
      remainder: 30000,
      action: "pay",
    });
});

test("distingue fondos insuficientes, saldo exacto, fondos nulos y liberación inmediata", () => {
  assert.equal(
    assessReserve({ ...practiceReserve, delayed: 29999 }).action,
    "short",
  );
  assert.equal(
    assessReserve({ ...practiceReserve, delayed: 30000 }).action,
    "ask",
  );
  assert.equal(
    assessReserve({ ...practiceReserve, cash: 120000 }).action,
    "pay",
  );
  assert.equal(
    assessReserve({ ...practiceReserve, cash: 0, delayed: 0 }).gap,
    120000,
  );
  assert.equal(assessReserve({ ...practiceReserve, releaseDay: 0 }).gap, 0);
});

test("calcula en céntimos, incluidos medios céntimos, alza nula y extremos admitidos", () => {
  assert.equal(
    assessReserve({ ...practiceReserve, oldCost: 105, riseBps: 1000 }).cost,
    116,
  );
  assert.equal(assessReserve({ ...practiceReserve, riseBps: 0 }).cost, 100000);
  assert.equal(
    assessReserve({ ...practiceReserve, oldCost: 100000000, riseBps: 10000 })
      .cost,
    200000000,
  );
});

test("rechaza datos faltantes, no finitos, negativos o fuera de dominio", () => {
  for (const key of Object.keys(practiceReserve))
    for (const value of [undefined, NaN, Infinity, -1, 1.1])
      assert.throws(() => assessReserve({ ...practiceReserve, [key]: value }));
  for (const diff of [
    { oldCost: 0 },
    { cash: 100000001 },
    { delayed: 100000001 },
    { oldCost: 100000001 },
    { dueDay: 31 },
    { releaseDay: 31 },
    { riseBps: 10001 },
  ])
    assert.throws(() => assessReserve({ ...practiceReserve, ...diff }));
});

test("el diagnóstico y las tres variantes tienen soluciones verificadas a mano", () => {
  const solutions = [diagnosticReserve, ...reserveCases].map((c) => {
    const r = assessReserve(c);
    return [r.cost, r.gap, r.action];
  });
  assert.deepEqual(solutions, [
    [60000, 0, "pay"],
    [90000, 25000, "ask"],
    [105000, 0, "pay"],
    [132000, 52000, "short"],
  ]);
});
