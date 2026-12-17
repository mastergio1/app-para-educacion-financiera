import test from "node:test";
import assert from "node:assert/strict";
import { dollarMoney, localizeStrings } from "../src/dollarMoney.ts";

const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

test("con Venezuela e Internacional los módulos en dólares siguen en US$", () => {
  for (const id of ["ve", "neutro", undefined]) {
    const m = dollarMoney(id);
    assert.equal(m.local, false);
    assert.equal(m.text("Tienes US$95 y esperas US$60."), "Tienes US$95 y esperas US$60.");
    assert.equal(m.parse("95,00"), 9500);
  }
});

test("con Chile, todo el caso va en pesos chilenos con la tasa ficticia", () => {
  const m = dollarMoney("cl");
  assert.equal(m.local, true);
  assert.equal(m.symbol, "CLP");
  assert.equal(plain(m.fmt(9500)), "CLP 95.000");
  assert.equal(plain(m.fmt(-1000)), "−CLP 10.000");
  assert.equal(plain(m.text("US$95 disponibles − US$105 necesarios = −US$10")), "CLP 95.000 disponibles − CLP 105.000 necesarios = −CLP 10.000");
  assert.equal(plain(m.text("Margen en USD ficticios, en dólares.")), "Margen en CLP ficticios, en pesos chilenos.");
  assert.equal(m.parse("CLP 95.000"), 9500);
  assert.equal(m.parse("-10000"), -1000);
  assert.equal(m.input(9500), "95000");
});

test("con México los decimales se leen y se escriben con punto", () => {
  const m = dollarMoney("mx");
  assert.equal(plain(m.fmt(150)), "MX$ 30.00");
  assert.equal(m.input(150), "30.00");
  assert.equal(m.parse("30.00"), 150);
});

test("ningún país distinto de Venezuela deja un US$ en los textos", () => {
  for (const id of ["co", "mx", "ar", "cl", "pe", "es"]) {
    const m = dollarMoney(id);
    const out = localizeStrings({ a: ["US$15,00 × 0,10 = US$1,50", "Margen en US$"], b: 3 }, m.text);
    assert.doesNotMatch(out.a.join(" "), /US\$|USD/, id);
    assert.equal(out.b, 3);
  }
});
