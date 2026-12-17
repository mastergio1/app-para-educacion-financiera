import assert from "node:assert/strict";
import test from "node:test";
import { courses } from "../src/curriculum/courses.ts";
import { deepen } from "../src/curriculum/deepen.ts";
import { localizeCourse, localizeQuestion, localizeStandalone, localizeText } from "../src/curriculum/localize.ts";
import type { CourseUnit, Question } from "../src/curriculum/model.ts";
import { labMoney, moduleMoney } from "../src/localMoney.ts";
import { packById, packs } from "../src/game/locale.ts";

function strings(unit: CourseUnit): string[] {
  const q = (x: Question) => [
    x.prompt,
    x.hint,
    ...x.correct,
    ...x.alternatives,
    ...Object.entries(x.followUps ?? {}).flat(),
  ];
  return [
    unit.objective,
    ...unit.lessons.flatMap((l) => [
      l.title,
      l.scene,
      l.explanation,
      ...q(l.check),
      ...(l.visual ? [l.visual.caption, ...l.visual.columns, ...l.visual.rows.flatMap((r) => r.cells)] : []),
      ...(l.takeaway ? [l.takeaway.figure, l.takeaway.text] : []),
    ]),
    ...unit.cases.flatMap((c) => [
      c.title,
      c.brief,
      c.solution,
      ...q(c.decision),
      ...q(c.reason),
      ...q(c.change),
      ...(c.numeric ? [c.numeric.label, c.numeric.hint] : []),
    ]),
  ];
}
const all = [
  ...courses.flatMap(strings),
  ...Object.values(deepen).flatMap((x) => [x.prompt, x.hint, ...x.correct, ...x.alternatives]),
];
/** Fuera de Venezuela, el símbolo va con un espacio de no separación. */
const plain = (s: string) => s.replace(/\u00a0/g, " ");

test("con Venezuela los módulos salen tal como están escritos", () => {
  const m = moduleMoney(packById("ve"));
  for (const s of all) assert.equal(localizeText(s, m), s.replace(/\{tasa:([\d,]+)\}/g, "$1"));
});

test("con Internacional los módulos usan pesos de ejemplo a la misma escala", () => {
  const m = moduleMoney(packById("neutro"));
  assert.equal(plain(localizeText("Tienes Bs 900 y US$10 a Bs 50/US$.", m)), "Tienes 900 pesos y US$10 a 50 pesos/US$.");
  assert.equal(localizeText("Conservar los Bs para el gasto en Bs.", m), "Conservar los pesos de ejemplo para el gasto en pesos.");
});

test("en cada país no queda ni un Bs, ni un bolívar, ni una plantilla", () => {
  for (const pack of packs.filter((p) => p.id !== "ve")) {
    const m = moduleMoney(pack);
    for (const s of all) {
      const out = localizeText(s, m);
      assert.doesNotMatch(out, /\bBs\b|bolívar|\{tasa/, `${pack.id}: ${out}`);
    }
  }
});

test("los importes se escalan con la tasa del país y las cuentas siguen cuadrando", () => {
  const co = moduleMoney(packById("co"));
  assert.equal(plain(localizeText("Tienes Bs 900 y US$10 a Bs 50/US$.", co)), "Tienes COP 72.000 y US$10 a COP 4.000/US$.");
  assert.equal(plain(localizeText("Bs 1.000 ÷ {tasa:50} = US$20", co)), "COP 80.000 ÷ 4.000 = US$20");
  assert.equal(plain(localizeText("Bs 1.200 − Bs 1.500 = −Bs 300.", co)), "COP 96.000 − COP 120.000 = −COP 24.000.");
  assert.equal(localizeText("Conservar los Bs para el gasto en Bs.", co), "Conservar los pesos colombianos para el gasto en pesos.");
  const es = moduleMoney(packById("es"));
  assert.equal(plain(localizeText("Bs 10,50 por título.", es)), "0,21 € por título.");
  // Un importe que no se puede escribir exacto en la moneda del país es un error del texto.
  assert.throws(() => localizeText("Bs 10,33", es), RangeError);
  const mx = moduleMoney(packById("mx"));
  assert.equal(plain(localizeText("Se intercambian Bs 48.", mx)), "Se intercambian MX$ 19.20.");
  // En México y Perú los decimales van con punto también fuera de los importes locales.
  assert.equal(plain(localizeText("US$200 × 0,02 = US$4; US$1.250,50 y 1,20 × 1,10.", mx)), "US$200 × 0.02 = US$4; US$1,250.50 y 1.20 × 1.10.");
});

test("sin dólares en el bloque, los importes no se achican por debajo de la escala de Venezuela", () => {
  const es = moduleMoney(packById("es"));
  const question = { prompt: "Tienes Bs 4 en billetes y Bs 600 al mes.", correct: ["Bs 604"], alternatives: ["Bs 4"], hint: "Suma." };
  assert.equal(plain(localizeStandalone(question, es).prompt), "Tienes 4 € en billetes y 600 € al mes.");
  const withUsd = { ...question, prompt: "Tienes Bs 600 y US$12." };
  assert.equal(plain(localizeStandalone(withUsd, es).prompt), "Tienes 12 € y US$12.");
  // Colombia y Argentina ya están por encima: no cambian.
  const co = moduleMoney(packById("co"));
  assert.equal(plain(localizeStandalone(question, co).prompt), "Tienes COP 320 en billetes y COP 48.000 al mes.");
});

test("el laboratorio de devaluación parte de una cotización parecida a la del país", () => {
  const cases: [string, string][] = [["ve", "Bs 12"], ["co", "COP 4.800"], ["mx", "MX$ 24"], ["es", "1,20 €"], ["pe", "S/ 4.80"], ["ar", "ARS 1.200"]];
  for (const [id, quote] of cases) assert.equal(plain(localizeText("Bs 12", labMoney(moduleMoney(packById(id))))), quote, id);
});

test("las cifras se leen como se muestran: con símbolo, espacios y miles", () => {
  const mx = moduleMoney(packById("mx"));
  assert.equal(mx.parse("1,048.00"), 104800);
  assert.equal(mx.parse("MX$ 1,940"), 194000);
  assert.equal(mx.parse("$48"), 4800);
  const es = moduleMoney(packById("es"));
  assert.equal(es.parse("1.048,50"), 104850);
  assert.equal(es.parse("2,40 €"), 240);
  const co = moduleMoney(packById("co"));
  assert.equal(co.parse("9.600,00"), 9600);
  assert.equal(co.parse("COP 9.600"), 9600);
  assert.equal(co.parse("9.600,50"), null);
});

test("las respuestas numéricas en moneda local se escalan y se pueden escribir", () => {
  let local = 0;
  for (const pack of packs) {
    const m = moduleMoney(pack);
    for (const unit of courses) {
      for (const c of localizeCourse(unit, m).cases) {
        if (!c.numeric?.local) continue;
        local++;
        // Lo que la persona escribe con el formato del país se lee como la respuesta.
        const unitSize = m.decimals === 0 ? 1 : 100;
        const typed = m.short(Math.round(c.numeric.answer * unitSize)).replace(m.symbol, "").replace(/ | /g, "").replace("−", "-");
        const parsed = m.parse(typed);
        assert.ok(parsed !== null, `${pack.id} ${unit.id}: ${typed}`);
        assert.equal(parsed! / unitSize, c.numeric.answer, `${pack.id} ${unit.id}`);
      }
    }
  }
  assert.ok(local >= 4 * packs.length);
  const co = moduleMoney(packById("co"));
  const deudas = localizeCourse(courses.find((u) => u.id === "deudas")!, co);
  assert.equal(deudas.cases.find((c) => c.numeric?.local)!.numeric!.answer, 120 * 80);
  assert.match(deudas.cases.find((c) => c.numeric?.local)!.numeric!.label, /pesos colombianos/);
});

test("las respuestas correctas siguen siendo correctas después de traducir la moneda", () => {
  const ar = moduleMoney(packById("ar"));
  for (const unit of courses) {
    const out = localizeCourse(unit, ar);
    out.lessons.forEach((l, i) => {
      const before = unit.lessons[i].check;
      assert.equal(l.check.correct.length, before.correct.length);
      assert.equal(new Set([...l.check.correct, ...l.check.alternatives]).size, before.correct.length + before.alternatives.length);
      for (const k of Object.keys(l.check.followUps ?? {})) assert.ok(l.check.alternatives.includes(k) || l.check.correct.includes(k), k);
    });
  }
  for (const q of Object.values(deepen)) {
    const out = localizeQuestion(q, ar);
    assert.equal(out.correct.length, q.correct.length);
  }
  // En todos los países, cada importe del pensum queda exacto (si no, localizeText lanza).
  for (const pack of packs) {
    const m = moduleMoney(pack);
    for (const unit of courses) localizeCourse(unit, m);
    for (const q of Object.values(deepen)) localizeStandalone(q, m);
  }
});

test("las tablas de las lecciones nuevas salen en la moneda y el formato del país", () => {
  const co = moduleMoney(packById("co"));
  const monedas = localizeCourse(courses.find((u) => u.id === "monedas")!, co);
  const remesa = monedas.lessons.find((l) => l.visual)!;
  assert.deepEqual(remesa.visual!.rows[1].cells.map(plain), ["Tasa que aplica (por US$)", "COP 4.000", "COP 3.680"]);
  const mx = moduleMoney(packById("mx"));
  const deudas = localizeCourse(courses.find((u) => u.id === "deudas")!, mx);
  const minimo = deudas.lessons.find((l) => l.title === "El pago mínimo de la tarjeta")!;
  assert.match(minimo.takeaway!.text, /US\$257\.99/);
  // Cada lección con tabla tiene su cifra final.
  const withTable = courses.flatMap((u) => u.lessons).filter((l) => l.visual);
  assert.equal(withTable.length, 5);
  for (const l of withTable) assert.ok(l.takeaway, l.title);
});
