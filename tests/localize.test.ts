import assert from "node:assert/strict";
import test from "node:test";
import { courses } from "../src/curriculum/courses.ts";
import { deepen } from "../src/curriculum/deepen.ts";
import { localizeCourse, localizeQuestion, localizeText } from "../src/curriculum/localize.ts";
import type { CourseUnit, Question } from "../src/curriculum/model.ts";
import { moduleMoney } from "../src/localMoney.ts";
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
    ...unit.lessons.flatMap((l) => [l.title, l.scene, l.explanation, ...q(l.check)]),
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

test("con Venezuela e Internacional los módulos salen tal como están escritos", () => {
  for (const id of ["ve", "neutro"]) {
    const m = moduleMoney(packById(id));
    for (const s of all) assert.equal(localizeText(s, m), s.replace(/\{tasa:([\d,]+)\}/g, "$1"));
  }
});

test("en cada país no queda ni un Bs, ni un bolívar, ni una plantilla", () => {
  for (const pack of packs.filter((p) => p.symbol && p.id !== "ve")) {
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
  assert.equal(localizeText("Conservar los Bs para el gasto en Bs.", co), "Conservar los pesos colombianos para el gasto en pesos colombianos.");
  const es = moduleMoney(packById("es"));
  assert.equal(plain(localizeText("Aproximadamente Bs 10,33 por título.", es)), "Aproximadamente 0,21 € por título.");
  const mx = moduleMoney(packById("mx"));
  assert.equal(plain(localizeText("Se intercambian Bs 48.", mx)), "Se intercambian MX$ 19.20.");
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
});
