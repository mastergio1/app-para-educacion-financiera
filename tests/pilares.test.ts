import assert from "node:assert/strict";
import test from "node:test";
import { options, gradeCase } from "../src/curriculum/model.ts";
const fixtures = {
  organiza: [
    [120 - 45 - 35 - 20 - 12, 95 - 36 - 28 - 16 - 5],
    [4 * 27 + 2, 4 * 280 - 1000],
    [40 + 90 - 55, 800 + 400 - 1500],
    [null, null],
  ],
  ahorra: [
    [100 * 1.1 ** 2, 200 * (1 + 0.05 * 2)],
    [6000 / 60 - 1, 9000 / 75 - 2],
    [45 - 18 - 12 - 5, 36 - 15 - 12 - 3],
    [240 / 8, (360 - 120) / 6],
  ],
  aprende: [
    [4 * 12, 3 * 15],
    [100 + 6, 80 + 4],
    [0.5 * 60, 0.25 * 80],
    [(110 / 100 - 1) * 100, (126 / 120 - 1) * 100],
  ],
  practica: [
    [200 - 120 - 45, 280 - 160 - 80],
    [null, null],
    [100 * 0.6 * 0.3, 200 * 0.25 * 0.4],
    [120 - 70 - 25, 180 - 90 - 30],
  ],
};
for (const [pillar, expected] of Object.entries(fixtures))
  test("revisión de casos de " + pillar, async () => {
    const modules = (await import("../src/curriculum/" + pillar + ".ts"))[
      pillar
    ];
    assert.equal(modules.length, 4);
    for (const [i, module] of modules.entries()) {
      assert.equal(module.lessons.length, 3);
      assert.equal(module.cases.length, 2);
      for (const lesson of module.lessons) {
        assert.ok(lesson.scene.length > 35 && lesson.explanation.length > 40);
        assert.ok(options(lesson.check).includes(lesson.check.correct[0]));
      }
      for (const [j, c] of module.cases.entries()) {
        const number = expected[i][j];
        if (number === null) assert.equal(c.numeric, undefined);
        else assert.ok(Math.abs(c.numeric.answer - number) < 1e-8, module.id);
        const response = {
          decision: c.decision.correct[0],
          reason: c.reason.correct[0],
          change: c.change.correct[0],
          number: number === null ? null : Math.round(number * 100) / 100,
        };
        assert.ok(gradeCase(c, response).passed, module.id);
        for (const field of ["decision", "reason", "change"]) {
          for (const wrong of c[field].alternatives)
            assert.equal(
              gradeCase(c, { ...response, [field]: wrong }).passed,
              false,
            );
        }
      }
    }
  });
