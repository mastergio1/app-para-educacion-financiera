import assert from "node:assert/strict";
import test from "node:test";
import {
  applyEntry,
  totalUsdCents,
  practiceOpening,
  practiceRate,
  closingBalances,
  balanceCases,
} from "../src/ledger.ts";

test("un gasto afecta solo la cuenta elegida y un ingreso se suma a su moneda", () => {
  const next = applyEntry(practiceOpening, {
    kind: "expense",
    account: "cash",
    amount: 10000,
  });
  assert.deepEqual(next, { bank: 80000, cash: 10000, usd: 1000 });
  assert.deepEqual(
    applyEntry(next, { kind: "income", account: "usd", amount: 500 }),
    { bank: 80000, cash: 10000, usd: 1500 },
  );
  assert.equal(practiceOpening.cash, 20000);
});
test("transferir en ambas direcciones conserva el total y no crea ingresos", () => {
  const move = applyEntry(practiceOpening, {
    kind: "transfer",
    from: "bank",
    to: "cash",
    amount: 25000,
  });
  assert.deepEqual(move, { bank: 55000, cash: 45000, usd: 1000 });
  assert.deepEqual(
    applyEntry(move, {
      kind: "transfer",
      from: "cash",
      to: "bank",
      amount: 25000,
    }),
    practiceOpening,
  );
  assert.equal(totalUsdCents(move, practiceRate), 3000);
});
test("la conversión usa la tasa del caso y redondea solo el subtotal en bolívares", () => {
  const rate = { date: "2026-12-01", bsCentsPerUsd: 20000 };
  assert.equal(totalUsdCents({ bank: 60, cash: 40, usd: 300 }, rate), 301);
  assert.equal(totalUsdCents({ bank: 0, cash: 0, usd: 0 }, rate), 0);
  assert.equal(
    totalUsdCents(
      { bank: 10000, cash: 0, usd: 135 },
      { ...rate, bsCentsPerUsd: 12500 },
    ),
    215,
  );
});
test("rechaza importes inválidos, sobregiros y transferencias entre monedas o a la misma cuenta", () => {
  for (const amount of [
    0,
    -1,
    NaN,
    Infinity,
    undefined,
    1.1,
    Number.MAX_SAFE_INTEGER,
  ]) {
    assert.throws(() =>
      applyEntry(practiceOpening, {
        kind: "income",
        account: "cash",
        amount: amount as number,
      }),
    );
  }
  for (const bad of [
    { kind: "expense", account: "usd", amount: 1001 },
    { kind: "transfer", from: "cash", to: "bank", amount: 20001 },
    { kind: "transfer", from: "bank", to: "bank", amount: 100 },
    { kind: "transfer", from: "usd", to: "cash", amount: 100 },
    { kind: "income", account: "other", amount: 100 },
  ])
    assert.throws(() => applyEntry(practiceOpening, bad as never));
  assert.equal(
    applyEntry(practiceOpening, {
      kind: "expense",
      account: "cash",
      amount: 20000,
    }).cash,
    0,
  );
});
test("saldo o tasa ausentes son errores; la fecha debe existir", () => {
  for (const value of [
    undefined,
    NaN,
    Infinity,
    -1,
    1.2,
    Number.MAX_SAFE_INTEGER,
  ]) {
    assert.throws(() =>
      totalUsdCents(
        { ...practiceOpening, bank: value as number },
        practiceRate,
      ),
    );
  }
  for (const rate of [
    { ...practiceRate, bsCentsPerUsd: 0 },
    { ...practiceRate, bsCentsPerUsd: NaN },
    { ...practiceRate, date: "2026-02-30" },
    { ...practiceRate, date: "" },
  ]) {
    assert.throws(() => totalUsdCents(practiceOpening, rate));
  }
});
test("las tres variantes tienen saldos finales y equivalencias verificables", () => {
  assert.deepEqual(
    balanceCases.map((c) => {
      const end = closingBalances(c);
      return [end.bank, end.cash, totalUsdCents(end, c.rate)];
    }),
    [
      [68000, 14000, 2550],
      [80000, 25000, 2500],
      [105000, 57000, 3500],
    ],
  );
});
