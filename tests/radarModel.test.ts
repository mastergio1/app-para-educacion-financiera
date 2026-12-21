import test from "node:test";
import assert from "node:assert/strict";
import { analyze, fan } from "../src/radarModel.ts";
import { model } from "../src/radarModelData.ts";
import { controls } from "./radarControl.ts";

const close = (x: number, y: number) => assert.ok(Math.abs(x-y) < 1e-10, x + " vs " + y);

test("Radar · coincide con portfolio-radar Python en 8 distribuciones, incluidas las colas y Monte Carlo", () => {
  assert.equal(controls.length, 8);
  for (const expected of controls) {
    const result = analyze(expected.weights);
    close(result.annual, expected.retorno_anual);
    close(result.volatility, expected.vol_anual);
    close(result.sharpe, expected.sharpe);
    close(result.var95, expected.var);
    close(result.cvar95, expected.cvar);
    const f = fan(result);
    close(f.upper.at(-1)!, expected.p95);
    close(f.lower.at(-1)!, expected.p5);
    assert.ok(f.middle.every((x,i) => f.lower[i] <= x && x <= f.upper[i]));
    assert.equal(result.value[0], 1);
    assert.equal(result.drawdown[0], 0);
    const worst = Math.max(...result.value.map((x, i) => 1 - x / Math.max(...result.value.slice(0, i + 1))));
    close(result.maxLoss, worst);
  }
});

test("Radar · frontera superior, matriz y límites del reparto", () => {
  const missing = [10000, 0, 0, 0];
  delete missing[1];
  for (const w of [missing, [10000], [NaN,0,0,0], [-10,10,0,10000], [9999,0,0,0], [.5,.5,9999,0]]) {
    assert.throws(() => analyze(w), RangeError);
  }
  assert.ok(model.frontier.length > 2);
  assert.ok(model.frontier.every(([x,y],i) => !i || (x > model.frontier[i-1][0] && y > model.frontier[i-1][1])));
  model.corr.forEach((row,i) => row.forEach((val,j) => {
    close(val, model.corr[j][i]);
    if (i === j) close(val,1);
  }));
});

test("Radar · exposiciones del caso y menor sensibilidad de la letra", () => {
  assert.deepEqual(model.instruments, ["AAPL", "VTI", "UST10Y", "UST3M"]);
  assert.equal(model.returns.length, 252);
  assert.ok(model.returns.every(row => row.length === 4 && row.every(r => Number.isFinite(r) && r > -1)));
  assert.ok(model.corr[0][1] > .7 && model.corr[0][1] < 1);
  assert.ok(model.corr[2][3] > 0 && model.corr[2][3] < 1);
  const [stock, etf, bond, bill] = model.instruments.map((_, i) =>
    analyze(model.instruments.map((_, j) => i === j ? 10000 : 0)));
  assert.ok(stock.volatility > etf.volatility && etf.volatility > bond.volatility);
  assert.ok(bond.volatility > 10 * bill.volatility && bill.volatility > 0);
  assert.ok(bill.var95 > 0 && bill.cvar95 > bill.var95);
  assert.ok(bill.maxLoss > 0 && bill.maxLoss < .001);
  const bands = fan(bill);
  assert.ok(bands.lower.at(-1)! < 1 && bands.upper.at(-1)! > 1);
  assert.ok(bands.upper.at(-1)! - bands.lower.at(-1)! < .01);
});

test("Radar · los 400 caminos de 63 días usan jornadas existentes", () => {
  const samples = atob(model.sample);
  assert.equal(model.paths, 400);
  assert.equal(model.horizon, 63);
  assert.equal(samples.length, model.paths * model.horizon);
  assert.ok([...samples].every(s => s.charCodeAt(0) < model.returns.length));
});

test("Radar · los 1.771 repartos en pasos de 5 % generan series y medidas finitas", () => {
  let count = 0;
  for (let a = 0; a <= 10000; a += 500) {
    for (let b = 0; b <= 10000 - a; b += 500) {
      for (let c = 0; c <= 10000 - a - b; c += 500) {
        const result = analyze([a, b, c, 10000 - a - b - c]);
        assert.ok(Object.values(result).flat().every(Number.isFinite));
        assert.ok(result.var95 > 0 && result.cvar95 >= result.var95);
        assert.ok(result.volatility > 0 && result.maxLoss > 0);
        count++;
      }
    }
  }
  assert.equal(count, 1771);
});
