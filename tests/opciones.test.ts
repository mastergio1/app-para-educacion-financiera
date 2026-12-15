import assert from "node:assert/strict";
import test from "node:test";
import { courses } from "../src/curriculum/courses.ts";
import { deepen } from "../src/curriculum/deepen.ts";
import { tells } from "../src/curriculum/fairness.ts";
import { quick } from "../src/game/bank.ts";

/** Todas las preguntas de opción múltiple del pensum y del banco de retos. */
function allQuestions() {
  const list: { where: string; correct: string[]; alternatives: string[] }[] = [];
  for (const unit of courses) {
    unit.lessons.forEach((l, i) => list.push({ where: `${unit.id} · lección ${i + 1}`, ...l.check }));
    unit.cases.forEach((c, i) => {
      for (const part of ["decision", "reason", "change"] as const)
        list.push({ where: `${unit.id} · caso ${i + 1} · ${part}`, ...c[part] });
    });
  }
  for (const [id, x] of Object.entries(deepen)) list.push({ where: `profundiza · ${id}`, ...x });
  for (const x of quick) list.push({ where: `reto · ${x.id}`, correct: [x.correct], alternatives: [...x.wrong] });
  return list;
}

test("ninguna respuesta se delata por ser la más larga o la única con cifras", () => {
  const flagged = allQuestions()
    .map((x) => ({ ...x, found: tells(x.correct, x.alternatives) }))
    .filter((x) => x.found.length)
    .map((x) => `${x.where}: ${x.found.join(", ")} → «${x.correct[0]}»`);
  assert.deepEqual(flagged, []);
});

test("la correcta no es siempre la más corta (el arreglo no debe crear la pista contraria)", () => {
  const list = allQuestions().filter((x) => x.correct.length === 1);
  const shortest = list.filter((x) => x.correct[0].length < Math.min(...x.alternatives.map((a) => a.length)));
  assert.ok(shortest.length / list.length < 0.5, `${shortest.length} de ${list.length} son la más corta`);
});

test("el detector reconoce las dos pistas", () => {
  assert.deepEqual(tells(["Pagar US$20 de la cuota antes del día 5"], ["No pagar", "Esperar"]), [
    "la más larga",
    "la única con cifras",
  ]);
  assert.deepEqual(tells(["Pagar US$20"], ["Pagar US$25", "Esperar al día 9"]), []);
});
