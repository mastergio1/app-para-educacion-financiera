import test from "node:test";
import assert from "node:assert/strict";
import {
  income,
  position,
  cashFlow,
  operatingMargin,
  gradeTransfer,
  transferChoices,
} from "../src/companyReport.ts";
import { drafts } from "../src/pulseDrafts.ts";

test("el informe reproduce el estado consolidado y reconcilia el resumen gratuito", () => {
  assert.deepEqual(
    [income[2023].revenue, income[2024].revenue, income[2025].revenue],
    [15107, 20777, 28893],
  );
  assert.deepEqual(
    [income[2023].operating, income[2024].operating, income[2025].operating],
    [2207, 2631, 3201],
  );
  assert.deepEqual(
    [income[2023].net, income[2024].net, income[2025].net],
    [987, 1911, 1997],
  );
  const summary = drafts.find((i) => i.id === "mercadolibre")!;
  assert.deepEqual(
    summary.facts.map((f) => Number(f.value.replaceAll(".", ""))),
    [income[2025].revenue, income[2025].operating, income[2025].net],
  );
  for (const snap of Object.values(position))
    assert.equal(snap.assets, snap.liabilities + snap.equity);
  assert.deepEqual(
    [cashFlow[2024].operatingCash, cashFlow[2025].operatingCash],
    [7918, 12116],
  );
  assert.deepEqual(
    [income[2024].provision, income[2025].provision],
    [1858, 3091],
  );
});

test("calcula los márgenes con las cifras publicadas y redondea al mostrar", () => {
  assert.equal(operatingMargin(2023).toFixed(2), "14.61");
  assert.equal(operatingMargin(2024).toFixed(2), "12.66");
  assert.equal(operatingMargin(2025).toFixed(2), "11.08");
  assert.equal(
    (operatingMargin(2025) - operatingMargin(2024)).toFixed(2),
    "-1.58",
  );
});

test("la transferencia distingue el cálculo, las partidas, la conclusión y el riesgo", () => {
  const correct = {
    evidence: "operating",
    reading: "smaller",
    risk: "arrears",
  };
  for (const raw of ["14,61", "14.61"]) {
    assert.deepEqual(gradeTransfer(raw, correct), {
      number: true,
      evidence: true,
      reading: true,
      risk: true,
    });
  }
  for (const raw of [
    "",
    "0",
    "14.6",
    "14.611",
    "NaN",
    "Infinity",
    "-14,61",
    "14,61%",
  ])
    assert.equal(gradeTransfer(raw, correct).number, false);
  for (const key of ["evidence", "reading", "risk"] as const) {
    for (const choice of transferChoices[key].options.filter(
      (x) => x.id !== correct[key],
    )) {
      const result = gradeTransfer("14,61", { ...correct, [key]: choice.id });
      assert.equal(result[key], false);
      assert.equal(result.number, true);
    }
  }
});
