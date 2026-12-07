import test from "node:test";
import assert from "node:assert/strict";
import {
  compareAtClose,
  scenarios,
  diagnosticCase,
  instrumentCases,
  gradeCase,
} from "../src/instruments.ts";

test("cada alternativa empieza con US$100 y los cuatro escenarios tienen resultados reproducibles", () => {
  assert.deepEqual(scenarios.map(compareAtClose), [
    { bond: 10400, stock: 10000, etf: 10000 },
    { bond: 7000, stock: 10000, etf: 10000 },
    { bond: 10400, stock: 6000, etf: 8000 },
    { bond: 10400, stock: 6000, etf: 6000 },
  ]);
});
test("un ETF 50/50 admite pérdida total, alzas asimétricas y redondea una vez", () => {
  const close = (a: number, b: number) =>
    compareAtClose({ bondPaid: 0, closeA: a, closeB: b });
  assert.deepEqual(close(0, 0), { bond: 0, stock: 0, etf: 0 });
  assert.equal(close(15000, 5000).etf, 10000);
  assert.equal(close(10000, 10001).etf, 10001);
});
test("los pagos y precios ausentes o fuera de dominio no se interpretan como cero", () => {
  const valid = { bondPaid: 10400, closeA: 10000, closeB: 10000 };
  for (const key of Object.keys(valid))
    for (const value of [NaN, Infinity, undefined, -1, 0.5, 100000001])
      assert.throws(() => compareAtClose({ ...valid, [key]: value }));
  assert.throws(() => compareAtClose({ ...valid, bondPaid: 10401 }));
});
test("las fichas nuevas requieren identificar el instrumento, el riesgo y una decisión justificada", () => {
  const solutions = [
    ["stock", "company", "stock"],
    ["bond", "default", "wait"],
    ["stock", "company", "etf"],
    ["etf", "basket", "bond"],
  ];
  for (const [i, item] of [diagnosticCase, ...instrumentCases].entries()) {
    const [instrument, risk, decision] = solutions[i];
    const answer = { instrument, risk, decision };
    assert.equal(gradeCase(item, answer), true);
    for (const key of Object.keys(answer))
      for (const wrong of ["", "unknown", undefined])
        assert.equal(gradeCase(item, { ...answer, [key]: wrong }), false);
  }
});
