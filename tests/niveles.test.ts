import test from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../src/curriculum/catalog.ts";
import { currentLevel, levels, recommended, allowedModules, placeLabel } from "../src/curriculum/levels.ts";
import { levelStep, levelTestStart, nextSet, parsePlacement, placementBanks, result, skipLevel, step } from "../src/curriculum/placement.ts";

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

test("cada juego del test tiene cuatro preguntas por nivel, cada una de un módulo de ese nivel", () => {
  for (const level of levels) for (const placementBank of placementBanks) {
    const bank = placementBank.filter((p) => p.level === level.number);
    assert.equal(bank.length, 4);
    for (const p of bank) {
      assert.ok(level.modules.includes(p.module));
      assert.equal(p.question.correct.length, 1);
      assert.ok(!p.question.alternatives.includes(p.question.correct[0]));
    }
  }
});

test("los dos juegos miden los mismos módulos en el mismo orden, con preguntas distintas", () => {
  const [a, b] = placementBanks;
  assert.deepEqual(b.map((p) => [p.level, p.module]), a.map((p) => [p.level, p.module]));
  for (let i = 0; i < a.length; i++) assert.notEqual(b[i].question.prompt, a[i].question.prompt);
  assert.equal(new Set(b.map((p) => p.question.prompt)).size, b.length);
});

test("la primera vez toca el primer juego y al repetir se alterna", () => {
  assert.equal(nextSet(null), 0);
  assert.equal(nextSet({ set: 0 }), 1);
  assert.equal(nextSet({ set: 1 }), 0);
  // Un resultado guardado antes de existir el segundo juego cuenta como el primero.
  assert.equal(nextSet(parsePlacement(JSON.stringify({ version: 1, level: 2 }))), 1);
  assert.equal(step([], 1).next?.question.prompt, placementBanks[1][0].question.prompt);
  const r = result([true, true, true, false, false], "2026-12-18", 1);
  assert.equal(r.set, 1);
  assert.equal(r.level, 2);
  assert.equal(r.start, "ahorro");
  assert.equal(parsePlacement(JSON.stringify(r))?.set, 1);
});

test("la prueba de nivel usa las 4 preguntas de ese nivel: 3 aciertos pasan, 2 fallos cortan", () => {
  assert.equal(levelStep([], 2).next?.module, "ahorro");
  assert.equal(levelStep([], 2, 1).next?.question.prompt, placementBanks[1][4].question.prompt);
  const pass = levelStep([true, false, true, true], 2);
  assert.deepEqual([pass.done, pass.passed, pass.right, pass.asked], [true, true, 3, 4]);
  const quick = levelStep([true, true, true], 2);
  assert.deepEqual([quick.done, quick.passed, quick.asked], [true, true, 3]);
  const fail = levelStep([true, false, false], 2);
  assert.deepEqual([fail.done, fail.passed], [true, false]);
  assert.equal(levelTestStart([true, false, false], 2), "imprevistos");
  assert.equal(levelStep([true, false], 2).done, false);
});

test("aprobar la prueba sube un nivel y suma el saltado sin perder lo anterior", () => {
  const first = skipLevel(null, 1, { right: 3, asked: 3 }, "2026-12-18", 1);
  assert.deepEqual([first.level, first.skipped, first.start, first.set], [2, [1], null, 1]);
  const placed = result([true, true, true, true, false, true, true, false, true, false], "2026-12-16");
  const later = skipLevel(placed, 3, { right: 4, asked: 4 }, "2026-12-18");
  assert.deepEqual([later.level, later.skipped], [4, [1, 2, 3]]);
  assert.deepEqual(later.byLevel[3], [4, 4]);
  assert.deepEqual(later.byLevel[1], placed.byLevel[1]);
  // Saltar el nivel 4 deja en el 5, el último.
  assert.equal(skipLevel(later, 4, { right: 3, asked: 3 }, "2026-12-18").level, 5);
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

test("el test de ubicación y la prueba de nivel no mezclan monedas en ningún país", async () => {
  const { placementBanks } = await import("../src/curriculum/placement.ts");
  const { localizeStandalone } = await import("../src/curriculum/localize.ts");
  const { moduleMoney } = await import("../src/localMoney.ts");
  const { packs } = await import("../src/game/locale.ts");
  for (const pack of packs) {
    const m = moduleMoney(pack);
    for (const bank of placementBanks)
      for (const item of bank) {
        const text = JSON.stringify(localizeStandalone(item.question, m));
        // Todo el test va en dólares: con Chile no aparece una pregunta en CLP junto a otras en US$.
        assert.doesNotMatch(text, /\bBs\b|\b(CLP|COP|PEN|MXN|ARS|EUR)\b|€/, `${pack.id}: ${item.question.prompt}`);
      }
  }
});
