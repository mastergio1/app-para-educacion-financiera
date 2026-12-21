import test from "node:test";
import assert from "node:assert/strict";
import {
  diagnosticOffer,
  challengeOffers,
  assessDecision,
} from "../src/decision.ts";

test("cada caso admite una decisión de no invertir respaldada por el propio expediente", () => {
  const answers = [
    { question: "cost", action: "decline", reason: "unknownFee" },
    { question: "identity", action: "decline", reason: "pressure" },
    { question: "access", action: "decline", reason: "late" },
    { question: "loss", action: "decline", reason: "preferCash" },
  ];
  for (const [i, item] of [diagnosticOffer, ...challengeOffers].entries()) {
    assert.deepEqual(assessDecision(item, answers[i]), {
      question: true,
      decision: true,
      reason: true,
      passed: true,
    });
    for (const key of ["question", "action", "reason"])
      for (const value of ["", undefined, null, "unknown"]) {
        assert.equal(
          assessDecision(item, { ...answers[i], [key]: value }).passed,
          false,
        );
      }
  }
});
test("pedir documentación o conservar la oferta para comparar también requieren una razón compatible", () => {
  assert.equal(
    assessDecision(diagnosticOffer, {
      question: "cost",
      action: "pause",
      reason: "unknownFee",
    }).passed,
    true,
  );
  const [ad, deadline, documented] = challengeOffers;
  assert.equal(
    assessDecision(ad, {
      question: "identity",
      action: "pause",
      reason: "pressure",
    }).passed,
    true,
  );
  assert.equal(
    assessDecision(deadline, {
      question: "access",
      action: "compare",
      reason: "late",
    }).passed,
    false,
  );
  const compare = { question: "loss", action: "compare", reason: "fits" };
  assert.equal(assessDecision(documented, compare).passed, true);
  assert.deepEqual(
    assessDecision(documented, { ...compare, reason: "preferCash" }),
    { question: true, decision: true, reason: false, passed: false },
  );
  assert.equal(
    assessDecision(documented, { ...compare, question: "access" }).passed,
    false,
  );
});
test("los casos no premian aceptar sin comprobar y cada ejemplo presenta tres razones distintas", () => {
  for (const item of [diagnosticOffer, ...challengeOffers]) {
    assert.equal(new Set(item.reasons.map((r) => r.id)).size, 3);
    for (const option of item.reasons)
      assert.equal(
        assessDecision(item, {
          question: item.question,
          action: "commit",
          reason: option.id,
        }).passed,
        false,
      );
    for (const pair of item.justifications)
      assert.ok(item.reasons.some((r) => r.id === pair.reason));
  }
});
