import test from "node:test";
import assert from "node:assert/strict";
import { simulateBank, openingBank, bankCases } from "../src/bank.ts";

const stress = { withdrawals: 350, borrowing: 0, creditLoss: 0 };

test("el caso base conserva el patrimonio aunque falte efectivo para retiros", () => {
  const result = simulateBank(openingBank, stress);
  assert.deepEqual(result, {
    cash: 0,
    loans: 900,
    deposits: 800,
    debt: 0,
    equity: 100,
    paid: 200,
    pending: 150,
    assets: 900,
    liabilities: 800,
  });
});

test("el préstamo aporta liquidez y crea una obligación por el mismo importe", () => {
  const end = simulateBank(openingBank, { ...stress, borrowing: 200 });
  assert.equal(end.cash, 50);
  assert.equal(end.pending, 0);
  assert.equal(end.debt, 200);
  assert.equal(end.equity, 100);
});

test("pagar todos los retiros es compatible con patrimonio negativo o cero", () => {
  for (const loss of [100, 150]) {
    const end = simulateBank(openingBank, {
      ...stress,
      borrowing: 200,
      creditLoss: loss,
    });
    assert.equal(end.pending, 0);
    assert.equal(end.equity, 100 - loss);
    assert.equal(end.assets, end.liabilities + end.equity);
  }
});

test("conservación del balance y del total solicitado, incluso en los extremos", () => {
  for (const withdrawals of [0, 200, 350, 1000]) {
    for (const borrowing of [0, 80, 500]) {
      for (const creditLoss of [0, 100, 900]) {
        const end = simulateBank(openingBank, {
          withdrawals,
          borrowing,
          creditLoss,
        });
        assert.equal(end.assets, end.liabilities + end.equity);
        assert.equal(end.paid + end.pending, withdrawals);
        assert.equal(end.deposits, openingBank.deposits - end.paid);
        assert.equal(end.equity, openingBank.equity - creditLoss);
      }
    }
  }
});

test("rechaza balances descuadrados, importes ausentes o fuera del dominio", () => {
  assert.throws(() => simulateBank({ ...openingBank, equity: 101 }, stress));
  for (const value of [
    -1,
    0.5,
    Infinity,
    NaN,
    undefined,
    Number.MAX_SAFE_INTEGER,
  ]) {
    for (const key of ["cash", "loans", "deposits", "debt"]) {
      assert.throws(() =>
        simulateBank({ ...openingBank, [key]: value }, stress),
      );
    }
    for (const key of ["withdrawals", "borrowing", "creditLoss"]) {
      assert.throws(() =>
        simulateBank(openingBank, { ...stress, [key]: value }),
      );
    }
  }
  assert.throws(() =>
    simulateBank(openingBank, { ...stress, withdrawals: 1001 }),
  );
  assert.throws(() =>
    simulateBank(openingBank, { ...stress, creditLoss: 901 }),
  );
});

test("las variantes son reproducibles y cubren diagnósticos diferentes", () => {
  const answers = bankCases.map((c) => {
    const end = simulateBank(c.bank, c.shock);
    assert.deepEqual(end, simulateBank(c.bank, c.shock));
    return [end.pending, end.equity];
  });
  assert.deepEqual(answers.slice(0, 2), [
    [100, 70],
    [0, -30],
  ]);
  assert.equal(new Set(answers.map(String)).size, answers.length);
});
