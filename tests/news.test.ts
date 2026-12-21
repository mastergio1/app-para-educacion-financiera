import test from "node:test";
import assert from "node:assert/strict";
import {
  diagnoseStory,
  challengeStories,
  gradeReading,
  archiveSources,
  practiceClaims,
} from "../src/news.ts";

test("solo tres decisiones correctas sobre el mismo expediente acreditan la lectura", () => {
  const solutions = [
    [1, 2, 0],
    [2, 0, 1],
    [0, 2, 2],
    [1, 1, 0],
  ];
  for (const [i, story] of [diagnoseStory, ...challengeStories].entries()) {
    const key = solutions[i];
    assert.equal(gradeReading(story, key), true);
    for (const j of [0, 1, 2]) {
      for (const value of [
        null,
        undefined,
        -1,
        3,
        0.5,
        NaN,
        (key[j] + 1) % 3,
      ]) {
        const changed = [...key];
        changed[j] = value as number;
        assert.equal(gradeReading(story, changed), false);
      }
    }
    for (const invalid of [[], key.slice(0, 2), [...key, 0]])
      assert.equal(gradeReading(story, invalid), false);
  }
});
test("diagnóstico y variantes tienen documentos propios y opciones y explicaciones por criterio", () => {
  const stories = [diagnoseStory, ...challengeStories];
  assert.equal(new Set(stories.map((s) => s.title)).size, 4);
  assert.equal(
    new Set(stories.flatMap((s) => s.sources.map((f) => f.title))).size,
    8,
  );
  for (const s of stories) {
    assert.equal(s.sources.length, 2);
    for (const f of s.sources) {
      assert.match(f.date, /^2026-\d{2}-\d{2}$/);
      assert.ok(f.text.length > 30);
    }
    assert.equal(s.questions.length, 3);
    for (const question of s.questions) {
      assert.equal(new Set(question.options).size, 3);
      assert.ok(question.options[question.correct]);
      assert.ok(question.explanation.length > 25);
    }
  }
});
test("el archivo distingue observaciones fechadas, valoración atribuida e inferencia sin respaldo", () => {
  assert.deepEqual(
    archiveSources.map((s) => s.date),
    ["2024-09-11", "2024-09-18"],
  );
  assert.deepEqual(
    archiveSources.map((s) => new URL(s.url).hostname),
    ["www.bls.gov", "www.federalreserve.gov"],
  );
  assert.deepEqual(
    practiceClaims.map((c) => c.kind),
    ["fact", "view", "unsupported"],
  );
});
