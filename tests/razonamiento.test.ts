import test from "node:test";
import assert from "node:assert/strict";
import { practice, followUp, gradeTransfer } from "../src/reasoning.ts";
import { netCents } from "../src/fees.ts";

test("la repregunta distingue desconocimiento, cálculo, regla absoluta y equilibrio", () => {
  assert.equal(followUp("fees", "less", "always"), "cheaper");
  assert.equal(followUp("fees", "less", "amounts"), "balance");
  assert.equal(followUp("fees", "more", "positive"), "gross");
  assert.equal(followUp("fees", "less", "unsure"), "split");
  assert.equal(followUp("fees", "more", "amounts"), "compare");
});

test("en noticias afirmar, dudar de todo y pedir otra fuente conducen a preguntas distintas", () => {
  assert.equal(followUp("news", "publish", "copies"), "origins");
  assert.equal(followUp("news", "wait", "never"), "independent");
  assert.equal(followUp("news", "wait", "origin"), "newRecord");
  assert.equal(followUp("news", "unsure", "unsure"), "trace");
});

test("en ambos casos nuevos de comisiones, cifra, evidencia y cambio se evalúan por separado", () => {
  for (const item of practice.fees.cases) {
    const { capital, rate, fee } = item.money!;
    const net = netCents(capital, rate, fee);
    const pair = item.pairs[0];
    const evidence = pair.reasons[0];
    assert.deepEqual(gradeTransfer(item, net, evidence, item.changeAnswer), {
      decision: true,
      evidence: true,
      change: true,
    });
    assert.deepEqual(
      gradeTransfer(item, net, "respuesta ajena", item.changeAnswer),
      { decision: true, evidence: false, change: true },
    );
    assert.equal(
      gradeTransfer(item, net + 1, evidence, item.changeAnswer).decision,
      false,
    );
    assert.equal(gradeTransfer(item, net, evidence, "").change, false);
  }
});

test("dos decisiones editoriales pueden ser coherentes y una razón de otro caso se rechaza", () => {
  for (const item of practice.news.cases) {
    assert.equal(item.pairs.length, 2);
    for (const pair of item.pairs) {
      for (const reason of pair.reasons)
        assert.deepEqual(
          gradeTransfer(item, pair.decision, reason, item.changeAnswer),
          { decision: true, evidence: true, change: true },
        );
    }
    assert.equal(
      gradeTransfer(
        item,
        item.pairs[0].decision,
        "dos titulares",
        item.changeAnswer,
      ).evidence,
      false,
    );
  }
});
