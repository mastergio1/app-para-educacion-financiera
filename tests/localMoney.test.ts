import assert from "node:assert/strict";
import test from "node:test";
import { formatNumber, packById, packs } from "../src/game/locale.ts";
import {
  localLedgerCase,
  localReserveCase,
  moduleMoney,
} from "../src/localMoney.ts";
import type { ModuleMoney } from "../src/localMoney.ts";
import { bs, parseCents, usd } from "../src/fees.ts";
import {
  balanceCases,
  closingBalances,
  diagnosticCase,
  totalUsdCents,
} from "../src/ledger.ts";
import {
  assessReserve,
  diagnosticReserve,
  practiceReserve,
  reserveCases,
} from "../src/reserve.ts";
import { diagnoseStory, fareStory } from "../src/news.ts";

const nb = " ";

/** Formas en que una persona escribiría la respuesta correcta. */
function typed(m: ModuleMoney, minor: number) {
  if (m.decimals === 0)
    return [String(minor), formatNumber(minor, 0, m.pack.thousands)];
  const fixed = (minor / 100).toFixed(2);
  const forms = [fixed, fixed.replace(".", ",")];
  if (minor % 100 === 0) forms.push(String(minor / 100));
  return forms;
}
function assertGrades(m: ModuleMoney, expected: number, label: string) {
  for (const raw of typed(m, expected))
    assert.ok(m.matches(raw, expected), label + ": «" + raw + "»");
  for (const off of [expected + 1, expected - 1].filter((n) => n >= 0))
    for (const raw of typed(m, off))
      assert.ok(!m.matches(raw, expected), label + ": «" + raw + "» no vale");
}

test("k escala la tasa base de Bs 50 por US$ a cada país", () => {
  const expected: Record<string, number> = {
    neutro: 1,
    ve: 1,
    co: 80,
    mx: 0.4,
    ar: 20,
    pe: 0.08,
    es: 0.02,
    cl: 20,
  };
  for (const pack of packs) {
    const m = moduleMoney(pack);
    assert.equal(m.k, expected[pack.id], pack.id);
    assert.equal(m.minor(5000), m.decimals === 2 ? 5000 * m.k : 50 * m.k);
  }
});

test("el paquete internacional usa pesos de ejemplo, no bolívares", () => {
  const neutral = moduleMoney(packById("neutro"));
  assert.equal(neutral.symbol, "pesos");
  assert.equal(neutral.plural, "pesos de ejemplo");
  assert.equal(neutral.k, 1);
  assert.equal(neutral.bs(1200).replace(/\u00a0/g, " "), "1.200 pesos");
});

test("Venezuela conserva exactamente el formato y la lectura de siempre", () => {
  const m = moduleMoney(packById("ve"));
  for (const cents of [0, 5, 2000, 55000, 120000, 140450, 123456789])
    assert.equal(m.format(cents), bs(cents));
  for (const cents of [0, 1000, 2800, 250000, -1500])
    assert.equal(m.usd(cents), usd(cents));
  for (const raw of ["800", "800,5", "800.50", " 1 ", "-3", "", "x"])
    assert.equal(m.parse(raw), parseCents(raw), raw);
  // Ahora también se lee la cifra tal como se muestra, con miles y símbolo.
  assert.equal(m.parse("1.200"), 120000);
  assert.equal(m.parse("Bs 1.200,50"), 120050);
  assert.equal(m.bs(1000), "Bs 1.000");
  assert.equal(m.bsFull(900), "Bs 900,00");
});

test("formato de Colombia, México, España y Perú", () => {
  const co = moduleMoney(packById("co"));
  assert.equal(co.bsFull(800), "COP" + nb + "64.000");
  assert.equal(co.bs(1200), "COP" + nb + "96.000");
  assert.equal(co.rateNumber(co.minor(2000)), "1.600");
  assert.equal(co.plural, "pesos colombianos");
  assert.equal(co.parse("96.000"), 96000);
  assert.equal(co.parse("96000"), 96000);
  assert.equal(co.parse("96000,5"), null);

  const mx = moduleMoney(packById("mx"));
  assert.equal(mx.bsFull(1404), "MX$" + nb + "561.60");
  assert.equal(mx.bsFull(12500), "MX$" + nb + "5,000.00");
  assert.equal(mx.bs(1200), "MX$" + nb + "480");
  assert.equal(mx.usd(280000), "US$2,800.00");
  assert.equal(mx.parse("561.6"), 56160);

  const es = moduleMoney(packById("es"));
  assert.equal(es.bsFull(1200), "24,00" + nb + "€");
  assert.equal(es.bs(20), "0,40" + nb + "€");
  assert.equal(es.format(140400), "1404,00" + nb + "€");
  assert.equal(es.format(1250000), "12.500,00" + nb + "€");
  assert.equal(es.rateNumber(es.minor(2000)), "0,40");
  assert.equal(es.plural, "euros");

  const pe = moduleMoney(packById("pe"));
  assert.equal(pe.bsFull(1404), "S/" + nb + "112.32");
  assert.equal(pe.bs(1500), "S/" + nb + "120");
  assert.equal(pe.rateShort(pe.minor(5000)), "4");
  assert.equal(pe.plural, "soles");
});

test("saldos: la respuesta escalada coincide y se califica bien en cada país", () => {
  for (const pack of packs) {
    const m = moduleMoney(pack);
    for (const [i, original] of [diagnosticCase, ...balanceCases].entries()) {
      const c = localLedgerCase(original, m);
      const end = closingBalances(c);
      const base = closingBalances(original);
      assert.equal(end.bank, m.minor(base.bank));
      assert.equal(end.cash, m.minor(base.cash));
      assert.equal(end.usd, base.usd);
      assert.equal(
        totalUsdCents(end, c.rate),
        totalUsdCents(base, original.rate),
      );
      assertGrades(m, end.bank, pack.id + " caso " + i);
    }
  }
});

test("imprevistos: precio y faltante escalados se califican bien en cada país", () => {
  const practice = [0, 1000, 2000, 5000].flatMap((riseBps) =>
    [0, 2, 3].map((dueDay) => ({ ...practiceReserve, riseBps, dueDay })),
  );
  for (const pack of packs) {
    const m = moduleMoney(pack);
    for (const [i, original] of [
      diagnosticReserve,
      ...reserveCases,
      ...practice,
    ].entries()) {
      const local = assessReserve(localReserveCase(original, m));
      const base = assessReserve(original);
      for (const key of [
        "cost",
        "total",
        "available",
        "gap",
        "remainder",
      ] as const)
        assert.equal(local[key], m.minor(base[key]), pack.id + " " + key);
      assert.equal(local.action, base.action);
      assertGrades(m, local.cost, pack.id + " precio " + i);
      assertGrades(m, local.gap, pack.id + " faltante " + i);
    }
  }
});

test("el pasaje de la noticia usa la moneda del país", () => {
  assert.match(diagnoseStory.sources[0].text, /pasaje de Bs 20 .* Bs 25\./);
  assert.match(
    fareStory(moduleMoney(packById("co"))).sources[0].text,
    /COP 1\.600 .* COP 2\.000\./,
  );
  assert.match(
    fareStory(moduleMoney(packById("pe"))).sources[0].text,
    /S\/ 1\.60 .* S\/ 2\.00\./,
  );
  assert.match(
    fareStory(moduleMoney(packById("es"))).questions[0].options[1],
    /0,40 €/,
  );
});
