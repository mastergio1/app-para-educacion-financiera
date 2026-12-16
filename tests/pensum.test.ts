import test from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../src/curriculum/catalog.ts";
import { courses } from "../src/curriculum/courses.ts";
import { gradeCase, options } from "../src/curriculum/model.ts";

test("24 módulos reales, seis por pilar, rutas y claves históricas estables", () => {
  assert.deepEqual(
    catalog.map((x) => x.number),
    Array.from({ length: 24 }, (_, i) => i + 1),
  );
  for (const pillar of ["Organiza", "Ahorra", "Aprende", "Practica"])
    assert.equal(catalog.filter((x) => x.pillar === pillar).length, 6);
  assert.equal(new Set(catalog.map((x) => x.route)).size, 24);
  assert.equal(new Set(catalog.map((x) => x.prefix)).size, 24);
  assert.deepEqual(
    catalog.filter((x) => x.status === "beta").map((x) => x.number),
    [1, 2, 7, 8, 13, 14, 19, 20],
  );
  assert.equal(catalog[13].prefix, "rubicon:comisiones:v1:");
  assert.equal(catalog[18].route, "#aprende-noticias");
});

test("cada alta implementa tres lecciones y dos casos completos, con crédito solo por todos los criterios", () => {
  assert.equal(courses.length, 16);
  for (const item of catalog.filter((x) => x.status === "review")) {
    const module = courses.find((x) => x.id === item.id);
    assert.ok(module, item.id);
    assert.equal(module.lessons.length, 3);
    assert.equal(new Set(module.lessons.map((x) => x.title)).size, 3);
    assert.equal(module.cases.length, 2);
    assert.notEqual(module.cases[0].brief, module.cases[1].brief);
    for (const question of [
      ...module.lessons.map((x) => x.check),
      ...module.cases.flatMap((x) => [x.decision, x.reason, x.change]),
    ]) {
      const choices = options(question);
      assert.equal(new Set(choices).size, choices.length);
      assert.ok(choices.length >= 3 && question.hint.length > 10);
    }
    for (const c of module.cases) {
      const answer = {
        decision: c.decision.correct[0],
        reason: c.reason.correct[0],
        change: c.change.correct[0],
        number: c.numeric?.answer ?? null,
      };
      assert.ok(gradeCase(c, answer).passed);
      for (const key of ["decision", "reason", "change"])
        assert.equal(gradeCase(c, { ...answer, [key]: "otra" }).passed, false);
      if (c.numeric)
        for (const v of [null, NaN, Infinity, c.numeric.answer + 1])
          assert.equal(gradeCase(c, { ...answer, number: v }).passed, false);
    }
  }
});

import { deepen } from "../src/curriculum/deepen.ts";
import { courseProgress } from "../src/curriculum/catalog.ts";
test("cada módulo nuevo tiene una profundización distinta de sus dos casos", () => {
  assert.deepEqual(Object.keys(deepen).sort(), courses.map((x) => x.id).sort());
  for (const course of courses) {
    const extra = deepen[course.id];
    assert.ok(extra.correct.length && extra.hint.length > 15);
    assert.ok(course.cases.every((c) => c.change.prompt !== extra.prompt));
  }
  assert.match(
    deepen.cartera.correct[0],
    new RegExp(((42 / 82) * 100).toFixed(2).replace(".", ",")),
  );
});
test("se conserva el avance por clave y enlace, incluidos los ocho registros históricos", () => {
  const legacy = [
    ["saldos", "#organiza-saldos"],
    ["compromisos", "#organiza-compromisos"],
    ["ahorro", "#ahorra-meta"],
    ["imprevistos", "#ahorra-imprevistos"],
    ["instrumentos", "#aprende-instrumentos"],
    ["comisiones", "#aprende-comisiones"],
    ["noticias", "#aprende-noticias"],
    ["decision", "#practica-decision"],
  ];
  for (const [id, route] of legacy) {
    const item = catalog.find((c) => c.route === route)!;
    const marks = new Map([
      ["rubicon:" + id + ":v1:lesson-2", "1"],
      ["rubicon:" + id + ":v1:mastered", "1"],
    ]);
    assert.deepEqual(courseProgress(item, marks), { read: 1, mastered: true });
    assert.ok(
      catalog
        .filter((c) => c !== item)
        .every(
          (c) =>
            courseProgress(c, marks).read === 0 &&
            !courseProgress(c, marks).mastered,
        ),
    );
  }
});

test("las dos confusiones de cada lección nueva tienen repreguntas propias", () => {
  for (const c of courses)
    for (const { check } of c.lessons) {
      assert.equal(
        Object.keys(check.followUps ?? {}).length,
        check.alternatives.length,
        c.id,
      );
      const hints = check.alternatives.map((a) => check.followUps?.[a]);
      assert.equal(new Set(hints).size, hints.length);
      assert.ok(hints.every((h) => h?.includes("¿") && h.endsWith("?")));
    }
});

test("el acceso gratuito de los 24 módulos es independiente de su estado editorial", () => {
  assert.equal(catalog.filter((c) => c.access === "gratis").length, 24);
  assert.equal(
    catalog.filter((c) => c.access === "gratis" && c.status === "review")
      .length,
    16,
  );
});
