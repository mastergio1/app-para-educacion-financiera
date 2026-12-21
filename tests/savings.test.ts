import test from "node:test";
import assert from "node:assert/strict";
import {
  goalPlan,
  afterFirstWeek,
  practiceGoal,
  challengeGoals,
  readSavedGoal,
} from "../src/savings.ts";

test("la meta de US$60 descuenta el ahorro inicial y reparte la diferencia", () => {
  const plan = goalPlan(practiceGoal);
  assert.equal(plan.gap, 4800);
  assert.equal(plan.weekly, 1200);
  assert.equal(plan.minimumWeeks, 4);
});
test("una primera semana de US$6 deja US$42 y exige cuatro semanas adicionales al tope de US$12", () => {
  const next = afterFirstWeek(practiceGoal);
  assert.deepEqual(next, {
    gap: 4200,
    weekly: 1400,
    minimumWeeks: 4,
    weeksLeft: 3,
    action: "extend",
  });
  assert.equal(
    afterFirstWeek({ ...practiceGoal, actual: 1200 }).action,
    "keep",
  );
});
test("trabaja en centavos y redondea el aporte requerido hacia arriba", () => {
  const g = { target: 1000, saved: 0, weeks: 3, capacity: 333, actual: 0 };
  assert.equal(goalPlan(g).weekly, 334);
  assert.equal(goalPlan(g).minimumWeeks, 4);
  assert.equal(afterFirstWeek({ ...g, actual: 1 }).weekly, 500);
});
test("distingue plazo agotado, cero margen y meta ya alcanzada", () => {
  assert.deepEqual(afterFirstWeek({ ...practiceGoal, weeks: 1, actual: 0 }), {
    gap: 4800,
    weekly: null,
    minimumWeeks: 4,
    weeksLeft: 0,
    action: "extend",
  });
  assert.equal(
    afterFirstWeek({ ...practiceGoal, capacity: 0 }).minimumWeeks,
    null,
  );
  assert.equal(
    afterFirstWeek({ ...practiceGoal, capacity: 0 }).action,
    "pause",
  );
  assert.deepEqual(
    afterFirstWeek({ ...practiceGoal, weeks: 1, capacity: 0, actual: 4800 }),
    {
      gap: 0,
      weekly: 0,
      minimumWeeks: 0,
      weeksLeft: 0,
      action: "done",
    },
  );
  assert.equal(goalPlan({ ...practiceGoal, saved: 7000, actual: 0 }).weekly, 0);
});
test("rechaza importes inválidos, plazos fuera de dominio y aportes superiores al saldo de la meta", () => {
  for (const n of [NaN, Infinity, -1, 1.2, undefined, Number.MAX_SAFE_INTEGER])
    for (const key of ["target", "saved", "capacity", "actual", "weeks"])
      assert.throws(() => afterFirstWeek({ ...practiceGoal, [key]: n }));
  for (const bad of [
    { target: 0 },
    { weeks: 0 },
    { weeks: 53 },
    { actual: 4801 },
  ])
    assert.throws(() => afterFirstWeek({ ...practiceGoal, ...bad }));
});
test("las variantes distinguen ampliar el plazo, mantenerlo y pausar", () => {
  assert.deepEqual(
    challengeGoals.map((g) => {
      const a = afterFirstWeek(g);
      return [a.weekly, a.action];
    }),
    [
      [1200, "extend"],
      [1050, "keep"],
      [1000, "pause"],
    ],
  );
});
test("solo recupera simulaciones completas de la versión prevista", () => {
  assert.deepEqual(
    readSavedGoal(JSON.stringify({ version: 1, goal: practiceGoal })),
    practiceGoal,
  );
  for (const text of [
    null,
    "{",
    "null",
    '{"version":0}',
    JSON.stringify({ version: 1, goal: { ...practiceGoal, weeks: 0 } }),
  ])
    assert.equal(readSavedGoal(text), null);
});
