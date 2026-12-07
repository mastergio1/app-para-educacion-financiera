import test from "node:test";
import assert from "node:assert/strict";
import {
  planPayments,
  practiceWeek,
  challengeWeeks,
} from "../src/commitments.ts";

test("con el cobro pendiente solo se reservan los fondos reales de la semana", () => {
  assert.deepEqual(planPayments(practiceWeek), {
    available: 9500,
    required: 10500,
    reserved: 9500,
    free: 0,
    gap: 1000,
    margin: -1000,
    first: ["Mercado"],
  });
});

test("cobro parcial, completo y equilibrio conservan el presupuesto al céntimo", () => {
  for (const [received, free, gap] of [
    [2500, 1500, 0],
    [6000, 5000, 0],
    [1000, 0, 0],
    [999, 0, 1],
  ]) {
    const r = planPayments({ ...practiceWeek, received });
    assert.equal(r.free, free);
    assert.equal(r.gap, gap);
    assert.equal(r.available, r.reserved + r.free);
    assert.equal(r.required, r.reserved + r.gap);
  }
});

test("incluye vencidos y el día de cierre; excluye pagados, opcionales y posteriores", () => {
  const bill = {
    label: "Uno",
    due: "2026-12-07",
    cents: 1000,
    kind: "required" as const,
    paid: false,
  };
  const bills = [
    { ...bill, label: "Viejo", due: "2026-12-05" },
    { ...bill, label: "Cierre", due: "2026-12-13" },
    { ...bill, label: "Más tarde", due: "2026-12-14" },
    { ...bill, label: "Pagado", paid: true },
    { ...bill, label: "Aplazable", kind: "optional" as const },
    { ...bill, label: "Otro vencido", due: "2026-12-05" },
  ];
  const r = planPayments({ ...practiceWeek, bills });
  assert.equal(r.required, 3000);
  assert.deepEqual(r.first, ["Viejo", "Otro vencido"]);
  assert.deepEqual(planPayments({ ...practiceWeek, bills: [] }).first, []);
});

test("rechaza datos faltantes, no finitos, duplicados y fechas imposibles", () => {
  for (const n of [
    undefined,
    Infinity,
    NaN,
    -1,
    1.5,
    Number.MAX_SAFE_INTEGER,
  ]) {
    for (const k of ["opening", "expected", "received"])
      assert.throws(() => planPayments({ ...practiceWeek, [k]: n }));
  }
  for (const change of [
    { due: "2026-02-30" },
    { due: "" },
    { cents: 0 },
    { cents: NaN },
    { kind: "other" },
    { paid: null },
  ]) {
    assert.throws(() =>
      planPayments({
        ...practiceWeek,
        bills: [{ ...practiceWeek.bills[0], ...change } as never],
      }),
    );
  }
  assert.throws(() => planPayments({ ...practiceWeek, start: "2026-12-14" }));
  assert.throws(() =>
    planPayments({
      ...practiceWeek,
      bills: [practiceWeek.bills[0], practiceWeek.bills[0]],
    }),
  );
});

test("casos equivalentes evalúan prioridad y margen con déficit, sobrante y equilibrio", () => {
  assert.deepEqual(
    challengeWeeks.map((week) => {
      const r = planPayments(week);
      return [r.first, r.margin];
    }),
    [
      [["Medicinas"], -950],
      [["Transporte"], 1500],
      [["Agua"], 0],
    ],
  );
});

test("cambiar solo la expectativa no crea efectivo ni cambia prioridades", () => {
  assert.deepEqual(
    planPayments({ ...practiceWeek, expected: 0 }),
    planPayments(practiceWeek),
  );
  assert.equal(
    planPayments({ ...practiceWeek, opening: 0, received: 0 }).gap,
    10500,
  );
});
