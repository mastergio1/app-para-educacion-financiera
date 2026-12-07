import test from "node:test";
import assert from "node:assert/strict";
import { selectableIssues, canReadIssue } from "../src/pulsePolicy.ts";
import { drafts } from "../src/pulseDrafts.ts";
import { approvedIssues } from "../src/pulseApproved.ts";

test("la colección contiene cuatro noticias de archivo y un dominical con evidencia completa", () => {
  assert.equal(drafts.filter((x) => x.kind === "diaria").length, 4);
  assert.equal(drafts.filter((x) => x.kind === "dominical").length, 1);
  assert.equal(new Set(drafts.map((x) => x.id)).size, drafts.length);
  for (const e of drafts) {
    assert.equal(canReadIssue(e, "revision"), true, e.id);
    assert.ok(
      e.exercise.options.length >= 2 &&
        e.exercise.answer >= 0 &&
        e.exercise.answer < e.exercise.options.length,
    );
    assert.ok(e.exercise.explanation && e.limit && e.analysis && e.course);
    for (const f of e.facts)
      assert.ok(f.entity && f.metric && f.value && f.unit && f.period);
  }
});

test("las cifras de cada edición coinciden con las fuentes consultadas", () => {
  const texts = Object.fromEntries(
    drafts.map((e) => [e.id, e.facts.map((f) => f.value)]),
  );
  assert.deepEqual(texts["empleo"], ["−6.000", "4,0"]);
  assert.deepEqual(texts["tasas"], ["3,75–4,00"]);
  assert.deepEqual(texts["remesas"], ["156.000", "7,7"]);
  assert.deepEqual(texts["crudo"], ["742.000"]);
  assert.deepEqual(texts["mercadolibre"], ["28.893", "3.201", "1.997"]);
});

test("solo una edición incorporada al catálogo aprobado con firma y fecha válidas es publicable", () => {
  assert.deepEqual(selectableIssues(approvedIssues, "publico"), []);
  assert.deepEqual(selectableIssues(drafts, "publico"), []);
  const signed = {
    ...drafts[0],
    approval: { reviewer: "Editora de prueba", date: "2026-12-07" },
  };
  assert.equal(canReadIssue(signed, "publico"), true);
  for (const approval of [
    null,
    { reviewer: " ", date: "2026-12-07" },
    { reviewer: "Prueba", date: "2026-02-30" },
    { reviewer: "Prueba", date: "2024-01-01" },
  ]) {
    assert.equal(canReadIssue({ ...signed, approval }, "publico"), false);
  }
});

test("ambos modos excluyen hechos sintéticos y expedientes sin procedencia comprobable", () => {
  const e = {
    ...drafts[0],
    approval: { reviewer: "Prueba", date: "2026-12-07" },
  };
  for (const invalid of [
    { ...e, facts: [] },
    { ...e, facts: [{ ...e.facts[0], origin: "sintético" as never }] },
    { ...e, facts: [{ ...e.facts[0], value: "" }] },
    { ...e, source: { ...e.source, url: "http://example.org" } },
    { ...e, source: { ...e.source, usage: " " } },
    { ...e, verifiedOn: "2021-01-01" },
    { ...e, source: { ...e.source, date: "2026-11-31" } },
  ])
    for (const mode of ["revision", "publico"] as const)
      assert.equal(canReadIssue(invalid, mode), false);
});
