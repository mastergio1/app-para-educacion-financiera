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
} from "../src/game/classroom.ts";
import { dailyRound, weekPlan } from "../src/game/daily.ts";
import { addDays, newGame, record } from "../src/game/engine.ts";
import { csvColumns, exportCsv } from "../src/game/metrics.ts";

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
  assert.equal(parseJoin("?aula=AULA-7K3Q")?.name, "Mi clase");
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
    classWeek: week ? { week: "2026-12-14", ...week } : null,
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
