import test from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../src/curriculum/catalog.ts";
import { currentLevel, levels, recommended, allowedModules, placeLabel } from "../src/curriculum/levels.ts";
import { parsePlacement, placementBank, result, step } from "../src/curriculum/placement.ts";

const published = catalog.filter((e) => e.status === "beta");
const done = (...ids: string[]) =>
  new Map(ids.map((id) => [catalog.find((e) => e.id === id)!.prefix + "mastered", "1"]));

test("los cinco niveles reparten los 24 módulos sin repetir ni dejar ninguno", () => {
  const ids = levels.flatMap((l) => l.modules);
  assert.equal(ids.length, 24);
  assert.equal(new Set(ids).size, 24);
  for (const entry of catalog) assert.ok(ids.includes(entry.id), entry.id);
  for (const level of levels) {
    for (const id of level.essential) assert.ok(level.modules.includes(id));
    // Cada nivel tiene algo cursable en la versión pública.
    assert.ok(level.modules.some((id) => published.some((e) => e.id === id)), `nivel ${level.number}`);
  }
});

test("el banco del test tiene cuatro preguntas por nivel, cada una de un módulo de ese nivel", () => {
  for (const level of levels) {
    const bank = placementBank.filter((p) => p.level === level.number);
    assert.equal(bank.length, 4);
    for (const p of bank) {
      assert.ok(level.modules.includes(p.module));
      assert.equal(p.question.correct.length, 1);
      assert.ok(!p.question.alternatives.includes(p.question.correct[0]));
    }
  }
});

test("el test empieza por el nivel 1 y corta con dos fallos", () => {
  assert.equal(step([]).next?.level, 1);
  const r = result([false, false], "2026-12-16");
  assert.equal(r.level, 1);
  assert.equal(r.start, "saldos");
  assert.deepEqual(r.byLevel[1], [0, 2]);
});

test("con tres aciertos se pasa de nivel sin la cuarta pregunta", () => {
  assert.equal(step([true, true, true]).next?.level, 2);
  const r = result([true, true, true, true, false, true, true, false, true, false], "2026-12-16");
  assert.equal(r.level, 3);
  assert.deepEqual(r.skipped, [1, 2]);
  assert.equal(r.start, "tiempo-dinero");
});

test("quien acierta todo queda en el nivel 5", () => {
  const r = result(Array(20).fill(true), "2026-12-16");
  assert.equal(r.level, 5);
  assert.equal(step(Array(15).fill(true)).done, true);
});

test("la ubicación guardada se valida y lo raro se descarta", () => {
  assert.equal(parsePlacement("{malo"), null);
  assert.equal(parsePlacement(JSON.stringify({ version: 2, level: 3 })), null);
  assert.equal(parsePlacement(JSON.stringify({ version: 1, level: 9 })), null);
  const ok = parsePlacement(JSON.stringify({ version: 1, level: 3, skipped: [1, 2, 4], start: "inventado" }));
  assert.deepEqual(ok?.skipped, [1, 2]);
  assert.equal(ok?.start, null);
});

test("sin test, la ruta empieza en el nivel 1 y avanza con los módulos logrados", () => {
  assert.equal(currentLevel(new Map(), published, null).number, 1);
  assert.equal(recommended(new Map(), published, null)?.id, "saldos");
  const level1 = done("saldos", "compromisos");
  assert.equal(currentLevel(level1, published, null).number, 2);
  assert.equal(recommended(level1, published, null)?.id, "ahorro");
});

test("con test, «Continuar» va al módulo sugerido y nunca a uno sin publicar", () => {
  const placed = { level: 3, start: "tiempo-dinero" };
  // «El tiempo y el dinero» no está publicado: se ofrece el primer módulo cursable del nivel.
  assert.equal(recommended(new Map(), published, placed)?.id, "comisiones");
  assert.equal(recommended(new Map(), catalog, placed)?.id, "tiempo-dinero");
  // Un nivel ya logrado de verdad empuja al siguiente aunque el test dijera menos.
  assert.equal(currentLevel(done("comisiones"), published, 3).number, 4);
});

test("el reto del día alcanza hasta el nivel ubicado y uno más", () => {
  const allowed = allowedModules(1);
  assert.ok(allowed.has(1) && allowed.has(8) && !allowed.has(14));
  assert.ok(allowedModules(3).has(19));
  assert.equal(placeLabel("comisiones"), "Nivel 3 · 3 de 4");
});
