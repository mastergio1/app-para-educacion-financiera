import test from "node:test";
import assert from "node:assert/strict";
import { addDays, newGame, parseGame, record } from "../src/game/engine.ts";
import type { GameState } from "../src/game/engine.ts";
import { csvColumns, exportCsv, exportRow, newPilotCode, pilotMetrics } from "../src/game/metrics.ts";

const start = "2026-11-02";
function playOn(days: number[], detail = {}): GameState {
  let s = newGame();
  for (const d of days) s = record(s, "daily", addDays(start, d), detail).state;
  return s;
}

test("sin actividad, todo queda pendiente", () => {
  const m = pilotMetrics(newGame(), start);
  assert.equal(m.daysSinceStart, null);
  assert.equal(m.d1, null);
  assert.equal(m.d7, null);
  assert.equal(m.accuracy, null);
});

test("volver al día 1, a la segunda semana y al mes", () => {
  const s = playOn([0, 1, 9, 31]);
  const m = pilotMetrics(s, addDays(start, 40));
  assert.deepEqual([m.d1, m.d7, m.d30], [true, true, true]);
  assert.equal(m.activeDays, 4);
  assert.equal(m.daysSinceStart, 40);
});

test("no volver es «no» solo cuando la ventana ya terminó", () => {
  const s = playOn([0]);
  assert.equal(pilotMetrics(s, addDays(start, 1)).d1, null);
  assert.equal(pilotMetrics(s, addDays(start, 2)).d1, false);
  assert.equal(pilotMetrics(s, addDays(start, 10)).d7, null);
  assert.equal(pilotMetrics(s, addDays(start, 14)).d7, false);
  assert.equal(pilotMetrics(s, addDays(start, 36)).d30, null);
  assert.equal(pilotMetrics(s, addDays(start, 37)).d30, false);
});

test("aciertos al primer intento: rango sano entre 60 % y 85 %", () => {
  let s = playOn([0, 1], { asked: 5, firstTry: 4 });
  let m = pilotMetrics(s, addDays(start, 1));
  assert.equal(m.asked, 10);
  assert.equal(m.firstTry, 8);
  assert.equal(m.accuracy, 0.8);
  assert.equal(m.band, "en rango");
  s = playOn([0, 1], { asked: 5, firstTry: 5 });
  assert.equal(pilotMetrics(s, addDays(start, 1)).band, "alta");
  s = playOn([0, 1], { asked: 5, firstTry: 2 });
  assert.equal(pilotMetrics(s, addDays(start, 1)).band, "baja");
  // Con menos de 10 preguntas, el porcentaje no se muestra.
  s = playOn([0], { asked: 5, firstTry: 5 });
  assert.equal(pilotMetrics(s, start).accuracy, null);
});

test("los aciertos nunca superan las preguntas y no dan XP", () => {
  const plain = playOn([0]);
  const s = playOn([0], { asked: 3, firstTry: 9 });
  assert.equal(s.counters.firstTry, 3);
  assert.equal(s.xp, plain.xp);
});

test("un estado guardado antes de la fase 8 empieza los conteos en cero", () => {
  const old = JSON.parse(JSON.stringify(playOn([0])));
  delete old.counters.asked;
  delete old.counters.firstTry;
  const s = parseGame(JSON.stringify(old));
  assert.equal(s.counters.asked, 0);
  assert.equal(pilotMetrics(s, start).asked, 0);
});

test("seguir tras un protector se mide una semana después", () => {
  // Juega los días 0 y 1, falta el 2 (lo cubre el protector), vuelve el 3 y el 10.
  const s = playOn([0, 1, 3, 10]);
  assert.deepEqual(s.frozenDays, [addDays(start, 2)]);
  assert.equal(pilotMetrics(s, addDays(start, 5)).keptAfterSave, null);
  assert.equal(pilotMetrics(s, addDays(start, 12)).keptAfterSave, true);
  const gone = playOn([0, 1, 3]);
  assert.equal(pilotMetrics(gone, addDays(start, 20)).keptAfterSave, false);
});

test("la fila exportada no lleva fechas y respeta las columnas", () => {
  const s = playOn([0, 1], { asked: 5, firstTry: 4 });
  const row = exportRow(s, addDays(start, 1));
  assert.deepEqual(Object.keys(row), [...csvColumns]);
  const csv = exportCsv(s, addDays(start, 1));
  assert.doesNotMatch(csv, /\d{4}-\d{2}-\d{2}/);
  const [header, values] = csv.trim().split("\n");
  assert.equal(header.split(",").length, values.split(",").length);
  assert.match(values, /^3,,,neutro,2,1,0,1,,,2,2,0,10,8,/);
});

test("el código del piloto es corto, sin letras que se confunden, y va en la fila", () => {
  const code = newPilotCode();
  assert.match(code, /^R-[A-HJKMNP-Z2-9]{4}$/);
  const s = { ...playOn([0]), pilotCode: code };
  assert.equal(exportRow(s, start).codigo, code);
  assert.equal(parseGame(JSON.stringify(playOn([0]))).pilotCode, null);
});
