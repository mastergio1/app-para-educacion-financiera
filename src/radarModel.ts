// Adaptador de radar_cartera.laboratory + core.tail_risk + core.projections.
// El paquete Python genera la matriz, la frontera y los sorteos. La edición de
// pesos funciona sin red y se contrasta con el motor original en radarModel.test.
import { model } from "./radarModelData.ts";

const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);
function quantile(sorted: number[], p: number) {
  const pos = p * (sorted.length - 1);
  const index = Math.floor(pos);
  return sorted[index] + (pos - index) * (sorted[Math.ceil(pos)] - sorted[index]);
}

export function analyze(weights: number[]) {
  // Recorrer los instrumentos detecta también un hueco en el arreglo de pesos.
  if (weights.length !== model.instruments.length ||
      model.instruments.some((_, i) => !Number.isInteger(weights[i]) || weights[i] < 0) ||
      sum(weights) !== 10000)
    throw new RangeError("El reparto debe sumar 100 %.");
  const share = weights.map(w => w / 10000);
  const weighted = (values: number[]) => sum(values.map((x, i) => x * share[i]));
  const daily = model.returns.map(weighted);
  const mean = sum(daily) / daily.length;
  const annual = mean * model.days;
  const volatility = Math.sqrt(weighted(model.cov.map(weighted)) * model.days);
  const sharpe = (annual - model.rf) / volatility;
  const sorted = [...daily].sort((a, b) => a - b);
  const threshold = quantile(sorted, .05);
  const tail = daily.filter(x => x <= threshold);
  let high = 1;
  const value = [1], drawdown = [0];
  for (const r of daily) {
    const close = value[value.length - 1] * (1 + r);
    value.push(close);
    high = Math.max(high, close);
    drawdown.push(close / high - 1);
  }
  return {
    annual, volatility, sharpe, daily, mean, value, drawdown,
    maxLoss: -Math.min(...drawdown), var95: -threshold, cvar95: -sum(tail) / tail.length,
  };
}

export function fan({ daily, mean }: ReturnType<typeof analyze>) {
  const indices = atob(model.sample);
  const paths = Array(model.paths).fill(1) as number[];
  const lower = [1], middle = [1], upper = [1];
  for (let day = 0; day < model.horizon; day++) {
    for (let i = 0; i < paths.length; i++) {
      const selected = indices.charCodeAt(i * model.horizon + day);
      paths[i] *= 1 + (daily[selected] - mean);
    }
    const sorted = [...paths].sort((a, b) => a - b);
    lower.push(quantile(sorted, .05));
    middle.push(quantile(sorted, .5));
    upper.push(quantile(sorted, .95));
  }
  return { lower, middle, upper };
}
