import test from "node:test";
import assert from "node:assert/strict";
import {
  classFormat,
  classRoundKey,
  cleanClassName,
  joinLink,
  latestRows,
  newClassCode,
  normalizeCode,
  parseJoin,
  parseRows,
  summarize,
  placementText,
} from "../src/game/classroom.ts";
import { dailyRound, weekPlan } from "../src/game/daily.ts";
import { addDays, newGame, record } from "../src/game/engine.ts";
import { csvColumns, exportCsv } from "../src/game/metrics.ts";
import { classResult, classStart } from "../src/game/classroom.ts";

test("el código de clase es corto y se acepta escrito de varias formas", () => {
  const code = newClassCode();
  assert.match(code, /^AULA-[A-HJKMNP-Z2-9]{4}$/);
  assert.equal(normalizeCode(" aula-7k3q "), "AULA-7K3Q");
  assert.equal(normalizeCode("7k3q"), "AULA-7K3Q");
  assert.equal(normalizeCode("AULA-7K3"), null);
  // La O y el 0 se confunden: no se usan.
  assert.equal(normalizeCode("AULA-7K0Q"), null);
});

test("el enlace de la clase lleva código y nombre, sin caracteres que rompan el CSV", () => {
  const name = cleanClassName('  4.º año, "B"  <script> ');
  assert.equal(name, "4.º año B script");
  const link = joinLink("https://rubicon.app/", { code: "AULA-7K3Q", name: "4.º año B" });
  assert.equal(link.split("#")[1], "unirse");
  const back = parseJoin(new URL(link).search);
  assert.deepEqual(back, { code: "AULA-7K3Q", name: "4.º año B" });
  assert.equal(parseJoin("?aula=no-es-un-codigo"), null);
  assert.equal(parseJoin("?aula=AULA-7K3Q")?.name, "");
});

test("el enlace lleva cómo empieza la clase; los enlaces anteriores no indican nada", () => {
  const test1 = joinLink("https://rubicon.app/", { code: "AULA-7K3Q", name: "4.º B", start: "test" });
  assert.match(test1, /inicio=test/);
  assert.equal(parseJoin(new URL(test1).search)?.start, "test");
  const together = joinLink("https://rubicon.app/", { code: "AULA-7K3Q", name: "4.º B", start: "together" });
  assert.match(together, /inicio=junta/);
  assert.equal(parseJoin(new URL(together).search)?.start, "together");
  assert.equal(parseJoin("?aula=AULA-7K3Q&clase=4B")?.start, undefined);
  assert.equal(parseJoin("?aula=AULA-7K3Q&inicio=otra")?.start, undefined);
  // Solo cuenta la clase a la que se unió, nunca la propia del docente.
  const joined = { ...newGame(), classroom: { code: "AULA-7K3Q", name: "4.º B", joined: "2026-12-15", start: "test" as const } };
  assert.equal(classStart(joined), "test");
  assert.equal(classStart({ ...joined, teacher: { code: "AULA-7K3Q", name: "4.º B" } }), null);
  assert.equal(classStart(newGame()), null);
});

test("toda la clase juega las mismas tarjetas cada semana, y cambian a la semana siguiente", () => {
  const week = "2026-12-14";
  const format = classFormat("AULA-7K3Q", week);
  assert.ok(weekPlan.includes(format));
  const a = dailyRound(classRoundKey("AULA-7K3Q", week), format, 24).map((c) => c.id);
  const b = dailyRound(classRoundKey("AULA-7K3Q", week), format, 24).map((c) => c.id);
  assert.deepEqual(a, b);
  const next = addDays(week, 7);
  const c = dailyRound(classRoundKey("AULA-7K3Q", next), classFormat("AULA-7K3Q", next), 24).map((x) => x.id);
  assert.notDeepEqual(a, c);
});

function student(code: string, aula: string | null, days: number[], week: { right: number; total: number } | null) {
  let s = { ...newGame(), pilotCode: code, introDone: "2026-12-01" };
  for (const d of days) s = record(s, "daily", addDays("2026-12-01", d), { asked: 5, firstTry: 4 }).state;
  return {
    ...s,
    classroom: aula ? { code: aula, name: "4.º B", joined: "2026-12-01" } : null,
    classWeek: week && aula ? { code: aula, week: "2026-12-14", ...week } : null,
  };
}

test("la fila lleva la clase y el reto de clase de esta semana", () => {
  const s = student("R-AAAA", "AULA-7K3Q", [0, 1], { right: 4, total: 5 });
  const csv = exportCsv(s, "2026-12-15");
  const [header, values] = csv.trim().split("\n");
  assert.deepEqual(header.split(","), [...csvColumns]);
  const row = parseRows(csv)[0];
  assert.equal(row.aula, "AULA-7K3Q");
  assert.equal(row.reto_clase, "4");
  assert.equal(row.reto_clase_total, "5");
  assert.equal(values.split(",").length, csvColumns.length);
  // La semana siguiente, el reto de clase de la semana pasada ya no se envía.
  assert.equal(parseRows(exportCsv(s, "2026-12-22"))[0].reto_clase, "");
});

test("el resumen del grupo filtra por clase, no cuenta dos veces y promedia el reto de clase", () => {
  const today = "2026-12-15";
  const text = [
    exportCsv(student("R-AAAA", "AULA-7K3Q", [0, 1], { right: 4, total: 5 }), today),
    exportCsv(student("R-BBBB", "AULA-7K3Q", [0], { right: 2, total: 5 }), today),
    // R-AAAA envía de nuevo: cuenta una sola vez.
    exportCsv(student("R-AAAA", "AULA-7K3Q", [0, 1], { right: 4, total: 5 }), today),
    exportCsv(student("R-CCCC", "AULA-ZZZZ", [0], null), today),
    exportCsv(student("R-DDDD", null, [0], null), today),
  ].join("\n");
  const rows = parseRows(text);
  assert.equal(rows.length, 5);
  assert.equal(latestRows(rows).length, 4);
  const mine = summarize(rows, "AULA-7K3Q");
  assert.equal(mine.people, 2);
  assert.equal(mine.otherClasses, 2);
  assert.deepEqual(mine.classChallenge, { played: 2, right: 6, total: 10 });
  const d1 = mine.metrics.find((m) => m.label.includes("D1"))!;
  assert.equal(d1.value, 0.5);
  assert.equal(d1.base, 2);
  const intro = mine.metrics[0];
  assert.equal(intro.met, true);
  assert.equal(summarize(rows).people, 4);
});

test("se aceptan filas pegadas desde una hoja de cálculo con punto y coma o tabuladores", () => {
  const csv = exportCsv(student("R-AAAA", "AULA-7K3Q", [0], null), "2026-12-15");
  assert.equal(parseRows(csv.replace(/,/g, ";"))[0].codigo, "R-AAAA");
  assert.equal(parseRows(csv.replace(/,/g, "\t"))[0].aula, "AULA-7K3Q");
  assert.equal(parseRows("hola\nnada que ver").length, 0);
});

test("cambiar de clase deja pendiente el reto de la nueva; salir y volver no da otro primer intento", () => {
  const s = student("R-AAAA", "AULA-7K3Q", [0], { right: 4, total: 5 });
  assert.equal(classResult(s, "2026-12-15")?.right, 4);
  const other = { ...s, classroom: { code: "AULA-ZZZZ", name: "5.º A", joined: "2026-12-15" } };
  assert.equal(classResult(other, "2026-12-15"), null);
  assert.equal(parseRows(exportCsv(other, "2026-12-15"))[0].reto_clase, "");
  const back = { ...other, classroom: s.classroom };
  assert.equal(classResult(back, "2026-12-15")?.right, 4);
});

test("se leen filas pegadas desde WhatsApp o guardadas por una hoja de cálculo con comillas", () => {
  const csv = exportCsv(student("R-AAAA", "AULA-7K3Q", [0], { right: 4, total: 5 }), "2026-12-15").trim();
  const [header, row] = csv.split("\n");
  const whatsapp = `[15/12/26, 10:01] Ana: Mi resultado: 4/5. Datos para el resumen:\n${header}\n${row}`;
  assert.equal(parseRows(whatsapp)[0].codigo, "R-AAAA");
  const android = `15/12/2026, 10:00 - Ana: ${header}\n15/12/2026, 10:00 - Ana: ${row}`;
  assert.equal(parseRows(android)[0].aula, "AULA-7K3Q");
  const sheet = `"${header}"\r\n"${row}"\r\n`;
  assert.equal(parseRows("\ufeff" + sheet)[0].reto_clase, "4");
  // Una fila con el total del reto en 0 no rompe el promedio.
  const zero = parseRows(csv.replace(/,4,5,$/, ",0,0,"));
  assert.equal(summarize(zero).classChallenge, null);
});

test("la fila lleva el nivel de ubicación y el resumen cuenta cuántos hay en cada nivel", () => {
  const today = "2026-12-15";
  const row = (code: string, level: number | null) => exportCsv(student(code, "AULA-7K3Q", [0], null), today, level);
  assert.equal(parseRows(row("R-AAAA", 3))[0].ubicacion_nivel, "3");
  assert.equal(parseRows(row("R-BBBB", null))[0].ubicacion_nivel, "");
  // Sin nadie con test, no hay línea de ubicación.
  assert.deepEqual(summarize(parseRows(row("R-BBBB", null))).placement, []);
  // Una fila del formato anterior, sin la columna, cuenta como sin test.
  const old = row("R-DDDD", null).replace(",ubicacion_nivel", "").replace(/,$/m, "");
  const s = summarize(parseRows([row("R-AAAA", 2), row("R-CCCC", 2), row("R-EEEE", 1), old].join("\n")));
  assert.deepEqual(s.placement, [[1, 1], [2, 2], [0, 1]]);
  assert.equal(placementText(s), "Nivel 1: 1 · Nivel 2: 2 · sin test: 1");
});
